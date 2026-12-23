import {instantiateTemplate,validateTemplate} from '../foundation/index.mjs';
import {personalScope,sameScope,canUsePersonalTabs} from '../creator/source.mjs';

export function fail(code) { throw Object.assign(new Error(code),{code}); }

function eligible(card, input, id) {
  const state = card._hass.states[id];
  return id.split('.')[0] === input.domain && state?.entity_id === id &&
    (!input.deviceClass || state.attributes?.device_class === input.deviceClass) &&
    card.ownTileReadable(id);
}
const online = state => !['unknown','unavailable'].includes(state.state);
const slots = ['own1','own2','own3','own4','own5'];

// What the user already placed or hid on the dashboard. Home counts most, then every other page.
export function placed(card) {
  const own = card.ownTabs?.() || {}, pages = new Set(['home',...Object.keys(card.uiPrefs?.().tab_tiles || {}),...Object.keys(own)]);
  const known = new Map();
  if (!card.tabCustom) return known;
  const note = (id,value)=>{ if (value < 0 || !(known.get(id) >= value)) known.set(id,value); };
  const hidden = [];
  for (const page of pages) {
    const {add,hide,special = {}} = card.tabCustom(page), value = page === 'home' ? 8 : 5;
    for (const id of [...add,...Object.values(special).map(tile=>tile?.options?.entity)]) if (typeof id === 'string') note(id,value);
    if (!Object.hasOwn(own,page)) for (const key of hide) hidden.push(key.slice(key.indexOf(':')+1));
  }
  for (const id of hidden) if (!known.has(id)) note(id,-20);
  return known;
}
const readings = ['power','energy','carbon_dioxide','illuminance','temperature','humidity','pm25','aqi','moisture','pressure'];
// Among the devices that fit, the ones a finished page can show best: reachable, already chosen by the user, in a room,
// the room with a player before a bathroom, a blind rather than a gate, a dimmable lamp, and the humidity of the room whose temperature is already there.
export function preferred(card, input, rows, used = new Set(), known = placed(card)) {
  const warm = [...used].map(id=>card.row(id)).find(row=>row?.attrs.device_class === 'temperature');
  const suits = ({attrs,room}) => input.domain === 'cover' ? (['gate','garage','door'].includes(attrs.device_class) ? -10 : 0)+Number(attrs.current_position != null)
    : input.domain === 'light' ? Number(attrs.brightness != null) : input.domain === 'media_player' ? Number(!!attrs.media_title)
    : input.deviceClass === 'humidity' ? 9*Number(!!warm?.room && warm.room === room)
    : input.domain === 'sensor' && !input.deviceClass ? 2*Number(readings.includes(attrs.device_class))-3*Number(attrs.device_class === 'battery') : 0;
  const lounge = new Set((card.getModel?.().rows || []).filter(row=>row.id.startsWith('media_player.')).map(row=>row.room));
  const score = row => suits(row)+Number(lounge.has(row.room))+(known.get(row.id) || 0)+2*Number(!!row.room && row.room !== '__unassigned')-
    (card._hass && !online(card._hass.states[row.id] || {}) ? 40 : 0);
  return rows.reduce((best,row)=>!best || score(row) > score(best) ? row : best,null);
}
// Fills every place with a device of the home, each used once. An empty place is skipped.
export function assign(card, picker, inputs, area = '') {
  const used = new Set(), known = placed(card);
  for (const input of inputs) {
    const rows = picker.candidates(input).filter(row=>(!area || row.room === area) && !used.has(row.id));
    const match = preferred(card,input,rows,used,known)?.id;
    if (match) used.add(match);
    if (match || !input.required) picker.choose(input.id,match ?? null);
  }
}
// Shared picker and permission checks. Only the v1 adapter can install a tab.
export function inputPicker(card, inputs, area = '') {
  const scope = personalScope(card);
  const chosen = new Map();
  const automatic = new Set();
  let finished = false;
  function check() {
    if (finished || !sameScope(card,scope)) fail('context');
  }
  function candidates(input) {
    check();
    const rows = card.getModel().rows.filter(row=>eligible(card,input,row.id));
    const score = row => Number(online(card._hass.states[row.id]))*2 + Number(!!area && row.room === area);
    return rows.sort((a,b)=>score(b)-score(a));
  }
  for (const input of inputs) {
    const matches = candidates(input).filter(row=>(!area || row.room===area) && online(card._hass.states[row.id]));
    if (matches.length === 1) {
      chosen.set(input.id,matches[0].id);
      automatic.add(input.id);
    }
  }
  function choose(id, entity) {
    check();
    const input = inputs.find(i=>i.id === id);
    if (!input || (entity === null ? input.required : !eligible(card,input,entity))) fail('invalidChoice');
    automatic.delete(id);
    chosen.set(id,entity);
  }
  function picker(id, title, back, changed) {
    const input = inputs.find(i=>i.id === id);
    if (!input) return null;
    const rows = candidates(input);
    return {title,back,value:chosen.get(id),search:true,clearCurrent:true,
      options:card.pickerList(rows,r=>r.id,false),
      apply(value){ choose(id,value); changed(); }};
  }
  function snapshot(checkTarget) {
    check();
    if (!canUsePersonalTabs(card)) fail('locked');
    checkTarget?.();
    const bindings = {};
    for (const input of inputs) {
      const entity = chosen.get(input.id);
      if (entity === undefined) fail(input.required ? 'requiredMissing' : 'confirmSkip');
      if (entity !== null && !eligible(card,input,entity)) fail('staleSelection');
      if (automatic.has(input.id)) {
        const available = candidates(input).filter(row=>(!area || row.room===area) && online(card._hass.states[row.id]));
        if (available.length !== 1 || available[0].id !== entity) fail('staleSelection');
      }
      bindings[input.id] = entity === null ? null : card._hass.states[entity];
    }
    return bindings;
  }
  return {candidates,choose,picker,selected:id=>chosen.get(id),snapshot,
    cancel(){finished=true;chosen.clear();}};
}

export function mapping(card, source, area = '', translate = key=>key, look = null) {
  const document = validateTemplate(source);
  const scope = personalScope(card);
  const target = canUsePersonalTabs(card) && slots.find(key=>!card.ownTabs(true)[key]);
  const choices = inputPicker(card,document.inputs,area);
  // Every place starts with a device of the home. They stay changeable before and after.
  assign(card,choices,document.inputs,area);
  function build(name) {
    const bindings = choices.snapshot(()=>{
      if (!target || card.ownTabs(true)[target]) fail('slotConflict');
    });
    const ids = document.layout.items.filter(i=>i.type==='entity')
      .map(i=>choices.selected(i.input)).filter(Boolean);
    if (new Set(ids).size !== ids.length) fail('duplicateEntity');
    if (!name.trim() || name.trim().length > 24 || /[\x00-\x1f]/.test(name)) fail('name');
    const tab = instantiateTemplate(document,bindings);
    for (const section of tab.tiles.sep || []) section.name = translate(section.name);
    tab.name = name.trim();
    if (look) {
      const tiles = Object.fromEntries(Object.entries(look.sizes).map(([id,size])=>[choices.selected(Number(id)),size]).filter(([id])=>id).map(([id,size])=>['ent:'+id,size]));
      tab.kit = {tokens:look.tokens,kit:look.kit,...(Object.keys(tiles).length && {tiles})};
    }
    return tab;
  }
  function commit(name,normalize) {
    const tab = build(name);
    const clean = normalize(structuredClone(tab));
    if (!clean || !equivalent(tab,clean)) fail('normalizationLoss');
    const snapshot = JSON.stringify(clean);
    const before = card.tabPrefs()[target];
    const ok = card.ownSave(q=>{
      if (q.own[target]) fail('slotConflict');
      q.own[target] = clean;
    },true);
    if (!ok) fail('saveFailed');
    choices.cancel();
    function visibility(value) {
      const prefs = card.tabPrefs();
      if (value === undefined) delete prefs[target]; else prefs[target] = value;
      try { localStorage.setItem('aura-domu:tabs',JSON.stringify(prefs)); return true; }
      catch { return false; }
    }
    return {target,visible:visibility(false),undo(){
      if (!sameScope(card,scope) || !canUsePersonalTabs(card) ||
        !equivalent(card.ownTabs(true)[target],JSON.parse(snapshot))) fail('changed');
      if (!card.ownSave(q=>{
        if (!equivalent(q.own[target],JSON.parse(snapshot))) fail('changed');
        delete q.own[target];
      },true)) fail('saveFailed');
      if (card.tabPrefs()[target] === false) return visibility(before);
      return true;
    }};
  }
  const {candidates,choose,picker,selected,cancel} = choices;
  return {document,target,candidates,choose,picker,selected,build,commit,cancel};
}

function equivalent(a,b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a)!==Array.isArray(b)) return false;
  return Object.keys(a).length === Object.keys(b).length &&
    Object.keys(a).every(k=>Object.hasOwn(b,k) && equivalent(a[k],b[k]));
}
