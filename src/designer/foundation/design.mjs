// Portable data only. Local entity/device bindings and wallpaper handles stay outside the file.
import {validateKit} from '../kit/kit.mjs';
import {check, fields, limit, migrateTemplate, readJSON, validateTemplate} from './schema.mjs';

const kind = 'aura-domu-design';
const bytes = 32768;
const colors = ['surface','text','accent'];
export const profiles = Object.freeze(['phone','tablet','desktop','wall']);
// Built-in page styles. A theme without one keeps the picture-on-top look.
export const variants = Object.freeze(['aura','landscape','clear','wall']);
const int = (n,min,max) => check(Number.isInteger(n) && n >= min && n <= max,'range');
function list(rows,max) {
  check(Array.isArray(rows) && rows.length && rows.length <= max,'count');
  return rows;
}
function unique(ids,id,prefix) {
  check(typeof id === 'string' && id.startsWith(prefix) && /^[a-z][a-z0-9]{1,32}$/.test(id)
    && !ids.has(id),'id');
  ids.add(id);
}
function tokens(value) {
  fields(value,[],[...colors,'opacity']);
  check(Object.keys(value).length,'style');
  for (const key of colors) if (Object.hasOwn(value,key))
    check(typeof value[key] === 'string' && /^#[a-f0-9]{6}$/i.test(value[key]),'color');
  if (Object.hasOwn(value,'opacity')) int(value.opacity,0,100);
  return value;
}
function size(value,media) {
  fields(value,[],['span','rows']);
  check(Object.keys(value).length,'size');
  if ('span' in value) int(value.span,media ? 2 : 1,3);
  if ('rows' in value) int(value.rows,1,2);
}
function checkLayout(layout,complete) {
  fields(layout,['v','tab','inputs','tiles','groups'],complete ? ['style'] : []);
  check(layout.v === 1,'version');
  const {tab,inputs,tiles,groups} = layout;
  // Delegate role, class, title and icon rules to the template validator without projecting duplicate placements into v1.
  const items = list(inputs,30).map((_,i)=>({type:'entity',input:i+1}));
  validateTemplate({kind:'aura-domu-tab-template',v:1,tab,inputs,layout:{mode:'auto',items}});
  if ('style' in layout) tokens(layout.style);
  const ids = new Set(), byTile = new Map(), sources = new Set(), used = new Set();
  for (const tile of list(tiles,30)) {
    fields(tile,['id','type','input']);
    unique(ids,tile.id,'t');
    int(tile.input,1,inputs.length);
    check(tile.type === 'entity' || (tile.type === 'media' && inputs[tile.input-1].domain === 'media_player'),'type');
    sources.add(tile.input);
    byTile.set(tile.id,tile);
  }
  let count = 0, headers = 0;
  for (const [i,group] of list(groups,21).entries()) {
    fields(group,['id','placements'],['role']);
    unique(ids,group.id,'g');
    if ('role' in group) check(['comfort','media','lighting','climate','overview'].includes(group.role) && ++headers <= 20,'section');
    else check(i === 0,'section');
    for (const p of list(group.placements,30)) {
      check(++count <= 30,'count');
      fields(p,['id','tile'],['size','profiles','hidden',...(complete ? ['style'] : [])]);
      if ('hidden' in p) check(p.hidden === true,'hidden');
      unique(ids,p.id,'p');
      check(byTile.has(p.tile),'reference');
      used.add(p.tile);
      const media = byTile.get(p.tile).type === 'media';
      if ('size' in p) size(p.size,media);
      if ('profiles' in p) {
        fields(p.profiles,[],profiles);
        check(Object.keys(p.profiles).length,'profile');
        for (const s of Object.values(p.profiles)) size(s,media);
      }
      if ('style' in p) tokens(p.style);
    }
  }
  check(used.size === tiles.length && sources.size === inputs.length,'unused');
}
export function validateDesign(doc) {
  fields(doc,['kind','v','type'],['theme','layout']);
  check(doc.kind === kind && (doc.v === 2 || doc.v === 3),'version');
  check(['theme','layout','complete'].includes(doc.type),'type');
  const theme = doc.type !== 'layout', layout = doc.type !== 'theme';
  check(Object.hasOwn(doc,'theme') === theme && Object.hasOwn(doc,'layout') === layout,'profile');
  if (theme) {
    // Format 3 is format 2 with a look made from the kit. Everything else stays the same.
    if (doc.v === 3) { fields(doc.theme,['v','tokens','kit']); validateKit(doc.theme.kit); }
    else fields(doc.theme,['v','tokens'],['variant']);
    if ('variant' in doc.theme) check(variants.includes(doc.theme.variant),'variant');
    check(doc.theme.v === 1,'version');
    tokens(doc.theme.tokens);
  }
  check(theme || doc.v === 2,'version');
  if (layout) checkLayout(doc.layout,doc.type === 'complete');
  const text = JSON.stringify(doc);
  limit(text,bytes);
  return JSON.parse(text);
}
export function migrateDesign(source) {
  if (source?.kind === kind) return validateDesign(source);
  const {tab,inputs,layout} = migrateTemplate(source);
  const tiles = [], groups = [];
  let group;
  for (const item of layout.items) {
    if (!group || item.type === 'section') {
      group = {id:'g'+(groups.length+1),placements:[]};
      groups.push(group);
      if (item.type === 'section') { group.role = item.role; continue; }
    }
    const id = 't'+(tiles.length+1);
    tiles.push({id,...item});
    group.placements.push({id:'p'+tiles.length,tile:id});
  }
  return validateDesign({kind,v:2,type:'layout',layout:{v:1,tab,inputs,tiles,groups}});
}
export function parseDesign(text) {
  const doc = readJSON(text,bytes,9);
  return migrateDesign(doc?.kind === kind ? doc : readJSON(text,bytes,8));
}
export const serializeDesign = doc => JSON.stringify(validateDesign(doc));

// Only an unstyled layout with v1 semantics can return to v1. Never silently flatten a design.
export function toV1(source) {
  const {type,layout} = validateDesign(source);
  check(type === 'layout','loss');
  const {tab,inputs,tiles,groups} = layout;
  const items = [], seen = new Set();
  for (const g of groups) {
    if (g.role) items.push({type:'section',role:g.role});
    for (const p of g.placements) {
      check(!p.size && !p.profiles && !p.hidden && !seen.has(p.tile),'loss');
      seen.add(p.tile);
      const {type,input} = tiles.find(t=>t.id===p.tile);
      items.push({type,input});
    }
  }
  const mode = groups.some(g=>g.role) ? 'sections' : 'auto';
  return validateTemplate({kind:'aura-domu-tab-template',v:1,tab,inputs,layout:{mode,items}});
}

// Bind only a host-provided snapshot of readable states. No service calls or persistence.
export function resolveDesign(source,bindings,profile='desktop',columns=3) {
  const {layout,theme} = validateDesign(source);
  check(profiles.includes(profile),'profile');
  int(columns,1,12);
  if (!layout) return {style:theme.tokens,groups:[]};
  const {inputs,tiles} = layout;
  fields(bindings,inputs.map(i=>String(i.id)));
  const entities = inputs.map(i=>{
    const row = bindings[i.id];
    if (row === null && !i.required) return null;
    check(typeof row?.entity_id === 'string' && row.entity_id.length <= 255 &&
      /^[a-z0-9_]+\.[a-z0-9_]+$/.test(row.entity_id) && row.entity_id.split('.')[0] === i.domain &&
      (!i.deviceClass || row.attributes?.device_class === i.deviceClass),'binding');
    check(row.device_id == null || typeof row.device_id === 'string','device');
    return {entityId:row.entity_id,deviceId:row.device_id ?? null,
      offline:['unavailable','unknown'].includes(row.state)};
  });
  const style = {...theme?.tokens,...layout.style};
  const groups = layout.groups.map(g=>({...g,placements:g.placements.flatMap(p=>{
    const tile = tiles.find(t=>t.id===p.tile), entity = entities[tile.input-1];
    if (!entity || p.hidden) return [];
    const size = {span:tile.type==='media' ? 2 : 1,rows:1,...p.size,...p.profiles?.[profile]};
    return [{...entity,tileId:p.tile,placementId:p.id,type:tile.type,input:tile.input,
      style:{...style,...p.style},rows:size.rows,span:Math.min(columns,size.span),desiredSpan:size.span}];
  })})).filter(g=>g.placements.length);
  check(groups.length,'empty');
  return {style,groups};
}
