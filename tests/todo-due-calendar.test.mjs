// Open to-do items with a due date show in the Calendar (list, month, Home card),
// pending or overdue, when enabled in Settings → Home → Calendars, deduped against
// a calendar reminder for the same item.
import test from 'node:test';
import assert from 'node:assert/strict';
import {cardWith} from './harness.mjs';
import {makeHass} from './fixtures.mjs';

function setup({enabled = true} = {}) {
  const h = makeHass({language:'en', entities:[
    {id:'calendar.family', name:'Family', state:'off', attrs:{supported_features:1}},
    {id:'todo.chores', name:'Chores', state:'3', attrs:{supported_features:85}},
    {id:'todo.garden', name:'Garden', state:'1', attrs:{supported_features:85}},
    {id:'todo.hidden_list', name:'Hidden list', state:'1', hidden:true, attrs:{supported_features:85}},
  ]});
  h.config = {...h.config, time_zone:'UTC'};
  const c = cardWith(h); c.queue = () => {};
  if (enabled) c.gotPrefs('user', {ui:{todo_in_calendar:true}});
  const today = c.dayKey(Date.now()), yday = c.calStep(today,-1), tomorrow = c.calStep(today,1);
  c.todoStore().set('todo.chores', {items:[
    {uid:'a', summary:'Vacuum', done:false, due:`${today}T23:59:00Z`},
    {uid:'b', summary:'Old chore', done:false, due:yday},
    {uid:'c', summary:'Done chore', done:true, due:today},
    {uid:'d', summary:'No date', done:false},
  ], state:'3'});
  c.todoStore().set('todo.garden', {items:[
    {uid:'e', summary:'Water plants', done:false, due:tomorrow},
  ], state:'1'});
  c.todoStore().set('todo.hidden_list', {items:[
    {uid:'f', summary:'Secret task', done:false, due:today},
  ], state:'1'});
  return {c, today, yday, tomorrow};
}

test('off by default so existing calendars stay unchanged; turning the toggle on persists', () => {
  const {c} = setup({enabled:false});
  assert.equal(c.todoDueEvents().length, 0);
  c.click({target:{closest:sel=>sel === 'button' ? {dataset:{act:'ui-flag', key:'todo_in_calendar', val:'true'}} : null}});
  assert.equal(c.uiPrefs().todo_in_calendar, true);
  assert.ok(c.todoDueEvents().length > 0);
});

test('due items merge into the calendar list, overdue kept, done/hidden/no-date left out', () => {
  const {c, today} = setup();
  const reminder = {summary:'Vacuum', cal:{entity:'calendar.family', name:'Family'}, ci:0,
    start:{dateTime:new Date(`${today}T23:59:00Z`).toISOString()},
    end:{dateTime:new Date(`${today}T23:59:00Z`).toISOString()}};
  const due = c.todoDueEvents([reminder]);
  assert.ok(!due.some(e => e.summary === 'Vacuum'), 'reminder event dedupes the due item');
  assert.equal(due.map(e => e.summary).sort().join(','), 'Old chore,Water plants');
  const old = due.find(e => e.summary === 'Old chore');
  assert.equal(old.overdue, true);
  assert.equal(old.cal.name, 'Chores', 'the list is named as the source');

  c.calEvents = [reminder];
  c.calFor = `${c.calIds().map(x => x.entity).join(',')}|${c.calDays()}`;
  const list = c.calEventsSorted(false);
  assert.equal(list.filter(e => e.summary === 'Vacuum').length, 1, 'shown once in the list');
  assert.ok(list.some(e => e.summary === 'Old chore'), 'overdue item stays pending in the list');
  assert.equal(list[0].summary, 'Old chore', 'overdue comes first today');
  assert.ok(!list.some(e => ['Done chore','No date','Secret task'].includes(e.summary)));

  const row = c.calRow(list.find(e => e.summary === 'Old chore'), false);
  assert.match(row, /cal-due-chip late/);
  assert.match(row, /Overdue/);
  assert.match(row, /Chores/);
  const pending = c.calRow(list.find(e => e.summary === 'Water plants'), false);
  assert.match(pending, /Pending due/);
});

test('an overdue timed item stays on the Home Calendar card', () => {
  const {c} = setup();
  const past = new Date(Date.now() - 2 * 3600e3).toISOString();
  c.todoStore().get('todo.chores').items.push({uid:'g', summary:'Late call', done:false, due:past});
  c.calEvents = [];
  c.calFor = `${c.calIds().map(x => x.entity).join(',')}|${c.calDays()}`;
  const home = c.calendarHomeEvents();
  assert.ok(home.some(e => e.summary === 'Late call'), 'past due time is not filtered out');
  const html = c.calendarHomeCard(home, 1);
  assert.match(html, /Old chore|Late call/);
  assert.match(html, /Overdue/);
});

test('month grid marks the due day and lists overdue items under today', () => {
  const {c, today} = setup();
  const ym = today.slice(0,7);
  c.calMonths = new Map([[c.calMonthCacheKey(ym), {events:[], failed:0, at:Date.now()}]]);
  c.calMonth = ym; c.calSel = today;
  const data = c.calMonthDays(ym);
  assert.ok([...data.by.values()].flat().some(e => e.summary === 'Water plants'), 'due day in the grid');
  const html = c.calMonthHTML();
  assert.match(html, /Old chore/, 'overdue listed under today');
  assert.match(html, /Vacuum/);
  assert.match(html, /Overdue|Pending due/);
});

test('a same-name event at a different time does not dedupe the due item', () => {
  const {c, today} = setup();
  const other = {summary:'Vacuum', start:{dateTime:new Date(`${today}T08:00:00Z`).toISOString()},
    end:{dateTime:new Date(`${today}T09:00:00Z`).toISOString()}};
  assert.ok(c.todoDueEvents([other]).some(e => e.summary === 'Vacuum'));
});
