// Szybka konfiguracja: karta na Domu pyta o rodzaj domu i klimatyzację tylko wtedy, gdy ma co zapytać i nic nie jest jeszcze ustawione
import test from 'node:test';
import assert from 'node:assert/strict';
import {cardWith} from './harness.mjs';
import {makeHass} from './fixtures.mjs';

const plain = v => JSON.parse(JSON.stringify(v));
const areas = [{id:'wohn', name:'Wohnzimmer'}, {id:'schlaf', name:'Schlafzimmer'}];
const trv = (id, device) => ({id, name:id, state:'heat', device, platform:'mqtt', attrs:{hvac_modes:['off','heat'], hvac_action:'idle', current_temperature:20, temperature:21}});
const devices = [{id:'d1', area:'wohn', name:'Heizung Wohnzimmer'}, {id:'d2', area:'schlaf', name:'Heizung Schlafzimmer'}];
const ac = {id:'climate.split', name:'Split', state:'cool', attrs:{hvac_modes:['off','cool','heat','dry','fan_only'], current_temperature:26}, area:'wohn', platform:'daikin'};

function setup({language = 'pl', extra = [], config = {}} = {}) {
  const hass = makeHass({language, areas, devices, entities:[trv('climate.wohn', 'd1'), trv('climate.schlaf', 'd2'), ...extra]});
  const c = cardWith(hass, config);
  c.queue = () => {}; c.toast = () => {};
  c.ensureStore();
  c.store.status = 'synced';
  return c;
}

test('mieszkanie bez kotła i klimatyzacji: karta pyta, rozpoznanie zgadza się z danymi', () => {
  const c = setup();
  assert.deepEqual(plain(c.setupFacts()), {heat:'apartment', ac:false});
  assert.equal(c.setupNeeded(), true);
  const html = c.setupHTML();
  assert.match(html, /mieszkanie bez kotła/);
  assert.match(html, /brak klimatyzacji/);
  assert.match(html, /data-act="setup-ok"/);
});

test('po niemiecku i z klimatyzacją', () => {
  const c = setup({language:'de', extra:[ac]});
  assert.equal(c.setupFacts().ac, true);
  const html = c.setupHTML();
  assert.match(html, /Wohnung ohne Heizkessel/);
  assert.match(html, /Klimaanlage vorhanden/);
  assert.match(html, /Ja, stimmt/);
  assert.match(html, /Später/);
});

test('„Tak, zgadza się” zapisuje tylko znacznik, nic nie przypina', () => {
  const c = setup();
  c.setupApply(null);
  assert.equal(c.uiPrefs().setup_done, true);
  assert.equal(c.setupNeeded(), false);
  assert.equal(c.homeType(), 'auto');
});

test('poprawka: dom z kotłem przypina rodzaj domu, brak klimatyzacji chowa zakładkę Klima', () => {
  const c = setup({extra:[ac]});
  c.setupDraft = {...c.setupFacts()};
  c.setupDraft.heat = 'house'; c.setupDraft.ac = false;
  c.setupApply(c.setupDraft);
  assert.equal(c.homeType(), 'house');
  assert.equal(c.uiPrefs().setup_done, true);
  assert.equal(c.hiddenTabs().includes('climate'), true);
});

test('odpowiedź zgodna z rozpoznaniem niczego nie przypina', () => {
  const c = setup({extra:[ac]});
  c.setupApply({...c.setupFacts()});
  assert.equal(c.homeType(), 'auto');
  assert.equal(c.hiddenTabs().includes('climate'), false);
});

test('nie pyta: ustawienia już są, „Później”, setup: false, brak synchronizacji, nie ma o co pytać', () => {
  let c = setup();
  c.setPrefs(q=>{ q.rooms.wohn = {temperature:'sensor.x'}; });
  assert.equal(c.setupNeeded(), false);
  c = setup(); c.setupSkip = true;
  assert.equal(c.setupNeeded(), false);
  c = setup({config:{setup:false}});
  assert.equal(c.setupNeeded(), false);
  c = setup(); c.store.status = 'local';
  assert.equal(c.setupNeeded(), false);
  const none = cardWith(makeHass({areas, devices, entities:[]}), {});
  none.ensureStore(); none.store.status = 'synced';
  assert.equal(none.setupNeeded(), false);
});

test('Ustawienia → „Uruchom ponownie” pokazuje kartę mimo istniejących ustawień', () => {
  const c = setup();
  c.setPrefs(q=>{ q.rooms.wohn = {temperature:'sensor.x'}; q.ui.setup_done = true; });
  assert.equal(c.setupNeeded(), false);
  assert.match(c.setupTile(), /data-act="setup-again"/);
  c.setPrefs(q=>{ q.ui.setup_done = false; });
  assert.equal(c.setupNeeded(), true);
});

test('opcjonalny krok: własne komunikaty tylko gdy jest z czego wybierać, w obu widokach karty', () => {
  const w = {id:'binary_sensor.post', name:'Post im Briefkasten', state:'off', attrs:{}, area:'wohn', platform:'mqtt'};
  const c = setup({language:'de', extra:[w]});
  assert.match(c.setupHTML(), /data-pick="ui" data-id="notice_entities"/);
  assert.match(c.setupHTML(), /Eigene Hinweise/);
  c.setupDraft = {...c.setupFacts()};
  assert.match(c.setupHTML(), /data-id="notice_entities"/);
  const plainCard = setup();
  assert.doesNotMatch(plainCard.setupHTML(), /notice_entities/);
});
