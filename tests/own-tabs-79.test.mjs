// #79: own tabs. In Settings → Tabs in the menu the user can add up to 5 empty tabs with their own name and icon
// and fill them with the existing Customise mode (tiles from any entity). None by default: nothing changes for anyone else.
import test from 'node:test';
import assert from 'node:assert/strict';
import {cardWith, loadCard} from './harness.mjs';
import {makeHass} from './fixtures.mjs';

const plain = v => JSON.parse(JSON.stringify(v));
const hass = () => makeHass({entities:[
  {id:'light.garden', name:'Garden light', state:'on', attrs:{brightness:128, supported_color_modes:['brightness']}},
  {id:'switch.pump', name:'Pond pump', state:'off'},
  {id:'cover.shed', name:'Shed door', state:'closed', attrs:{current_position:0, supported_features:15}},
  {id:'sensor.soil', name:'Soil moisture', state:'41', attrs:{unit_of_measurement:'%'}},
  {id:'script.water_now', name:'Water now', state:'off'},
  {id:'scene.evening', name:'Evening', state:'2026-12-01T10:00:00Z'},
  {id:'climate.greenhouse', name:'Greenhouse', state:'heat', attrs:{current_temperature:18, temperature:20, hvac_modes:['off','heat']}},
  {id:'valve.zone1', name:'Zone 1', state:'closed'},
]});
function card() {
  const c = cardWith(hass(), {});
  c.queue = () => {}; c.render = () => {}; c.toast = () => {};
  return c;
}
function body(c, key) {
  const html = {};
  c.setHTML = (sel, v) => { html[sel] = v; };
  c.$ = () => null;
  c.renderOwnTab(key);
  return html[`#${key}-body`];
}
const addTab = (c, key, tab, tiles = []) => c.setPrefs(q => {
  q.ui.own_tabs = {...(q.ui.own_tabs || {}), [key]:tab};
  if (tiles.length) q.ui.tab_tiles = {...(q.ui.tab_tiles || {}), [key]:{add:tiles}};
});

test('default: no own tab, tab order and Settings list stay as before', () => {
  const c = card();
  assert.equal(c.tabOrder().length, 13);
  assert.ok(!c.tabOrder().some(k => k.startsWith('own')));
  for (const k of ['own1', 'own2', 'own3', 'own4', 'own5']) assert.equal(c.tabVisible(k), false);
  assert.deepEqual(plain(c.ownTabs()), {});
});

test('prefs are cleaned: unknown slot dropped, unknown icon becomes spark, too long name dropped', () => {
  const c = card();
  c.setPrefs(q => { q.ui.own_tabs = {own1:{name:'Garden', icon:'tree'}, own2:{name:'x'.repeat(30), icon:'nope'}, own9:{name:'Bad'}, own3:'text'}; });
  assert.deepEqual(plain(c.ownTabs()), {own1:{name:'Garden', icon:'tree'}, own2:{icon:'spark'}});
  assert.equal(c.tabLabel('own1'), 'Garden');
  assert.equal(c.tabLabel('own2'), 'Własna zakładka');
});

test('creating a tab in the dialog: saved in the HA account, shown in the menu and in the tab order, opens in Customise mode', () => {
  const c = card(), went = [];
  c.navigate = p => went.push(p);
  const dlg = {open:false, showModal() { this.open = true; }, close() { this.open = false; }};
  const input = {value:'  Garden  '};
  c.setHTML = () => {};
  c.$ = sel => sel === '.aura-dialog' ? dlg : sel === '.own-tab-name' ? input : null;
  c.click({target:{closest:() => ({dataset:{act:'own-tab-new'}, setAttribute() {}})}});
  assert.equal(c.editing.type, 'owntab');
  assert.equal(c.editing.key, 'own1');
  c.editorAction('ed-owntab-icon', 'tree');
  c.editorAction('ed-owntab-save');
  assert.deepEqual(plain(c.ownTabs()), {own1:{name:'Garden', icon:'tree'}});
  assert.equal(c.tabVisible('own1'), true);
  assert.equal(c.tabOrder().at(-1), 'own1');
  assert.equal(c.tabEdit, 'own1');
  assert.deepEqual(went, ['own1']);
  assert.equal(dlg.open, false);
});

test('a slot hidden on this screen before deleting is visible again when a new tab takes it', () => {
  const {AuraDomu, storage} = loadCard(), c = new AuraDomu();
  c.config = {}; c._hass = hass(); c.applyLang();
  c.queue = () => {}; c.render = () => {}; c.toast = () => {}; c.navigate = () => {}; c.setHTML = () => {};
  const dlg = {close() {}};
  c.$ = sel => sel === '.aura-dialog' ? dlg : sel === '.own-tab-name' ? {value:'Kids'} : null;
  storage.set('aura-domu:tabs', JSON.stringify({own1:true, media:true}));
  c.editing = {type:'owntab', key:'own1', icon:'spark'};
  c.editorAction('ed-owntab-save');
  assert.equal(c.tabVisible('own1'), true);
  assert.deepEqual(JSON.parse(storage.get('aura-domu:tabs')), {media:true});
});

test('tiles are grouped by type and use the tiles Aura already has', () => {
  const c = card();
  addTab(c, 'own1', {name:'Garden', icon:'tree'}, ['sensor.soil', 'light.garden', 'switch.pump', 'cover.shed', 'script.water_now', 'scene.evening', 'climate.greenhouse', 'valve.zone1', 'sensor.missing']);
  const b = body(c, 'own1');
  const heads = [...b.matchAll(/<h2>.*?<\/svg>([^<]+)<\/h2>/g)].map(m => m[1]);
  assert.deepEqual(heads, ['Światła', 'Przełączniki', 'Rolety i bramy', 'Ogrzewanie', 'Sceny i skrypty', 'Czujniki', 'Inne']);
  assert.match(b, /class="dim"[^>]*data-id="light\.garden"/, 'light with dimmer');
  assert.match(b, /data-act="toggle" data-id="switch\.pump"/, 'switch toggles');
  assert.match(b, /data-act="cover" data-cmd="open"[^>]*data-id="cover\.shed"|data-act="cover"[^>]*data-id="cover\.shed"/, 'cover buttons');
  assert.match(b, /data-act="scene" data-id="script\.water_now"/, 'script runs with one tap');
  assert.match(b, /data-act="scene" data-id="scene\.evening"/, 'scene runs with one tap');
  assert.match(b, /data-entity="climate\.greenhouse"|climate\.greenhouse/, 'thermostat card');
  assert.match(b, /Zone 1/, 'valve shown with its state');
  assert.match(b, /Brak encji w HA/, 'missing entity shows a hint');
});

test('empty tab: hint and Add tile button, no reset button in Customise mode', () => {
  const c = card();
  addTab(c, 'own2', {icon:'spark'});
  const empty = body(c, 'own2');
  assert.match(empty, /Ta zakładka jest jeszcze pusta/);
  assert.match(empty, /data-act="tab-add" data-val="own2"/);
  addTab(c, 'own2', {icon:'spark'}, ['switch.pump']);
  c.tabEdit = 'own2';
  const edit = body(c, 'own2');
  assert.match(edit, /tile-edit-bar/);
  assert.match(edit, /data-act="tab-tile-hide" data-tab="own2" data-val="ent:switch\.pump"/);
  assert.doesNotMatch(edit, /data-act="tab-reset"/);
});

test('order inside a group follows the arrows, other groups keep their place', () => {
  const c = card();
  addTab(c, 'own1', {icon:'spark'}, ['switch.pump', 'script.water_now']);
  c.editTabTile('own1', 'add', 'scene.evening');
  let b = body(c, 'own1');
  assert.ok(b.indexOf('script.water_now') < b.indexOf('scene.evening'));
  c.editTabTile('own1', 'down', 'ent:script.water_now', ['ent:script.water_now', 'ent:scene.evening']);
  b = body(c, 'own1');
  assert.ok(b.indexOf('scene.evening') < b.indexOf('script.water_now'));
  assert.ok(b.indexOf('switch.pump') < b.indexOf('scene.evening'));
});

test('deleting needs a second tap and removes name, icon and tiles', () => {
  const c = card(), went = [];
  c.navigate = p => went.push(p); c.setHTML = () => {};
  const dlg = {close() {}};
  c.$ = sel => sel === '.aura-dialog' ? dlg : null;
  addTab(c, 'own1', {name:'Garden', icon:'tree'}, ['switch.pump']);
  addTab(c, 'own2', {name:'Kids', icon:'person'});
  c.ui.page = 'own1';
  c.editing = {type:'owntab', key:'own1', icon:'tree', name:'Garden'};
  c.editorAction('ed-owntab-del');
  assert.ok(c.ownTabs().own1, 'first tap only arms');
  c.editorAction('ed-owntab-del');
  assert.deepEqual(plain(c.ownTabs()), {own2:{name:'Kids', icon:'person'}});
  assert.equal(c.uiPrefs().tab_tiles?.own1, undefined);
  assert.deepEqual(went, ['settings']);
});

test('Settings: own tabs are listed with their icon, edit button, and the Add tab button stops at 5', () => {
  const c = card();
  const html = () => { const out = {}; c.setHTML = (s, v) => { out[s] = v; }; c.$ = () => null; c.renderSettings([], c.getModel().rows); return Object.values(out).join(''); };
  let s = html();
  assert.match(s, /data-act="own-tab-new"[^>]*>/);
  assert.doesNotMatch(s, /data-act="own-tab-new"[^>]*disabled/);
  assert.doesNotMatch(s, /data-act="own-tab-edit"/);
  addTab(c, 'own1', {name:'Garden', icon:'tree'});
  s = html();
  assert.match(s, /<b>Garden<\/b>/);
  assert.match(s, /data-act="own-tab-edit" data-val="own1"/);
  for (const k of ['own2', 'own3', 'own4', 'own5']) addTab(c, k, {icon:'spark'});
  assert.match(html(), /data-act="own-tab-new"[^>]*disabled/);
});
