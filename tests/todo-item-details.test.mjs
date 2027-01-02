// Item details with a due picker: pen button per item and on the add row, due
// chips (none/today/tomorrow) + date/time inputs, optional calendar reminder,
// Save dismisses at once with an optimistic local render (revert + toast on failure)
import test from 'node:test';
import assert from 'node:assert/strict';
import {cardWith} from './harness.mjs';
import {makeHass} from './fixtures.mjs';

const id = 'todo.chores';
function setup() {
  const h = makeHass({language:'en', entities:[
    {id:'calendar.family', name:'Family', state:'off', attrs:{supported_features:1}},
    {id, name:'Chores', state:'1', attrs:{supported_features:1|2|4|16|32|64}},
  ]});
  h.states['calendar.family'].attributes.supported_features = 1;
  h.states[id].attributes.supported_features = 1|2|4|16|32|64;
  h.user = {id:'u1', name:'Alex', is_admin:true};
  const c = cardWith(h), sent = [], toasts = [];
  c.queue = () => {}; c.renderEditor = () => {}; c.toast = t => toasts.push(t);
  c.openEditor = w => { c.editing = w; }; c.loadTodo = async () => {};
  c.todoList = id; c.todoMode = 'tasks'; c.todoModeLists = () => [id]; c.readOnly = () => false;
  c.todoStore().set(id, {items:[{uid:'a', summary:'Vacuum', done:false}], server:[{uid:'a', summary:'Vacuum', done:false}], ops:[], state:'1', at:Date.now()});
  h.callService = async (...a) => sent.push(a);
  return {c, h, sent, toasts};
}
const fields = (c, vals) => { c.$ = () => ({querySelector:s => ({value:vals[s.match(/name=(\w+)/)[1]] ?? ''})}); };
const tomorrowOf = c => { const t = c.dayKey(Date.now()), [y,m,d] = t.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0,10); };

test('edit button is a visible pen glyph; add row has a details button', () => {
  const {c} = setup();
  const html = c.todoDialog();
  assert.match(html, /class="todo-edit" data-act="todo-edit"[^>]*><svg/, 'pen svg, not a bare chevron');
  assert.match(html, /data-act="todo-new-details"[^>]*><svg/, 'add-row details button');
});

test('details dialog: due chips, date/time inputs, reminder toggle (no checkbox)', () => {
  const {c} = setup();
  c.openTodoItem('a');
  const html = c.todoItemDialog();
  assert.match(html, /Item details/);
  assert.match(html, /data-act="todo-item-due" data-val=""[^>]*>No due date</);
  assert.match(html, />Today</); assert.match(html, />Tomorrow</);
  assert.match(html, /class="ed-input todo-due-input" name="date" type="date"/);
  assert.match(html, /name="time" type="time"/);
  assert.match(html, /data-act="todo-item-reminder"/);
  assert.doesNotMatch(html, /type="checkbox"/);
  assert.match(html, /data-act="todo-item-save">Save</);
});

test('due time opens in the HA time zone, not UTC', () => {
  const {c, h} = setup();
  h.config = {...h.config, time_zone:'America/Los_Angeles'};
  const due = `${tomorrowOf(c)}T23:59:00Z`;
  c.todoStore().get(id).items = [{uid:'a', summary:'Vacuum', done:false, due}];
  c.openTodoItem('a');
  const want = new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'America/Los_Angeles'}).format(Date.parse(due));
  assert.equal(c.editing.time, want);
  assert.notEqual(c.editing.time, '23:59');
});

test('Save dismisses immediately, due renders locally pending, no success toast', async () => {
  const {c, h, sent, toasts} = setup();
  let release; h.callService = (...a) => { sent.push(a); return new Promise(r => release = r); };
  c.openTodoItem('a');
  const tomorrow = tomorrowOf(c);
  fields(c, {summary:'Vacuum', description:'', date:tomorrow, time:''});
  const p = c.saveTodoItem();
  assert.equal(c.editing.type, 'todo', 'dismissed before sync resolves');
  const item = c.todoStore().get(id).items[0];
  assert.equal(item.due, tomorrow, 'due kept locally');
  assert.equal(item.pending, true);
  release(); await p;
  assert.equal(sent[0][0], 'todo'); assert.equal(sent[0][1], 'update_item');
  assert.equal(sent[0][2].due_date, tomorrow);
  assert.deepEqual(toasts, [], 'toast only on failure');
});

test('a stale read without the due date does not revert the pending edit', async () => {
  const {c, h} = setup();
  const tomorrow = tomorrowOf(c);
  h.callWS = async () => ({items:[{uid:'a', summary:'Vacuum', status:'needs_action'}]});
  delete c.loadTodo; // use the real one
  c.openTodoItem('a');
  fields(c, {summary:'Vacuum', description:'', date:tomorrow, time:''});
  await c.saveTodoItem();
  await c.loadTodo(id);
  assert.equal(c.todoStore().get(id).items[0].due, tomorrow);
});

test('Save failure reverts the local edit and toasts', async () => {
  const {c, h, toasts} = setup();
  h.callService = async () => { throw new Error('no'); };
  c.openTodoItem('a');
  fields(c, {summary:'Vacuum', description:'', date:tomorrowOf(c), time:''});
  await c.saveTodoItem();
  assert.equal(c.editing.type, 'todo', 'still dismissed');
  assert.equal(c.todoStore().get(id).items[0].due, undefined, 'reverted');
  assert.ok(toasts.length, 'failure toast');
});

test('add-row details: typed text carries over, Add creates with due + reminder optimistically', async () => {
  const {c, sent} = setup();
  c.openTodoNew('Water plants');
  assert.equal(c.editing.isNew, true);
  assert.equal(c.editing.summary, 'Water plants');
  assert.match(c.todoItemDialog(), /data-act="todo-item-save">Add</);
  const tomorrow = tomorrowOf(c);
  fields(c, {summary:'Water plants', description:'balcony too', date:tomorrow, time:'09:30'});
  c.editing.reminder = true; c.editing.cal = 'calendar.family';
  const p = c.saveTodoItem();
  assert.equal(c.editing.type, 'todo', 'dismissed immediately');
  const pending = c.todoStore().get(id).items.find(x => x.summary === 'Water plants');
  assert.ok(pending?.pending, 'new item renders locally pending');
  assert.equal(pending.due, `${tomorrow}T09:30:00`);
  await p;
  assert.equal(sent[0][0], 'todo'); assert.equal(sent[0][1], 'add_item');
  assert.equal(sent[0][2].due_datetime, `${tomorrow} 09:30:00`);
  assert.equal(sent[0][2].description, 'balcony too');
  assert.equal(sent[1][0], 'calendar'); assert.equal(sent[1][1], 'create_event');
  assert.equal(sent[1][2].start_date_time, `${tomorrow} 09:30:00`);
});

test('clearing the due date sends due_date null', async () => {
  const {c, sent} = setup();
  c.todoStore().get(id).items = [{uid:'a', summary:'Vacuum', done:false, due:tomorrowOf(c)}];
  c.todoStore().get(id).server = [{uid:'a', summary:'Vacuum', done:false, due:tomorrowOf(c)}];
  c.openTodoItem('a');
  fields(c, {summary:'Vacuum', description:'', date:'', time:''});
  await c.saveTodoItem();
  assert.equal(sent[0][2].due_date, null);
});
