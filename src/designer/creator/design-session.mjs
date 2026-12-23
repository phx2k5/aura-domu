import {parseDesign, resolveDesign, serializeDesign, validateDesign} from '../foundation/design.mjs';
import {inputPicker, fail} from '../transfer/mapping.mjs';
import {personalScope, sameScope, canUsePersonalTabs} from './source.mjs';

function unused(rows, prefix) {
  let n = 1;
  while (rows.some(row=>row.id === prefix+n)) n++;
  return prefix+n;
}

// A dialog owns one portable draft. Bindings never enter the document or history.
export function designSession(card, text, initialImage = null) {
  const scope = personalScope(card);
  let closed = false, comparing = false;
  function check() {
    if (closed || !sameScope(card,scope) || !canUsePersonalTabs(card)) fail('context');
  }
  check();
  const original = parseDesign(text);
  let draft = original, image = initialImage;
  const inputs = inputPicker(card,original.layout?.inputs || []);
  const past = [], future = [];

  function edit(change, nextImage = image) {
    check();
    if (comparing) fail('locked');
    const next = structuredClone(draft);
    change(next);
    const valid = validateDesign(next);
    if (image === nextImage && JSON.stringify(valid) === JSON.stringify(draft)) return false;
    past.push({draft,image});
    if (past.length > 50) past.shift();
    future.length = 0;
    draft = valid;
    image = nextImage;
    return true;
  }
  function style(target, key, value) {
    if (!['surface','accent','text','opacity'].includes(key)) fail('style');
    return edit(doc=>{
      if (!doc.theme) fail('profile');
      if (target === 'theme') {
        if (value === null) delete doc.theme.tokens[key];
        else doc.theme.tokens[key] = value;
        return;
      }
      const owner = target === 'board' && doc.layout || place(doc,target).item;
      if (value !== null) (owner.style ??= {})[key] = value;
      else if (owner.style) {
        delete owner.style[key];
        if (!Object.keys(owner.style).length) delete owner.style;
      }
    });
  }
  // Several readable colours count as one step.
  function restyle(changes) {
    return edit(doc=>{
      if (!doc.theme) fail('profile');
      for (const [target,values] of changes) {
        const owner = target === 'board' && doc.layout || place(doc,target).item;
        Object.assign(owner.style ??= {},values);
      }
    });
  }
  function place(doc, id) {
    for (const group of doc.layout?.groups || []) {
      const at = group.placements.findIndex(p=>p.id === id);
      if (at >= 0) return {group,at,item:group.placements[at]};
    }
    fail('reference');
  }
  // Target an adjacent placement, an existing group or a new group by role.
  function move(id, {anchor,after = false,group,role}) {
    if (anchor === id || (group && place(draft,id).group.id === group)) return false;
    return edit(doc=>{
      const {layout} = doc, from = place(doc,id);
      from.group.placements.splice(from.at,1);
      if (anchor) {
        const to = place(doc,anchor);
        to.group.placements.splice(to.at+Number(after),0,from.item);
      } else if (role) {
        layout.groups.push({id:unused(layout.groups,'g'),role,placements:[from.item]});
      } else {
        const to = layout.groups.find(g=>g.id === group);
        if (!to) fail('reference');
        to.placements.push(from.item);
      }
      if (!from.group.placements.length) layout.groups.splice(layout.groups.indexOf(from.group),1);
    });
  }
  function duplicate(id) {
    let copy;
    edit(doc=>{
      const {group,at,item} = place(doc,id);
      copy = unused(doc.layout.groups.flatMap(g=>g.placements),'p');
      group.placements.splice(at+1,0,{...structuredClone(item),id:copy});
    });
    return copy;
  }
  // Sizes belong to one device profile. Null returns to the shared or default size.
  function resize(id, profile, change) {
    return edit(doc=>{
      const {item} = place(doc,id);
      if (change) Object.assign((item.profiles ??= {})[profile] ??= {},change);
      else if (item.profiles) {
        delete item.profiles[profile];
        if (!Object.keys(item.profiles).length) delete item.profiles;
      }
    });
  }
  function step(back) {
    check();
    if (comparing) fail('locked');
    const from = back ? past : future;
    if (!from.length) return false;
    (back ? future : past).push({draft,image});
    ({draft,image} = from.pop());
    return true;
  }

  return {
    inputs, style, restyle, step, move, duplicate, resize,
    preset(surface,accent,picture = image,{text = '#ffffff',variant,kit} = {}) {
      return edit(doc=>{
        if (!doc.theme) {
          doc.type = 'complete';
          doc.theme = {v:1,tokens:{}};
        }
        if (kit) { doc.v = 3; delete doc.theme.variant; doc.theme.kit = structuredClone(kit); }
        else if (variant) { doc.v = 2; delete doc.theme.kit; doc.theme.variant = variant; }
        Object.assign(doc.theme.tokens,{surface,accent,text,opacity:100});
      },picture);
    },
    // Hiding keeps the tile and its device. The last visible tile stays.
    hide(id) {
      return edit(doc=>{
        const rows = doc.layout.groups.flatMap(g=>g.placements);
        if (rows.filter(p=>!p.hidden).length < 2) fail('limit');
        place(doc,id).item.hidden = true;
      });
    },
    unhide() {
      return edit(doc=>{
        for (const p of doc.layout?.groups.flatMap(g=>g.placements) || []) delete p.hidden;
      });
    },
    reset(target) {
      return edit(doc=>{
        if (target === 'theme') {
          if (original.theme) { doc.theme = original.theme; doc.v = original.v; }
          else {
            // Only styling needs a theme. Keep layout edits made since the preset.
            delete doc.theme;
            doc.type = 'layout';
            doc.v = 2;
            for (const owner of [doc.layout,...doc.layout.groups.flatMap(g=>g.placements)]) delete owner.style;
          }
          return;
        }
        const owner = target === 'board' && doc.layout || place(doc,target).item;
        delete owner.style;
      });
    },
    setImage(handle) { return edit(()=>{},handle); },
    get image() { check(); return comparing ? initialImage : image; },
    get comparing() { return comparing; },
    get canUndo() { return !comparing && !!past.length; },
    get canRedo() { return !comparing && !!future.length; },
    showOriginal(active) { check(); comparing = Boolean(active); },
    view(profile, columns) {
      check();
      return resolveDesign(comparing ? original : draft,inputs.snapshot(),profile,columns);
    },
    serialize() { check(); return serializeDesign(draft); },
    close() {
      closed = true;
      image = initialImage = null;
      inputs.cancel();
      past.length = future.length = 0;
    }
  };
}
