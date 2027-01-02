// Custom Tasks tiles on Home (and any tab): one tile per to-do list, with an
// editable title; a tap opens the list dialog scoped to that tile's lists.
import test from 'node:test';
import assert from 'node:assert/strict';
import {cardWith} from './harness.mjs';
import {makeHass} from './fixtures.mjs';

const flush = ()=>new Promise(resolve=>setImmediate(resolve));
const groceries = 't'+'1'.repeat(32), hardware = 't'+'2'.repeat(32), chores = 't'+'3'.repeat(32);
const lists = [
  ['todo.groceries','Groceries','2'],
  ['todo.hardware','Hardware store','1'],
  ['todo.chores_alex','Chores Alex','1'],
  ['todo.chores_sam','Chores Sam','1'],
];
function setup() {
  const h = makeHass({language:'en',entities:lists.map(([id,name,state])=>({id,name,state,attrs:{supported_features:7}}))});
  const items = {
    'todo.groceries':[{uid:'g1',summary:'Paper towels'},{uid:'g2',summary:'Eggs'}],
    'todo.hardware':[{uid:'h1',summary:'Screws'}],
    'todo.chores_alex':[{uid:'a1',summary:'Bins out'}],
    'todo.chores_sam':[{uid:'s1',summary:'Water plants'}],
  };
  h.callWS = async ({entity_id})=>({items:items[entity_id] || []});
  const c = cardWith(h,{});
  c.queue = c.toast = c.setHTML = ()=>{};
  c.$ = sel=>sel === '.aura-dialog' ? {showModal(){}} : null;
  c.ui.page = 'home';
  c.gotPrefs('user',{ui:{tab_tiles:{home:{special:{
    [groceries]:{type:'tasks',options:{entities:['todo.groceries'],name:'Weekly shop'}},
    [hardware]:{type:'tasks',options:{entities:['todo.hardware']}},
    [chores]:{type:'tasks',options:{entities:['todo.chores_alex','todo.chores_sam']}},
  },order:['tile:'+groceries,'tile:'+hardware,'tile:'+chores]}}}});
  return {c,h};
}
const tile = (c,id,tab = 'home')=>c.specialTileItem(tab,id,c.tabCustom(tab).special[id]);

test('tasks widget is offered in Home customise and survives saved prefs',()=>{
  const {c} = setup();
  const opts = c.pickOptions('tab_add','home').options.map(o=>o[0]);
  assert.ok(opts.includes('special:tasks'));
  assert.deepEqual([...c.tabCustom('home').order],['tile:'+groceries,'tile:'+hardware,'tile:'+chores]);
  assert.equal(c.tabCustom('home').special[groceries].options.name,'Weekly shop');
  const restored = cardWith(makeHass({}),{});
  restored.queue = restored.toast = ()=>{};
  assert.equal(restored.importPrefs(c.backupText()),true);
  assert.equal(restored.tabCustom('home').special[groceries].options.name,'Weekly shop');
  assert.deepEqual([...restored.tabCustom('home').special[chores].options.entities],
    ['todo.chores_alex','todo.chores_sam']);
});

test('named single-list tile: custom title, list name in subtitle even with items',async ()=>{
  const {c} = setup();
  tile(c,groceries); await flush();
  const html = tile(c,groceries).html;
  assert.match(html,/Weekly shop/);
  assert.match(html,/Groceries — Paper towels, Eggs/);
  assert.doesNotMatch(html,/Hardware store|Screws/);
  assert.equal(tile(c,groceries).label,'Weekly shop');
});

test('unnamed single-list tile is titled by its list, not "Tasks"',async ()=>{
  const {c} = setup();
  tile(c,hardware); await flush();
  const html = tile(c,hardware).html;
  assert.match(html,/<span class="label">[^<]*<svg[\s\S]*?Hardware store<\/span>/);
  assert.match(html,/Screws/);
  assert.equal(tile(c,hardware).label,'Hardware store');
});

test('multi-list tile names both lists and opens a tabbed dialog',async ()=>{
  const {c} = setup();
  tile(c,chores); await flush();
  const html = tile(c,chores).html;
  assert.match(html,/Chores Alex · Chores Sam — Bins out, Water plants/);
  c.openGroup(html.match(/data-group="([^"]+)"/)[1]);
  await flush();
  assert.deepEqual([...c.todoModeLists()],['todo.chores_alex','todo.chores_sam']);
  const dialog = c.todoDialog();
  assert.match(dialog,/Chores Alex/);
  assert.match(dialog,/Chores Sam/);
  assert.match(dialog,/Bins out/);
  assert.doesNotMatch(dialog,/Paper towels/);
});

test('tap on a Home tile opens the list dialog scoped to that list; add/check stay scoped',async ()=>{
  const {c} = setup();
  const writes = [];
  c.call = async (...args)=>writes.push(args);
  tile(c,groceries); await flush();
  const html = tile(c,groceries).html;
  c.openGroup(html.match(/data-group="([^"]+)"/)[1]);
  await flush();
  assert.deepEqual([...c.todoModeLists()],['todo.groceries']);
  const dialog = c.todoDialog();
  assert.match(dialog,/Groceries/);
  assert.match(dialog,/Paper towels/);
  assert.doesNotMatch(dialog,/Screws|Hardware store/);
  await c.todoDo('add_item',{item:'Coffee'});
  await c.todoDo('update_item',{item:'g1',status:'completed'});
  assert.deepEqual(writes.map(w=>[w[2],w[3].entity_id]),
    [['add_item','todo.groceries'],['update_item','todo.groceries']]);
});

test('a tasks tile on a room page opens its list too',async ()=>{
  const {c} = setup();
  c.ui.page = 'room'; c.ui.area = 'kitchen';
  c.gotPrefs('user',{ui:{tab_tiles:{'room:kitchen':{special:{
    [groceries]:{type:'tasks',options:{entities:['todo.groceries'],name:'Weekly shop'}},
  },order:['tile:'+groceries]}}}});
  tile(c,groceries,'room:kitchen'); await flush();
  const html = tile(c,groceries,'room:kitchen').html;
  c.openGroup(html.match(/data-group="([^"]+)"/)[1]);
  await flush();
  assert.deepEqual([...c.todoModeLists()],['todo.groceries']);
  assert.match(c.todoDialog(),/Paper towels/);
});

test('the built-in Home Tasks card keeps its title and subtitle',async ()=>{
  const {c} = setup();
  c.taskHomeCard(['todo.groceries']); await flush();
  const html = c.taskHomeCard(['todo.groceries']);
  assert.match(html,/<span class="label">[^<]*<svg[\s\S]*?Tasks<\/span>/);
  assert.match(html,/<small>Paper towels, Eggs<\/small>/);
});

test('editor offers a name field; blank name is dropped on save',()=>{
  const {c} = setup();
  const html = c.renderSpecialOptions('tasks',{entities:['todo.hardware'],name:''});
  assert.match(html,/name="name"/);
  assert.match(html,/Name/);
  assert.equal(c.tabCustom('home').special[hardware].options.name,undefined);
});

test('a name with control characters, an overlong name, or a name on events drops the tile',()=>{
  const {c} = setup();
  const bad = 't'+'4'.repeat(32), long = 't'+'5'.repeat(32), events = 't'+'6'.repeat(32);
  c.gotPrefs('user',{ui:{tab_tiles:{home:{special:{
    [bad]:{type:'tasks',options:{entities:['todo.groceries'],name:'Two\nlines'}},
    [long]:{type:'tasks',options:{entities:['todo.groceries'],name:'x'.repeat(65)}},
    [events]:{type:'events',options:{entities:['calendar.home'],name:'Named'}},
    [groceries]:{type:'tasks',options:{entities:['todo.groceries'],name:'  Weekly shop  '}},
  },order:['tile:'+bad,'tile:'+long,'tile:'+events,'tile:'+groceries]}}}});
  assert.deepEqual(Object.keys(c.tabCustom('home').special),[groceries]);
  assert.equal(c.tabCustom('home').special[groceries].options.name,'Weekly shop');
});
