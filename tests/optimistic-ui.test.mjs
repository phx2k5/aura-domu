import test from 'node:test';
import assert from 'node:assert/strict';
import {cardWith} from './harness.mjs';
import {makeHass} from './fixtures.mjs';

const id = 'todo.shopping_qfc';
function setup(sf = 1|2|4|64) {
  const h = makeHass({language:'en',entities:[{id,name:'Shopping QFC',state:'1',attributes:{supported_features:sf}}]});
  h.states[id].attributes.supported_features = sf;
  h.user = {id:'u1',name:'Alex',is_admin:true};
  const c = cardWith(h), sent = [], said = [];
  c.queue = () => {}; c.renderEditor = () => {}; c.toast = m => said.push(m);
  c.todoList = id; c.todoModeLists = () => [id]; c.readOnly = () => false;
  c.todoStore().set(id,{items:[{uid:'a',summary:'Milk',done:false}],server:[{uid:'a',summary:'Milk',done:false}],ops:[],state:'1'});
  c.loadTodo = async () => {};
  h.callService = async (...a) => { sent.push(a); };
  return {c,h,sent,said};
}

test('todo add renders immediately pending and reconciles without duplicate', async () => {
  const {c,sent} = setup();
  let release; c._hass.callService = (...a) => { sent.push(a); return new Promise(r=>release=r); };
  const p = c.todoDo('add_item',{item:'Bread'});
  const items = c.todoStore().get(id).items;
  assert.equal(items.length,2);
  assert.equal(items[1].summary,'Bread');
  assert.equal(items[1].pending,true);
  assert.match(c.todoDialog(),/Saving…/);
  release(); assert.equal(await p,true);
  assert.equal(sent[0][2].description,undefined,'no source tagging in this change');
  const server=[{uid:'a',summary:'Milk',done:false},{uid:'b',summary:'Bread',done:false}];
  const ops=c.todoReconcile(server,c.todoStore().get(id).ops);
  assert.equal(ops.length,0);
  assert.equal(c.todoMerge(server,ops).length,2);
});

test('todo add with due date keeps the due date locally while pending', async () => {
  const {c,sent} = setup(1|2|4|16|32);
  const tomorrow = c.calStep(c.dayKey(Date.now()),1);
  let release; c._hass.callService = (...a) => { sent.push(a); return new Promise(r=>release=r); };
  const p = c.todoDo('add_item',{item:'Bins',due_datetime:`${tomorrow} 09:30:00`});
  const pending = c.todoStore().get(id).items.find(x=>x.summary==='Bins');
  assert.equal(pending.pending,true);
  assert.equal(pending.due,`${tomorrow}T09:30:00`);
  release(); assert.equal(await p,true);
  assert.equal(sent[0][2].due_datetime,`${tomorrow} 09:30:00`);
});

test('todo edit (rename/due) renders pending, survives a stale poll, reverts on failure', async () => {
  const {c,h,said} = setup(1|2|4|16|32|64);
  const tomorrow = c.calStep(c.dayKey(Date.now()),1);
  let release; h.callService = () => new Promise(r=>release=r);
  const p = c.todoDo('update_item',{item:'a',rename:'Oat milk',status:'needs_action',description:'',due_date:tomorrow});
  const items = c.todoStore().get(id).items;
  assert.equal(items[0].summary,'Oat milk');
  assert.equal(items[0].due,tomorrow);
  assert.equal(items[0].pending,true);
  const stale=[{uid:'a',summary:'Milk',done:false}];
  const ops=c.todoReconcile(stale,c.todoStore().get(id).ops);
  assert.equal(ops.length,1,'edit op kept until the server confirms it');
  assert.equal(c.todoMerge(stale,ops)[0].due,tomorrow);
  release(); assert.equal(await p,true);
  assert.deepEqual(said,[],'no success toast');
  // server confirms the first edit, then a second edit fails
  const cache=c.todoStore().get(id);
  cache.server=[{uid:'a',summary:'Oat milk',done:false,due:tomorrow}]; cache.ops=[]; cache.items=cache.server;
  h.callService = async () => { throw new Error('no'); };
  assert.equal(await c.todoDo('update_item',{item:'a',rename:'Nope',status:'needs_action',due_date:null}),false);
  assert.equal(c.todoStore().get(id).items[0].summary,'Oat milk','failed edit reverted to the server list');
  assert.ok(said.length,'error toast on failure');
});

test('todo check/delete optimistic and revert on failure with toast', async () => {
  const {c,h,said} = setup();
  h.callService = async () => { throw new Error('no'); };
  assert.equal(await c.todoDo('update_item',{item:'a',status:'completed'}),false);
  assert.equal(c.todoStore().get(id).items[0].done,false,'reverted');
  assert.ok(said.length,'error toast');
  assert.equal(await c.todoDo('remove_item',{item:'a'}),false);
  assert.equal(c.todoStore().get(id).items.length,1,'delete reverted');
});

test('check persists through stale polls until confirmed', async () => {
  for (const list of ['todo.chores_alex','todo.shopping_costco']) {
    const h = makeHass({language:'en',entities:[{id:list,name:list,state:'1',attributes:{supported_features:7}}]});
    h.states[list].attributes.supported_features=7; h.user={id:'u1',name:'Alex',is_admin:true};
    const c = cardWith(h); c.queue=()=>{}; c.renderEditor=()=>{}; c.toast=()=>{};
    c.todoList=list; c.todoModeLists=()=>[list]; c.readOnly=()=>false;
    const item={uid:'x',summary:'Bins out',done:false};
    c.todoStore().set(list,{items:[item],server:[item],ops:[],state:'1'});
    h.callService=async()=>{};
    // stale poll: the list integration still says needs_action, count unchanged
    h.callWS=async()=>({items:[{uid:'x',summary:'Bins out',status:'needs_action'}]});
    const realLoad=c.loadTodo.bind(c);
    await c.todoDo('update_item',{item:'x',status:'completed'});
    await realLoad(list); await realLoad(list);
    assert.equal(c.todoStore().get(list).items[0].done,true,`${list} stays completed on stale poll`);
    assert.equal(c.todoStore().get(list).ops.length,1,'op kept until confirmed');
    h.callWS=async()=>({items:[{uid:'x',summary:'Bins out',status:'completed'}]});
    await realLoad(list);
    assert.equal(c.todoStore().get(list).items[0].done,true);
    assert.equal(c.todoStore().get(list).ops.length,0,'op reconciled');
  }
});

test('calendar add renders pending immediately, failure reverts and reopens draft, session change clears pending', async () => {
  const h = makeHass({language:'en',entities:[{id:'calendar.family',name:'Family',state:'off',attributes:{supported_features:1}}]});
  h.states['calendar.family'].attributes.supported_features = 1;
  h.config.time_zone='America/Los_Angeles'; h.user={id:'u1',name:'Alex',is_admin:true};
  const c = cardWith(h), said=[];
  c.queue=()=>{}; c.renderEditor=()=>{}; c.toast=m=>said.push(m); c.signatures={};
  const dialog={closed:0,close(){this.closed++;},querySelectorAll:()=>[]};
  c.$=s=>s==='.aura-dialog'?dialog:null;
  c.openEditor=what=>{c.editing=what;};
  let release; h.callService=()=>new Promise(r=>release=r);
  const ed=c.editing={type:'calevent',draft:{cal:'calendar.family',summary:'Dentist',all:false,d0:'2027-01-10',t0:'10:00',d1:'2027-01-10',t1:'11:00',location:'',description:''}};
  const p=c.calEditorAction('ed-cal-save');
  assert.equal(dialog.closed,1,'closes immediately');
  assert.equal(c.calPending.length,1);
  assert.equal(c.calPending[0].pending,true);
  release(); await p;
  h.callService=async()=>{throw new Error('no');};
  const ed2=c.editing={type:'calevent',draft:{...ed.draft,summary:'Nope'}};
  await c.calEditorAction('ed-cal-save');
  assert.equal(c.calPending.some(x=>x.summary==='Nope'),false,'reverted');
  assert.equal(c.editing,ed2,'draft reopened');
  assert.ok(ed2.error); assert.ok(said.length);
  // switching HA user clears pending calendar events from the old session
  h.user = {id:'u2',name:'Sam',is_admin:true};
  assert.equal(c.calPendingList().length,0);
  clearTimeout(c.calLater);
});
