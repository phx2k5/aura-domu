import {check, fields, freshId, limit, migrateTemplate, readJSON, TemplateError} from './schema.mjs';

const capacity = 128 * 1024;
function label(value) {
  check(typeof value === 'string' && value.trim() && value.length <= 80 && !/[\x00-\x1f\x7f]/.test(value),'name');
  return value.trim();
}
function snapshot(raw) {
  if (raw === null) return {v:1,entries:[]};
  const data = readJSON(raw,capacity,11);
  fields(data,['v','entries']);
  check(data.v === 1 && Array.isArray(data.entries) && data.entries.length <= 25,'collection');
  const ids = new Set();
  for (const entry of data.entries) {
    fields(entry,['id','name','revision','updatedAt','document']);
    check(typeof entry.id === 'string' && /^[a-f0-9]{32}$/.test(entry.id) && !ids.has(entry.id),'id');
    ids.add(entry.id);
    check(Number.isSafeInteger(entry.revision) && entry.revision > 0 &&
      Number.isSafeInteger(entry.updatedAt) && entry.updatedAt >= 0,'revision');
    check(entry.name === label(entry.name),'name');
    entry.document = migrateTemplate(entry.document);
  }
  return data;
}

export function createTemplateStore({context,storage}) {
  function scope() {
    const {installation,userId,dashboard} = context() ?? {};
    const parts = [installation,userId,dashboard];
    check(parts.every(x => typeof x === 'string' && x.trim() === x && x && x.length <= 512)
      && userId !== 'anon','context');
    return 'aura-domu.templates:v1:' + JSON.stringify(parts);
  }
  const key = scope();
  function read() {
    check(key === scope(),'context');
    const raw = storage.getItem(key);
    check(key === scope(),'context');
    return raw;
  }
  function change(edit) {
    const raw = read();
    const data = snapshot(raw);
    const result = edit(data.entries);
    check(data.entries.length <= 25,'full');
    const next = JSON.stringify(data);
    limit(next,capacity);
    snapshot(next);
    check(read() === raw,'conflict');
    storage.setItem(key,next);
    check(read() === next,'unconfirmed');
    return result;
  }
  function find(entries,id) {
    const entry = entries.find(x => x.id === id);
    if (!entry) throw new TemplateError('missing');
    return entry;
  }
  function current(entries,id,revision) {
    const entry = find(entries,id);
    check(entry.revision === revision,'conflict');
    return entry;
  }
  function insert(entries,name,document) {
    const entry = {id:freshId(),name:label(name),
      revision:1,updatedAt:Date.now(),document:migrateTemplate(document)};
    entries.push(entry);
    return entry;
  }
  const list = () => snapshot(read()).entries;
  return {
    list,
    get: id => find(list(),id),
    create: (name,doc) => change(rows => insert(rows,name,doc)),
    copy: (id,rev,name) => change(rows => insert(rows,name,current(rows,id,rev).document)),
    update: (id,rev,patch) => change(rows => {
      const row = current(rows,id,rev);
      fields(patch,[],['name','document']);
      check(Object.keys(patch).length,'patch');
      if (Object.hasOwn(patch,'name')) row.name = label(patch.name);
      if (Object.hasOwn(patch,'document')) row.document = migrateTemplate(patch.document);
      row.revision++;
      row.updatedAt = Date.now();
      return row;
    }),
    remove: (id,rev) => change(rows => {
      const row = current(rows,id,rev);
      rows.splice(rows.indexOf(row),1);
    })
  };
}
