import test from 'node:test';
import assert from 'node:assert/strict';
import {createTransfer} from '../src/designer/transfer/index.mjs';
import {mapping,placed,preferred} from '../src/designer/transfer/mapping.mjs';
import {templates,templateDesign} from '../src/designer/creator/look.mjs';
import {tabOf} from '../src/designer/kit/tab.mjs';
import {kitDesign,kitStyles} from '../src/designer/kit/styles.mjs';

const device = (id,room,attrs = {},state = 'on')=>({id,room,attrs,state,domain:id.split('.')[0]});
const home = () => [
  device('light.bath','bath',{brightness:9}), device('light.sofa','living',{brightness:9}), device('light.dead','living',{brightness:9},'unavailable'),
  device('cover.gate','garage',{device_class:'gate',current_position:0}), device('cover.blind','living',{current_position:40}),
  device('sensor.bath_t','bath',{device_class:'temperature'}), device('sensor.living_t','living',{device_class:'temperature'}),
  device('sensor.bath_h','bath',{device_class:'humidity'}), device('sensor.living_h','living',{device_class:'humidity'}),
  device('sensor.cell','living',{device_class:'battery'}), device('sensor.meter','living',{device_class:'power'}),
  device('media_player.tv','living',{media_title:'x'})
];
function fake(rows,tiles = {},own = {}) {
  const saved = {own};
  const card = {_hass:{user:{id:'u'},connection:{},states:Object.fromEntries(rows.map(r=>[r.id,{entity_id:r.id,state:r.state,attributes:r.attrs}]))},
    localKey:()=>1,canEditOwnTabs:()=>true,activeSharedDraft:()=>false,sharedArea:()=>false,getModel:()=>({rows}),
    row:id=>rows.find(r=>r.id===id),ownTileReadable:id=>rows.some(r=>r.id===id),labelFor:r=>r.id,
    uiPrefs:()=>({tab_tiles:tiles}),ownTabs:()=>saved.own,tabPrefs:()=>({}),
    tabCustom:tab=>({add:[],hide:[],...(saved.own[tab]?.tiles || tiles[tab])}),
    ownSave(change){ change(saved); return true; }};
  return {card,saved};
}
const root = {ownerDocument:{createElement:()=>({setAttribute(){}})},replaceChildren(){}};
function tap(card,design,area) {
  const {document,look} = tabOf(design), done = [];
  createTransfer({root,card,t:k=>k,normalize:x=>x,close(){},onApplied:(...a)=>done.push(a)}).apply(document,'Test',area,look);
  return done[0];
}

test('One tap fills every template with devices of the home, each used once',()=>{
  globalThis.localStorage ??= {setItem(){}};
  for (const design of [...templates.map(templateDesign),...kitStyles.map(kitDesign)]) {
    const {card,saved} = fake(home()), [result,name] = tap(card,design), tab = saved.own[result.target];
    const ids = [...tab.tiles.add,...Object.values(tab.tiles.special || {}).map(s=>s.options.entity)];
    assert.equal(name,'Test');
    assert.equal(new Set(ids).size,ids.length);
    for (const id of ['light.sofa','cover.blind','sensor.living_t','media_player.tv']) assert.ok(ids.includes(id),id);
    for (const id of ['cover.gate','light.dead']) if (!design.theme.kit) assert.ok(!ids.includes(id),id);
    result.undo();
    assert.deepEqual(saved.own,{});
  }
});

test('Devices the user placed come first, hidden and unreachable ones last',()=>{
  const {card} = fake(home(),{home:{add:['light.bath']},climate:{hide:['ent:sensor.living_t']},'room:bath':{add:['light.sofa']}});
  const known = placed(card), pick = (domain,deviceClass)=>preferred(card,{domain,deviceClass},home().filter(r=>r.domain===domain && (deviceClass ? r.attrs.device_class===deviceClass : !['temperature','humidity'].includes(r.attrs.device_class))),new Set(),known).id;
  assert.equal(pick('light'),'light.bath');
  assert.equal(pick('sensor','temperature'),'sensor.bath_t');
  assert.equal(pick('cover'),'cover.blind');
  assert.equal(pick('sensor'),'sensor.meter');
});

test('A required place without a device does not stop the page, an empty home and a full bar say why',()=>{
  const {document} = tabOf(templateDesign(templates[0]));
  const strict = {...document,inputs:document.inputs.map(i=>({...i,required:true}))};
  const {card,saved} = fake([device('light.one','living')]);
  const run = (card,doc)=>createTransfer({root,card,t:k=>k,normalize:x=>x,close(){},onApplied(){}}).apply(doc,'','');
  run(card,strict);
  assert.deepEqual(saved.own.own1.tiles.add,['light.one']);
  assert.equal(saved.own.own1.name,'room');
  assert.throws(()=>run(fake([]).card,strict),{code:'unassigned'});
  const full = Object.fromEntries([1,2,3,4,5].map(n=>['own'+n,{tiles:{add:[]}}]));
  assert.throws(()=>run(fake(home(),{},full).card,strict),{code:'full'});
  assert.equal(mapping(fake([]).card,strict).selected(1),undefined);
});

test('A chosen room is never left',()=>{
  const {card,saved} = fake(home()), [{target}] = tap(card,templateDesign(templates[0]),'bath');
  assert.ok(saved.own[target].tiles.add.every(id=>id.includes('bath')));
});
