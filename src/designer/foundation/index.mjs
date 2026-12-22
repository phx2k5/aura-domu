import {check, fields, freshId, validateTemplate} from './schema.mjs';
export {TemplateError, parseTemplate, validateTemplate, migrateTemplate, serializeTemplate} from './schema.mjs';
export {createTemplateStore} from './store.mjs';

function entityId(id,domain) {
  check(typeof id === 'string' && /^[a-z0-9_]+\.[a-z0-9_]+$/.test(id) &&
    id.length <= 255 && id.split('.')[0] === domain,'domain');
  return id;
}

// Pure preview. The caller supplies only currently readable HA states.
export function instantiateTemplate(document,bindings) {
  const {tab,inputs,layout} = validateTemplate(document);
  fields(bindings,inputs.map(row => String(row.id)));
  const ids = inputs.map(({id,domain,deviceClass,required}) => {
    const state = bindings[id];
    if (state === null && !required) return null;
    check(state && (!deviceClass || state.attributes?.device_class === deviceClass),'binding');
    return entityId(state.entity_id,domain);
  });
  const tiles = {order:[]};
  let section, count = 0;
  for (const item of layout.items) {
    if (item.type === 'section') {
      section = item.role;
      continue;
    }
    const entity = ids[item.input-1];
    if (!entity) continue;
    if (section) {
      const id = 's' + (++count);
      (tiles.sep ??= []).push({id,name:section});
      tiles.order.push('sep:' + id);
      section = undefined;
    }
    if (item.type === 'entity') {
      check(entity.length <= 116,'order');
      check(!tiles.add?.includes(entity),'collision');
      (tiles.add ??= []).push(entity);
      tiles.order.push('ent:' + entity);
    } else {
      const id = 't' + freshId();
      (tiles.special ??= {})[id] = {type:'media',options:{entity}};
      tiles.order.push('tile:' + id);
    }
  }
  check(tiles.order.length,'empty');
  return {icon:tab.icon,hero:tab.hero,tiles};
}

// Only accept explicitly ordered, supported native fields. Never guess a role from a label.
export function extractTemplate(tab,role,roles,sections) {
  fields(tab,['icon','hero','tiles'],['name']);
  const {tiles,icon,hero} = tab;
  fields(tiles,['order'],['add','sep','special']);
  const {add=[],sep=[],special={},order} = tiles;
  check(Array.isArray(add) && Array.isArray(sep) && Array.isArray(order) && order.length <= 50);
  const keys = new Map(), inputs = [], seen = new Map();
  for (const id of add) {
    check(typeof id === 'string' && id.length <= 116,'order');
    keys.set('ent:' + id,{type:'entity',entity:id});
  }
  for (const row of sep) {
    fields(row,['id','name']);
    check(typeof row.id === 'string' && /^s\d{1,3}$/.test(row.id) && Object.hasOwn(sections,row.id),'section');
    keys.set('sep:' + row.id,{type:'section',role:sections[row.id]});
  }
  fields(special, Object.keys(special));
  for (const [id,row] of Object.entries(special)) {
    fields(row,['type','options']);
    fields(row.options,['entity']);
    check(/^t[0-9a-f]{32}$/.test(id) && row.type === 'media','special');
    keys.set('tile:' + id,{type:'media',entity:row.options.entity});
  }
  check(keys.size === add.length + sep.length + Object.keys(special).length && keys.size === order.length,'order');
  const items = order.map(key => {
    const item = keys.get(key);
    check(keys.delete(key),'order');
    if (item.type === 'section') return item;
    const entity = item.entity;
    check(typeof entity === 'string' && Object.hasOwn(roles,entity),'binding');
    if (!seen.has(entity)) {
      const spec = roles[entity];
      fields(spec,['role','domain','required'],['deviceClass']);
      entityId(entity,spec.domain);
      seen.set(entity,inputs.push({id:inputs.length+1,...spec}));
    }
    return {type:item.type,input:seen.get(entity)};
  });
  return validateTemplate({kind:'aura-domu-tab-template',v:1,tab:{role,icon,hero},inputs,
    layout:{mode:sep.length ? 'sections' : 'auto',items}});
}
