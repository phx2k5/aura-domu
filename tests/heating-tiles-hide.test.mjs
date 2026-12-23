// Heating tab: the heating mode, boiler runtime and heating plan tiles can be turned off one by one
// with Customise on the page itself. Older choices from Settings and YAML heating_page.hide_tiles still count.
import test from 'node:test';
import assert from 'node:assert/strict';
import {cardWith} from './harness.mjs';
import {makeHass} from './fixtures.mjs';

const trv = (id, attrs = {}) => ({id, name:id, state:'heat', attrs:{current_temperature:20, temperature:21, hvac_action:'idle', hvac_modes:['off','heat'], ...attrs}});
const card = (heating = {}) => cardWith(makeHass({entities:[trv('climate.main', {hvac_action:'heating'}), trv('climate.a')]}),
  {heating_page:{source:'climate.main', rooms:[{name:'Living', climate:'climate.a'}], ...heating}});
function body(c) {
  const html = {};
  c.setHTML = (sel, v) => { html[sel] = v; }; c.$ = () => ({textContent:'', hidden:false, querySelector:() => null, style:{setProperty(){}}, dataset:{}}); c.queue = () => {};
  c.renderHeating();
  return html['#heating-body'];
}
function settings(c) {
  const html = {};
  c.setHTML = (sel, v) => { html[sel] = v; }; c.queue = () => {};
  return c.heatTilesTile();
}
const tap = (c, key) => c.editTabTile('heating', c.heatHidden().has(key) ? 'show' : 'hide', 'heat:' + key);
const saved = c => c.prefs().ui.tab_tiles?.heating;

test('default: all three tiles shown, foot keeps the original classes', () => {
  const c = card(), b = body(c);
  assert.match(b, /Tryb ogrzewania/);
  assert.match(b, /Praca kotła dziś/);
  assert.match(b, /Plan ogrzewania/);
  assert.match(b, /class="heat-foot no-gas"/);
  assert.doesNotMatch(b, /heat-foot custom/);
});

test('boiler house: each tile can be hidden and shown again, Settings leads to Customise', () => {
  const c = card();
  const s = settings(c);
  assert.match(s, /Kafelki w zakładce Ogrzewanie/);
  assert.match(s, /data-act="page-customise" data-tab="heating"/);
  assert.doesNotMatch(s, /data-act="heat-tile"/);
  tap(c, 'runtime');
  let b = body(c);
  assert.deepEqual([...c.heatHidden()], ['runtime']);
  assert.doesNotMatch(b, /Praca kotła dziś/);
  assert.match(b, /Tryb ogrzewania/);
  assert.match(b, /class="heat-foot custom" style="--foot:1.6fr"/);
  tap(c, 'modes'); tap(c, 'plan');
  b = body(c);
  assert.doesNotMatch(b, /Tryb ogrzewania<\/span>|Praca kotła dziś|Plan ogrzewania|heat-foot/);
  tap(c, 'modes'); tap(c, 'plan'); tap(c, 'runtime');
  assert.equal(c.heatHidden().size, 0);
  assert.equal(saved(c), undefined);
  assert.match(body(c), /class="heat-foot no-gas"/);
});

test('flat without boiler: no runtime switch, modes and plan can be hidden', () => {
  const c = card({system:'rooms'});
  tap(c, 'plan');
  let b = body(c);
  assert.doesNotMatch(b, /Plan ogrzewania/);
  assert.match(b, /class="heat-foot custom" style="--foot:1.6fr"/);
  tap(c, 'modes');
  b = body(c);
  assert.doesNotMatch(b, /heat-foot/);
  assert.match(b, /Przegląd/);
});

test('YAML hide_tiles works, Customise can show a YAML-hidden tile again', () => {
  const c = card({hide_tiles:['plan', 'runtime', 'nonsense']});
  assert.deepEqual([...c.heatHidden()].sort(), ['plan', 'runtime']);
  let b = body(c);
  assert.doesNotMatch(b, /Plan ogrzewania|Praca kotła dziś/);
  tap(c, 'plan');
  assert.deepEqual([...c.heatHidden()], ['runtime']);
  tap(c, 'runtime');
  assert.deepEqual([...saved(c).show].sort(), ['heat:plan', 'heat:runtime']);
  b = body(c);
  assert.match(b, /Plan ogrzewania/);
  assert.match(b, /Praca kotła dziś/);
});

test('no heating configured: no settings tile', () => {
  const c = cardWith(makeHass({entities:[]}), {});
  assert.equal(c.heatTilesTile(), '');
});

test('bad saved values are dropped', () => {
  const c = card();
  c.setPrefs(p => { p.ui.heat_hide = ['plan', 'x']; });
  assert.equal(c.prefs().ui.heat_hide, undefined);
});

test('YAML hide_tiles is not blocked by an older Settings choice; both add up', () => {
  // tester: hide_tiles: [modes] in YAML did nothing while an (empty) list from Settings was saved in the account
  const c = card({hide_tiles:['modes']});
  c.setPrefs(p => { p.ui.heat_hide = []; });
  assert.deepEqual([...c.heatHidden()], ['modes']);
  assert.doesNotMatch(body(c), /Tryb ogrzewania/);
  tap(c, 'plan');
  assert.deepEqual([...c.heatHidden()].sort(), ['modes', 'plan']);
  tap(c, 'modes');
  assert.deepEqual([...c.heatHidden()], ['plan']);
  tap(c, 'modes');
  assert.deepEqual([...c.heatHidden()].sort(), ['modes', 'plan']);
});

test('a tile hidden earlier in Settings is offered in Customise and the old value stays untouched', () => {
  const c = card();
  c.setPrefs(p => { p.ui.heat_hide = ['plan']; });
  assert.doesNotMatch(body(c), /Plan ogrzewania/);
  c.tabEdit = 'heating';
  assert.match(body(c), /data-act="tab-tile-show" data-tab="heating" data-val="heat:plan"/);
  tap(c, 'plan');
  c.tabEdit = null;
  assert.match(body(c), /Plan ogrzewania/);
  assert.deepEqual([...c.prefs().ui.heat_hide], ['plan']);
  c.editTabTile('heating', 'reset');
  assert.doesNotMatch(body(c), /Plan ogrzewania/);
});
