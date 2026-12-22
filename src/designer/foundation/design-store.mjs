import {check,fields,freshId,limit,readJSON,TemplateError} from './schema.mjs';
import {migrateDesign,validateDesign} from './design.mjs';
import {optimizeImage,verifyImage} from './design-assets.mjs';

const capacity = 128*1024, imageBudget = 8*1024*1024;
const validId = id=>typeof id === 'string' && /^[a-f0-9]{32}$/.test(id);
function scope(context) {
  const {installation,userId,dashboard} = context() ?? {};
  const parts = [installation,userId,dashboard];
  check(userId !== 'anon' && parts.every(s=>typeof s === 'string' && s && s.trim() === s && s.length <= 512),'context');
  return JSON.stringify(parts);
}
function inspect(data) {
  fields(data,['v','entries']);
  check(data.v === 1 && Array.isArray(data.entries) && data.entries.length <= 25,'collection');
  const ids = new Set(), refs = new Map();
  for (const e of data.entries) {
    fields(e,['id','revision','name','document','image','bytes']);
    check(validId(e.id) && !ids.has(e.id),'id');
    ids.add(e.id);
    check(Number.isSafeInteger(e.revision) && e.revision > 0,'revision');
    check(typeof e.name === 'string' && e.name && e.name.trim() === e.name &&
      e.name.length <= 80 && !/[\x00-\x1f\x7f]/.test(e.name),'name');
    validateDesign(e.document);
    if (e.image === null) check(e.bytes === 0,'image');
    else {
      check(validId(e.image) && Number.isInteger(e.bytes) && e.bytes > 0 && e.bytes <= 2097152,'image');
      check(!refs.has(e.image) || refs.get(e.image) === e.bytes,'image');
      refs.set(e.image,e.bytes);
    }
  }
  limit(JSON.stringify(data),capacity);
  check([...refs.values()].reduce((a,b)=>a+b,0) <= imageBudget,'imageSize');
  return refs;
}
function request(req) {
  return new Promise((resolve,reject)=>{
    req.onsuccess = ()=>resolve(req.result);
    req.onerror = ()=>reject(req.error);
  });
}
async function digest(blob) {
  check(globalThis.crypto?.subtle,'secureContext');
  const bytes = await crypto.subtle.digest('SHA-256',await blob.arrayBuffer());
  return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
}

export async function openDesignStore(context) {
  const key = scope(context);
  let closed = false;
  const guard = ()=>check(!closed && key === scope(context),'context');
  const open = indexedDB.open('aura-domu.designer',1);
  open.onupgradeneeded = ()=>{
    open.result.createObjectStore('collections');
    open.result.createObjectStore('images');
  };
  const db = await request(open);
  function close() { closed = true; db.close(); }
  db.onversionchange = close;
  try { guard(); } catch (e) { db.close(); throw e; }

  // Session handles keep immutable Blobs alive for drafts and undo after the last saved ref goes away.
  const handles = new WeakMap();
  function handle(id,blob) {
    const ref = Object.freeze({id});
    handles.set(ref,blob);
    return ref;
  }
  function deref(ref) {
    guard();
    check(handles.has(ref),'image');
    return handles.get(ref);
  }
  async function transaction(edit,write=false) {
    guard();
    const tx = db.transaction(['collections','images'],write ? 'readwrite' : 'readonly');
    const done = new Promise((resolve,reject)=>{
      tx.oncomplete = resolve;
      tx.onabort = ()=>reject(tx.error ?? new TemplateError('aborted'));
    });
    done.catch(()=>{});
    const rows = tx.objectStore('collections'), images = tx.objectStore('images');
    try {
      const raw = await request(rows.get(key));
      guard();
      const data = raw === undefined ? {v:1,entries:[]} : readJSON(raw,capacity,12);
      const old = inspect(data);
      const pending = new Map();
      const get = async id=>{
        check(old.has(id),'image');
        const blob = await request(images.get([key,id]));
        check(blob instanceof Blob && blob.type === 'image/jpeg' && blob.size === old.get(id),'image');
        return blob;
      };
      const result = await edit(data.entries,get,pending);
      guard();
      if (write) {
        const next = inspect(data);
        for (const [id,size] of next) {
          if (pending.has(id)) images.put(pending.get(id),[key,id]);
          else check(old.get(id) === size,'image');
        }
        for (const id of old.keys()) if (!next.has(id)) images.delete([key,id]);
        rows.put(JSON.stringify(data),key);
      }
      await done;
      guard();
      return result;
    } catch (e) {
      try { tx.abort(); } catch {}
      throw e;
    }
  }
  function find(entries,id,revision) {
    const row = entries.find(e=>e.id===id);
    check(row && row.revision === revision,'conflict');
    return row;
  }
  function save({id,revision,name,document,image}) {
    const copy = migrateDesign(document);
    return transaction((entries,get,pending)=>{
      const row = id === undefined ? {id:freshId(),revision:0,image:null,bytes:0} : find(entries,id,revision);
      if (id === undefined) entries.push(row);
      if (image !== undefined && image !== row.image) {
        if (image === null) Object.assign(row,{image:null,bytes:0});
        else {
          const blob = deref(image);
          pending.set(image.id,blob);
          Object.assign(row,{image:image.id,bytes:blob.size});
        }
      }
      Object.assign(row,{document:copy,name,revision:row.revision+1});
      return row;
    },true);
  }
  // Binary archive: ASCII SHA-256, big-endian metadata length, JSON, then unique JPEG blobs.
  async function backup({includeImages=false}={}) {
    const body = await transaction(async(entries,get)=>{
      const data = {v:1,entries}, refs = inspect(data);
      check(!refs.size || includeImages === true,'consent');
      const meta = new TextEncoder().encode(JSON.stringify(data));
      const len = new DataView(new ArrayBuffer(4));
      len.setUint32(0,meta.length);
      const parts = [len,meta];
      for (const id of refs.keys()) parts.push(await get(id));
      return new Blob(parts);
    });
    const sum = await digest(body);
    guard();
    return new Blob([sum,body],{type:'application/octet-stream'});
  }
  async function restore(file,{includeImages=false}={}) {
    guard();
    check(file instanceof Blob && file.size >= 68 && file.size <= capacity+imageBudget+68,'size');
    check(await file.slice(0,64).text() === await digest(file.slice(64)),'integrity');
    const length = new DataView(await file.slice(64,68).arrayBuffer()).getUint32(0);
    check(length <= capacity,'size');
    let offset = 68+length;
    const data = readJSON(new TextDecoder('utf-8',{fatal:true}).decode(await file.slice(68,offset).arrayBuffer()),capacity,12);
    const refs = inspect(data), assets = new Map();
    check(!refs.size || includeImages === true,'consent');
    for (const [id,size] of refs) {
      guard();
      const blob = file.slice(offset,offset+size,'image/jpeg');
      check(blob.size === size,'size');
      assets.set(id,{id:freshId(),blob:await verifyImage(blob)});
      offset += size;
    }
    check(offset === file.size,'size');
    return transaction((entries,get,pending)=>{
      for (const row of data.entries) {
        const image = assets.get(row.image);
        if (image) pending.set(image.id,image.blob);
        entries.push({...row,id:freshId(),revision:1,image:image?.id ?? null,bytes:image?.blob.size ?? 0});
      }
      return data.entries.length;
    },true);
  }
  return {
    list:()=>transaction(entries=>entries),
    save,backup,restore,
    remove:(id,revision)=>transaction(entries=>{
      entries.splice(entries.indexOf(find(entries,id,revision)),1);
    },true),
    async prepareImage(file) {
      guard();
      const blob = await optimizeImage(file);
      guard();
      return handle(freshId(),blob);
    },
    loadImage:(id,revision)=>transaction(async(entries,get)=>{
      const row = find(entries,id,revision);
      return row.image ? handle(row.image,await get(row.image)) : null;
    }),
    imageBlob:deref,
    close
  };
}
