export class TemplateError extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}
export function check(ok, code = 'shape') {
  if (!ok) throw new TemplateError(code);
}
export function fields(obj, required, optional = []) {
  check(obj && Object.getPrototypeOf(obj) === Object.prototype);
  check(required.every(k => Object.hasOwn(obj,k)));
  for (const k of Reflect.ownKeys(obj)) {
    const desc = Object.getOwnPropertyDescriptor(obj,k);
    check((required.includes(k) || optional.includes(k)) && desc.enumerable && 'value' in desc, 'field');
  }
}
export function limit(text, max) {
  check(typeof text === 'string' && text.length <= max && new TextEncoder().encode(text).length <= max, 'size');
}

// Scan structural tokens before JSON.parse loses duplicate (including escaped) keys.
export function readJSON(text, max, depth) {
  limit(text,max);
  const stack = [];
  try {
    for (let i=0; i<text.length; i++) {
      const token = text[i];
      if (token === '{' || token === '[') {
        check(stack.length < depth, 'depth');
        stack.push(new Set());
      } else if (token === '}' || token === ']') stack.pop();
      else if (token === '"') {
        const start = i;
        while (++i < text.length && text[i] !== '"') {
          if (text[i] === '\\') i++;
        }
        let end = i+1;
        while (end < text.length && /\s/.test(text[end])) end++;
        if (text[end] !== ':') continue;
        const key = JSON.parse(text.slice(start,i+1));
        const keys = stack.at(-1);
        check(keys && !keys.has(key), 'duplicate');
        keys.add(key);
      }
    }
    return JSON.parse(text);
  } catch (e) {
    if (e instanceof TemplateError) throw e;
    throw new TemplateError('json');
  }
}

const kind = 'aura-domu-tab-template';
const roles = new Map([
  ['mainLight','light'], ['light','light'], ['temperature','sensor:temperature'],
  ['humidity','sensor:humidity'], ['motion','binary_sensor:motion'], ['player','media_player'],
  ['sensor','sensor'], ['switch','switch'], ['cover','cover'], ['climate','climate'], ['fan','fan']
]);
export function validateTemplate(doc) {
  fields(doc,['kind','v','tab','inputs','layout']);
  check(doc.kind === kind && doc.v === 1,'version');
  fields(doc.tab,['role','icon','hero']);
  const {role,icon,hero} = doc.tab;
  check(['living','bedroom','kitchen','office','room'].includes(role),'role');
  check(['spark','mdi:sofa','sofa','tv','plug','sensor'].includes(icon),'icon');
  check(['rooms','climate','media','none'].includes(hero),'hero');
  check(Array.isArray(doc.inputs) && doc.inputs.length > 0 && doc.inputs.length <= 30,'inputs');
  const inputs = [];
  for (const row of doc.inputs) {
    fields(row,['id','role','domain','required'],['deviceClass']);
    const {id,role,domain,deviceClass,required} = row;
    check(id === inputs.length + 1 && typeof required === 'boolean','input');
    const expected = roles.get(role);
    check(expected && domain === expected.split(':')[0] && deviceClass === expected.split(':')[1],'role');
    inputs.push({id,role,domain,...(deviceClass ? {deviceClass} : {}),required});
  }
  fields(doc.layout,['mode','items']);
  const {mode,items} = doc.layout;
  check(Array.isArray(items) && items.length <= 50,'items');
  const used = new Set(), simple = new Set(), clean = [];
  let sections = 0;
  for (const item of items) {
    if (item?.type === 'section') {
      fields(item,['type','role']);
      check(['comfort','media','lighting','climate','overview'].includes(item.role),'section');
      check(++sections <= 20 && clean.at(-1)?.type !== 'section','section');
      clean.push({type:'section',role:item.role});
    } else {
      fields(item,['type','input']);
      const {type,input} = item;
      check(Number.isInteger(input) && input >= 1 && input <= inputs.length,'reference');
      if (type === 'entity') {
        check(!simple.has(input),'collision');
        simple.add(input);
      } else check(type === 'media' && inputs[input-1].domain === 'media_player','type');
      used.add(input);
      clean.push({type,input});
    }
  }
  check(used.size === inputs.length && items.length - sections <= 30,'count');
  check(mode === (sections ? 'sections' : 'auto') && clean.at(-1)?.type !== 'section','layout');
  return {kind,v:1,tab:{role,icon,hero},inputs,layout:{mode,items:clean}};
}

export function migrateTemplate(doc) {
  if (doc?.kind === 'aura-domu/tab-template') {
    fields(doc,['kind','schemaVersion','tab','inputs','layout']);
    check(doc.schemaVersion === 1,'version');
    return validateTemplate({kind,v:1,tab:doc.tab,inputs:doc.inputs,layout:doc.layout});
  }
  return validateTemplate(doc);
}
export const parseTemplate = text => migrateTemplate(readJSON(text,32768,8));
export const serializeTemplate = doc => JSON.stringify(validateTemplate(doc));

// getRandomValues is available on local HTTP dashboards as well as HTTPS.
export function freshId() {
  const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes,b => b.toString(16).padStart(2,'0')).join('');
}
