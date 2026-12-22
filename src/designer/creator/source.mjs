import {extractTemplate} from '../foundation/index.mjs';

export const categories = ['living','bedroom','kitchen','office','room'];
export const icons = ['spark','mdi:sofa','sofa','tv','plug','sensor'];
export const heroes = ['rooms','climate','media','none'];
export const sections = ['comfort','media','lighting','climate','overview'];
export const roles = {
  mainLight:['light'], light:['light'], temperature:['sensor','temperature'],
  humidity:['sensor','humidity'], player:['media_player'], switch:['switch'],
  sensor:['sensor'], cover:['cover'], climate:['climate'], fan:['fan'],
  motion:['binary_sensor','motion']
};

export function placeholder(role, required = true) {
  const [domain, deviceClass] = roles[role];
  return {role,domain,...(deviceClass ? {deviceClass} : {}),required};
}

export function personalScope(card) {
  const hass = card._hass;
  const id = hass?.user?.id;
  if (typeof id !== 'string' || !id || id.trim() !== id || id === 'anon' || id.length > 512 ||
      !hass.connection || hass.connected === false ||
      hass.connection.connected === false || card.isConnected === false) return null;
  return {user:hass.user.id, key:card.localKey(), connection:hass.connection,
    path:globalThis.location?.pathname.split('/')[1]};
}

export function sameScope(card, expected) {
  const current = personalScope(card);
  return !!current && !!expected && Object.keys(expected).every(k=>current[k] === expected[k]);
}

export function canUsePersonalTabs(card) {
  return !!personalScope(card) && card.canEditOwnTabs() &&
    !card.sharedArea('customTabs') && !card.activeSharedDraft();
}

// Capture and single-tile selection must agree before presenting a readable label.
export function placement(card,tc,key) {
  const media = key.startsWith('tile:');
  const id = key.slice(media ? 5 : 4);
  const tile = media && tc.special?.[id];
  if (media ? tile?.type !== 'media' : !key.startsWith('ent:')) return {omission:'unsupported'};
  const entity = media ? tile.options?.entity : id;
  if (typeof entity !== 'string' || entity.length > (media ? 255 : 116)) return {omission:'unsupported'};
  if (!card.ownTileReadable(entity)) return {omission:'unreadable'};
  const state = card._hass.states[entity];
  const domain = entity.split('.')[0];
  const role = Object.keys(roles).find(r=>roles[r][0] === domain &&
    (!roles[r][1] || roles[r][1] === state.attributes?.device_class));
  if (!role || (media && domain !== 'media_player')) return {omission:'unsupported'};
  return {media,id,entity,role};
}

export function fromTab(card, key, only) {
  if (!canUsePersonalTabs(card)) throw new Error('locked');
  const source = card.ownTabs(true)[key];
  if (!source) throw new Error('missing');
  const tc = card.tabCustom(key);
  const omissions = new Set(['localDetails']);
  const inputs = Object.create(null), headers = Object.create(null);
  const tiles = {add:[],special:{},sep:[],order:[]};
  const icon = icons.includes(source.icon) ? source.icon : 'spark';
  const hero = heroes.includes(source.hero) ? source.hero : 'none';
  if (source.icon !== icon || (source.hero && source.hero !== hero)) omissions.add('appearance');
  for (const group of card.ownLayout(key)) {
    if (group.sep && tc.hide.includes('sep:' + group.sep.id)) { omissions.add('hidden'); continue; }
    let header = only ? null : group.sep;
    for (const k of group.keys) {
      if (only && k !== only) continue;
      if (tc.hide.includes(k)) { omissions.add('hidden'); continue; }
      const {media,id,entity,role,omission} = placement(card,tc,k);
      if (omission) { omissions.add(omission); continue; }
      if (header) {
        headers[header.id] = 'overview';
        tiles.sep.push({id:header.id,name:'overview'});
        tiles.order.push('sep:' + header.id);
        header = null;
      }
      inputs[entity] = placeholder(role);
      if (media) tiles.special[id] = {type:'media',options:{entity}};
      else tiles.add.push(entity);
      tiles.order.push(k);
    }
  }
  if (!tiles.order.length) throw new Error('noSupportedTiles');
  for (const field of ['add','special','sep']) if (!Object.keys(tiles[field]).length) delete tiles[field];
  const document = extractTemplate({icon,hero,tiles},'room',inputs,headers);
  return {document, omissions:[...omissions]};
}
