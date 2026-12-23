// What a tab takes over from a design: the plain v1 arrangement plus its look and tile sizes.
import {toV1, validateDesign} from '../foundation/design.mjs';
import {kitTheme} from './kit.mjs';

export function tabOf(source) {
  const {layout,theme:colours} = validateDesign(source), theme = kitTheme(colours);
  if (!layout) return null;
  // Hidden tiles are left out, and so are the devices that only they used.
  const groups = layout.groups.map(g=>({...g,placements:g.placements.filter(p=>!p.hidden)})).filter(g=>g.placements.length);
  if (!groups.length) return null;
  const shown = new Set(groups.flatMap(g=>g.placements.map(p=>p.tile))), tiles = layout.tiles.filter(t=>shown.has(t.id));
  const used = layout.inputs.filter(i=>tiles.some(t=>t.input === i.id)), ids = new Map(used.map((i,n)=>[i.id,n+1]));
  const sizes = {};
  // With a look a player is drawn by the kit like every other device, only wider.
  const kindOf = tile=>theme ? 'entity' : tile.type;
  for (const p of groups.flatMap(g=>g.placements)) {
    const tile = tiles.find(t=>t.id === p.tile), {opacity,...style} = {...layout.style,...p.style};
    const size = {...(tile.type === 'media' && {span:2}),...p.size,...p.profiles?.desktop}, look = {...(size.span > 1 && {span:size.span}),...(size.rows > 1 && {rows:size.rows}),...style};
    if (kindOf(tile) === 'entity' && Object.keys(look).length) sizes[ids.get(tile.input)] = look;
  }
  const plain = {v:1,tab:theme ? {...layout.tab,hero:'none'} : layout.tab,inputs:used.map(i=>({...i,id:ids.get(i.id)})),tiles:tiles.map(t=>({...t,type:kindOf(t),input:ids.get(t.input)})),
    groups:groups.map((g,n)=>({id:g.id,...(g.role && {role:g.role}),placements:g.placements.map(({id,tile})=>({id,tile}))}))};
  try {
    const document = toV1({kind:'aura-domu-design',v:2,type:'layout',layout:plain});
    return {document,look:theme ? {...theme,sizes} : null};
  } catch { return null; }
}
