import test from 'node:test';
import assert from 'node:assert/strict';
import {cardWith} from './harness.mjs';
import {makeHass} from './fixtures.mjs';

const plain = v => JSON.parse(JSON.stringify(v));
const ago = min => new Date(Date.now() - min * 6e4).toISOString();
const WD = ['off','idle','running','rinsing','spinning','finished'];
const setup = ({admin = true} = {}) => {
  const hass = makeHass({
    areas:[{id:'bad', name:'Bad'}],
    devices:[{id:'wm', area:'bad', name:'Waschmaschine'}],
    entities:[
      {id:'sensor.waschmaschine_state', device:'wm', name:'Waschmaschine Status', state:'finished', attrs:{device_class:'enum', options:WD}},
      {id:'update.home_assistant_core_update', name:'Home Assistant Core', state:'on', attrs:{installed_version:'2026.12.0', latest_version:'2026.12.1'}},
      {id:'update.zigbee2mqtt', name:'Zigbee2MQTT', state:'on', attrs:{installed_version:'2.6.0', latest_version:'2.7.0'}},
      {id:'update.mosquitto', name:'Mosquitto', state:'off', attrs:{installed_version:'6.5', latest_version:'6.5'}},
    ],
  });
  hass.user = {...(hass.user || {}), is_admin:admin};
  hass.states['sensor.waschmaschine_state'].last_changed = ago(30);
  return hass;
};
const card = (config = {}, opts) => {
  const c = cardWith(setup(opts), {rooms:[{id:'bad', name:'Bad', devices:[{type:'washer', name:'Waschmaschine', status:'sensor.waschmaschine_state'}]}], ...config});
  c.queue = () => {};
  return c;
};
const list = c => c.noticeList(c.getModel().rows);
const kinds = c => plain(list(c).map(n=>n.kind));
const setState = (c, id, state, min = 0) => { c._hass.states[id] = {...c._hass.states[id], state, last_changed:ago(min)}; c.invalidate(); };

test('aktualizacje: domyślnie wyłączone, po włączeniu jeden komunikat z nazwami i przejściem do HA', () => {
  let c = card();
  assert.ok(!kinds(c).includes('updates'));
  c = card({notices:{updates:true}});
  const u = list(c).find(n=>n.kind === 'updates');
  assert.match(u.title, /2/);
  assert.match(u.text, /Home Assistant Core/);
  assert.match(u.text, /Zigbee2MQTT/);
  assert.doesNotMatch(u.text, /Mosquitto/);
  assert.match(c.noticesHTML([u]), /data-act="notice-ha" data-val="\/config\/updates"/);
  // Ustawienia włączają tak samo
  c = card();
  c.setPrefs(q=>{ q.ui.notice_updates = true; });
  assert.ok(kinds(c).includes('updates'));
});

test('aktualizacje: nie dla zwykłych użytkowników (np. tablet z kontem technicznym)', () => {
  const c = card({notices:{updates:true}}, {admin:false});
  assert.ok(!kinds(c).includes('updates'));
});

test('aktualizacje: × ukrywa do nowej wersji', () => {
  const c = card({notices:{updates:true}});
  c.dismissNotice(list(c).find(n=>n.kind === 'updates').key);
  assert.ok(!kinds(c).includes('updates'));
  c._hass.states['update.zigbee2mqtt'] = {...c._hass.states['update.zigbee2mqtt'], attributes:{installed_version:'2.6.0', latest_version:'2.7.1'}};
  c.invalidate();
  assert.ok(kinds(c).includes('updates'));
});

test('koniec programu: zostaje, gdy czujnik po kilku minutach wraca do „off”, znika przy nowym programie', () => {
  const c = card();
  assert.ok(kinds(c).includes('done'));
  setState(c, 'sensor.waschmaschine_state', 'off', 25);
  const d = list(c).find(n=>n.kind === 'done');
  assert.ok(d);
  assert.match(d.title, /Pranie/);
  setState(c, 'sensor.waschmaschine_state', 'running', 1);
  assert.ok(!kinds(c).includes('done'));
  setState(c, 'sensor.waschmaschine_state', 'idle', 0);
  assert.ok(!kinds(c).includes('done'));
});

test('koniec programu: po 12 godz. znika, z opcją „do zamknięcia” zostaje do ×', () => {
  let c = card();
  setState(c, 'sensor.waschmaschine_state', 'finished', 13 * 60);
  assert.ok(!kinds(c).includes('done'));
  c = card({notices:{done_keep:true}});
  setState(c, 'sensor.waschmaschine_state', 'finished', 13 * 60);
  assert.ok(kinds(c).includes('done'));
  setState(c, 'sensor.waschmaschine_state', 'off', 12 * 60);
  const d = list(c).find(n=>n.kind === 'done');
  assert.ok(d);
  c.dismissNotice(d.key);
  assert.ok(!kinds(c).includes('done'));
  // Ustawienia: przełącznik źródła
  c = card();
  c.setPrefs(q=>{ q.ui.notice_done_keep = true; });
  assert.equal(c.noticeOn('done_keep'), true);
});
