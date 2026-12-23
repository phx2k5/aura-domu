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

// Among the devices that fit, the ones a finished page can show best: a blind rather than a gate,
// a dimmable lamp, and the humidity of the room whose temperature is already there.
export function preferred(card, input, rows, used = new Set()) {
  const warm = [...used].map(id=>card.row(id)).find(row=>row?.attrs.device_class === 'temperature');
  const score = ({attrs,room}) => input.domain === 'cover' ? Number(!['gate','garage','door'].includes(attrs.device_class))+Number(attrs.current_position != null)
    : input.domain === 'light' ? Number(attrs.brightness != null) : input.domain === 'media_player' ? Number(!!attrs.media_title)
    : input.deviceClass === 'humidity' ? Number(!!warm?.room && warm.room === room) : 0;
  return rows.reduce((best,row)=>!best || score(row) > score(best) ? row : best,null);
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
  // A finished page starts with devices of the home, each used once. They stay changeable before and after.
  if (look) {
    const used = new Set();
    for (const input of document.inputs) {
      const rows = choices.candidates(input), free = rows.filter(row=>!used.has(row.id));
      const match = preferred(card,input,area ? free.filter(row=>row.room === area) : free,used)?.id;
      if (match) used.add(match);
      if (match || !input.required) choices.choose(input.id,match ?? null);
    }
  }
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
