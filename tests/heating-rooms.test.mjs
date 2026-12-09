// Ogrzewanie w mieszkaniu: same głowice grzejników bez kotła w HA → zakładka bez karty kotła (`heating_page.system: rooms`).
// Instalacje z kotłem (integracja kotła, termostat ścienny, gaz, własna konfiguracja bez `system`) zostają jak dotąd.
import test from 'node:test';
import assert from 'node:assert/strict';
import {cardWith} from './harness.mjs';
import {makeHass} from './fixtures.mjs';

const plain = v => JSON.parse(JSON.stringify(v));

const areas = [{id:'wohn', name:'Wohnzimmer'}, {id:'schlaf', name:'Schlafzimmer'}];
const trv = (id, device, attrs = {}, extra = {}) => ({id, name:id, state:'heat', device, platform:'mqtt', attrs:{hvac_modes:['off','heat'], hvac_action:'idle', current_temperature:20, temperature:21, ...attrs}, ...extra});
// Sonoff TRVZB przez Zigbee2MQTT: głowica z nastawą otwarcia zaworu (to nie jest bieżące otwarcie)
const trvzb = (id, device, attrs) => [trv(id, device, attrs), {id:`number.${device}_valve_opening_degree`, name:'Valve opening degree', state:'100', device, platform:'mqtt', attrs:{unit_of_measurement:'%'}, category:'config'}];
const trvDevices = [{id:'d1', area:'wohn', name:'Heizung Wohnzimmer', manufacturer:'SONOFF', model:'Zigbee thermostatic radiator valve (TRVZB)'}, {id:'d2', area:'schlaf', name:'Heizung Schlafzimmer', manufacturer:'SONOFF', model:'TRVZB'}];
const apartment = (lang = 'pl', more = []) => makeHass({language:lang, areas, devices:trvDevices, entities:[...trvzb('climate.wohn', 'd1', {hvac_action:'heating', current_temperature:19.5, temperature:21}), ...trvzb('climate.schlaf', 'd2', {current_temperature:18, temperature:18}), ...more]});

function render(c) {
  const html = {};
  c.setHTML = (sel, v) => { html[sel] = v; };
  c.$ = () => ({textContent:'', hidden:false, querySelector:() => null, style:{setProperty(){}}, dataset:{}});
  c.queue = () => {};
  const scene = [];
  c.renderPageScene = (...a) => { scene.push(a); };
  c.renderHeating();
  return {body:html['#heating-body'], scene:scene[0]};
}

test('mieszkanie z samymi głowicami: konfiguracja automatyczna dostaje `system: rooms`, zakładka bez kotła', () => {
  const c = cardWith(apartment(), {});
  const p = c.effective().heating_page;
  assert.equal(p.system, 'rooms');
  assert.equal(c.heatSystem(), 'rooms');
  assert.equal(c.tabAvailable('heating'), true);
  const {body, scene} = render(c);
  assert.doesNotMatch(body, /boiler-art|Praca kotła dziś|Kocioł|Pompa obiegowa|Aktywne obiegi|Żądanie ciepła/);
  assert.match(body, /Przegląd/);
  // bis 6 Räume: Namen statt „1 / 2“
  assert.match(body, /Pokoje grzeją<\/span><b>Wohnzimmer</);
  assert.doesNotMatch(body, /1 \/ 2/);
  assert.match(body, /Najchłodniej<\/span><b>Schlafzimmer · 18/);
  assert.match(body, /Tryb ogrzewania/);
  assert.equal(scene[1], 'Ogrzewanie');
  assert.equal(scene[2], 'Grzeje');
});

test('mieszkanie: nastawa zaworu (valve_opening_degree) nie jest otwarciem, pokój bez grzania nie „prosi o ciepło”', () => {
  const c = cardWith(apartment(), {});
  const rooms = [...c.heatRooms()].sort((a, b) => a.climate.localeCompare(b.climate)).reverse(); // wohn, schlaf
  const st = rooms.map(r => c.heatRoomState(r));
  assert.deepEqual(plain(st.map(x => x.valve)), [null, null]);
  assert.deepEqual(plain(st.map(x => x.wants)), [true, false]);
  assert.deepEqual(plain(st.map(x => x.note)), ['grzeje', 'temperatura osiągnięta']);
});

test('mieszkanie: tryby ustawiają wszystkie pokoje tak samo, bez termostatu głównego', () => {
  const c = cardWith(apartment(), {});
  const [, comfort] = c.heatPlan('comfort');
  assert.deepEqual(plain(comfort.map(([s, d]) => [s, d.entity_id, d.temperature])).sort(), [['set_temperature','climate.schlaf',21], ['set_temperature','climate.wohn',21]]);
  const [, eco] = c.heatPlan('eco');
  assert.deepEqual(plain(eco.map(([, d]) => d.temperature)), [18, 18]);
  assert.deepEqual(plain(c.heatModes().map(([k]) => k)), ['comfort','eco','boost']);
  assert.equal(c.heatCurrent(), null);
  c._hass.states['climate.wohn'].attributes.temperature = 18; c.invalidate();
  assert.equal(c.heatCurrent(), 'eco');
});

test('mieszkanie: głowice z presetami eco/none dostają Auto i preset Eco', () => {
  const pr = {preset_modes:['none','eco','boost'], preset_mode:'none'};
  const hass = makeHass({areas, devices:trvDevices, entities:[trv('climate.wohn', 'd1', pr), trv('climate.schlaf', 'd2', pr)]});
  const c = cardWith(hass, {});
  assert.equal(c.heatSystem(), 'rooms');
  assert.deepEqual(plain(c.heatModes().map(([k]) => k)), ['auto','comfort','eco','boost']);
  assert.deepEqual(plain(c.heatPlan('eco')[1].map(([s, d]) => [s, d.preset_mode])), [['set_preset_mode','eco'], ['set_preset_mode','eco']]);
  assert.deepEqual(plain(c.heatPlan('auto')[1].map(([, d]) => d.entity_id)).sort(), ['climate.schlaf','climate.wohn']);
  assert.equal(c.heatCurrent(), 'comfort'); // 21° w każdym pokoju
  for (const id of ['climate.wohn','climate.schlaf']) c._hass.states[id].attributes.temperature = 20.5;
  c.invalidate();
  assert.equal(c.heatCurrent(), 'auto');
});

test('mieszkanie: „Ogrzewanie dziś” z historii termostatów pokoi, nakładające się okresy liczone raz', async () => {
  const c = cardWith(apartment(), {});
  const day = new Date(); day.setHours(0,0,0,0); const t = h => day.getTime() / 1000 + h * 3600;
  let asked;
  c._hass.callWS = async msg => { asked = msg.entity_ids; return {
    'climate.wohn': [{s:'heat', a:{hvac_action:'heating'}, lu:t(1)}, {s:'heat', a:{hvac_action:'idle'}, lu:t(3)}],
    'climate.schlaf': [{s:'heat', a:{hvac_action:'heating'}, lu:t(2)}, {s:'heat', a:{hvac_action:'idle'}, lu:t(4)}, {s:'off', a:{}, lu:t(5)}],
  }; };
  c.queue = () => {};
  await c.heatHistory();
  assert.deepEqual(plain(asked).sort(), ['climate.schlaf','climate.wohn']);
  assert.equal(c.heatRunMs, 3 * 3600 * 1000);
  const {body} = render(c);
  assert.match(body, /Ogrzewanie dziś/);
  assert.match(body, /3 h 0 min/);
  assert.doesNotMatch(body, /Gaz dziś/);
});

test('mieszkanie po niemiecku: Übersicht, bez Heizkessel', () => {
  const c = cardWith(apartment('de'), {});
  const {body} = render(c);
  assert.match(body, /Übersicht/);
  assert.match(body, /Heizende Räume/);
  assert.match(body, /Kältester Raum/);
  assert.doesNotMatch(body, /Heizkessel|Kessellaufzeit/);
});

test('dom z kotłem: termostat Nest zostawia kartę kotła i YAML bez `system`', () => {
  const c = cardWith(apartment('pl', [{id:'climate.nest', name:'Nest', state:'heat', area:'wohn', platform:'nest', attrs:{hvac_modes:['off','heat'], hvac_action:'heating', current_temperature:20, temperature:21, preset_modes:['none','eco']}}]), {});
  const p = c.effective().heating_page;
  assert.equal('system' in p, false);
  assert.equal(c.heatSystem(), 'boiler');
  const {body} = render(c);
  assert.match(body, /boiler-art/);
  assert.match(body, /Praca kotła dziś/);
});

test('dom z kotłem: integracja kotła (OpenTherm), gaz w `energy_page` albo encja nazwana jak kocioł', () => {
  const ot = cardWith(apartment('pl', [{id:'sensor.boiler_flame', state:'off', platform:'opentherm_gw'}]), {});
  assert.equal(ot.effective().heating_page.system, undefined);
  const gas = cardWith(apartment(), {energy_page:{gas_today_kwh:'sensor.gas'}});
  assert.equal(gas.effective().heating_page.system, undefined);
  const relay = cardWith(apartment('pl', [{id:'switch.heizkessel_relais', name:'Heizkessel', state:'off', platform:'shelly'}]), {});
  assert.equal(relay.effective().heating_page.system, undefined);
  assert.equal(relay.heatSystem(), 'boiler');
});

// rozpoznanie nie zależy od modelu: liczy się tylko brak źródła ciepła w HA
const vendor = (platform, attrs = {}, device) => ({id:`climate.${platform}_wohn`, name:'Thermostat Wohnzimmer', state:'heat', area:'wohn', device, platform, attrs:{hvac_modes:['off','heat','auto'], hvac_action:'idle', current_temperature:20.5, temperature:21, ...attrs}});
for (const [label, entity] of [
  ['tado', vendor('tado', {preset_modes:['home','away']})],
  ['Homematic IP', vendor('homematicip_cloud', {preset_modes:['boost','eco']})],
  ['Danfoss Ally (ZHA)', vendor('zha', {pi_heating_demand:12})],
  ['Eurotronic Spirit (deCONZ)', vendor('deconz', {valve:30})],
  ['Aqara E1 (Matter)', vendor('matter')],
  ['Bosch Smart Home', vendor('bosch_shc')],
  ['Tuya', vendor('tuya')],
  ['generic_thermostat', vendor('generic_thermostat')],
  ['bez rejestru urządzeń i atrybutów', {id:'climate.raum', name:'Raum', state:'heat', area:'wohn', platform:'mqtt', attrs:{hvac_modes:['heat'], current_temperature:20, temperature:21}}],
]) {
  test(`mieszkanie bez kotła rozpoznane niezależnie od modelu: ${label}`, () => {
    const c = cardWith(makeHass({areas, entities:[entity]}), {});
    assert.equal(c.effective().heating_page.system, 'rooms');
    assert.equal(c.heatSystem(), 'rooms');
    const b = cardWith(makeHass({areas, entities:[entity, {id:'sensor.therme_vorlauf', name:'Therme Vorlauf', state:'45', platform:'mqtt'}]}), {});
    assert.equal(b.heatSystem(), 'boiler');
  });
}

test('własna konfiguracja bez `system` zostaje przy kotle; `system: rooms` i `system: auto` zmieniają widok', () => {
  const cfg = system => ({heating_page:{source:'climate.wohn', rooms:[{name:'Wohnzimmer', climate:'climate.wohn'}, {name:'Schlafzimmer', climate:'climate.schlaf'}], ...(system ? {system} : {})}});
  assert.equal(cardWith(apartment(), cfg()).heatSystem(), 'boiler');
  assert.match(render(cardWith(apartment(), cfg())).body, /boiler-art/);
  assert.equal(cardWith(apartment(), cfg('rooms')).heatSystem(), 'rooms');
  assert.equal(cardWith(apartment(), cfg('apartment')).heatSystem(), 'rooms');
  assert.equal(cardWith(apartment(), cfg('auto')).heatSystem(), 'rooms');
  assert.equal(cardWith(apartment(), cfg('boiler')).heatSystem(), 'boiler');
  const withBoiler = cardWith(apartment('pl', [{id:'binary_sensor.kessel', state:'on', platform:'vicare'}]), cfg('auto'));
  assert.equal(withBoiler.heatSystem(), 'boiler');
});

test('Better Thermostat i grupa głowic bez kotła: mieszkanie', () => {
  const bt = cardWith(makeHass({areas, entities:[{id:'climate.bt_wohn', name:'BT Wohnzimmer', state:'heat', area:'wohn', platform:'better_thermostat', attrs:{hvac_modes:['off','heat'], hvac_action:'idle', current_temperature:20, temperature:21}}]}), {});
  assert.equal(bt.effective().heating_page.system, 'rooms');
  const grp = cardWith(makeHass({areas, devices:trvDevices, entities:[trv('climate.a', 'd1'), trv('climate.b', 'd2'),
    {id:'climate.group', name:'Gruppe', state:'heat', area:'wohn', platform:'climate_group', attrs:{hvac_modes:['off','heat'], hvac_action:'idle', current_temperature:20, temperature:21, entity_id:['climate.a','climate.b']}}]}), {});
  assert.equal(grp.effective().heating_page.system, 'rooms');
});

test('mieszkanie: zakładka Ogrzewanie widoczna jak w domu (ten sam układ), przełącznik w Ustawieniach ją ukrywa', () => {
  const c = cardWith(apartment(), {});
  assert.equal(c.tabVisible('heating'), true);
  c.toggleTab('heating');
  assert.equal(c.tabVisible('heating'), false);
  const {body} = render(cardWith(apartment(), {}));
  assert.match(body, /class="heat-grid"/);
  assert.match(body, /class="heat-foot no-gas"/);
  assert.equal((body.match(/<article class="tile"><span class="label">/g) || []).length, 2); // bez licznika gazu: tryby i czas grzania
  assert.doesNotMatch(body, /Gas heute|Gaz dziś/);
  assert.match(body, /Ciepło 21°/); assert.match(body, /Oszczędnie 18°/); assert.match(body, /Dogrzej \+1°/);
  assert.match(body, /Wszystkie pokoje<\/span><span class="ac-step">.*data-act="heat-all"/);
  assert.match(render(cardWith(apartment('pl', [{id:'sensor.gas', state:'3.2', platform:'mqtt', attrs:{unit_of_measurement:'kWh', device_class:'gas'}}]), {heating_page:{source:'climate.wohn', system:'rooms', gas_kwh:'sensor.gas', rooms:[{name:'W', climate:'climate.wohn'}]}})).body, /Gaz dziś/);
});

test('Ustawienia „Rodzaj domu”: Mieszkanie wygrywa z własnym `heating_page` bez `system`, Dom wygrywa z automatem; `system` w YAML ma pierwszeństwo', () => {
  const own = {heating_page:{source:'climate.wohn', rooms:[{name:'Wohnzimmer', climate:'climate.wohn'}, {name:'Schlafzimmer', climate:'climate.schlaf'}]}};
  const setHome = (c, type) => c.setPrefs(p => { if (type) p.rooms['@home'] = {type}; else delete p.rooms['@home']; });
  const c = cardWith(apartment(), own);
  assert.equal(c.homeType(), 'auto');
  assert.equal(c.heatSystem(), 'boiler');
  assert.equal(c.tabVisible('heating'), true);
  setHome(c, 'apartment');
  assert.equal(c.homeType(), 'apartment');
  assert.equal(c.heatSystem(), 'rooms');
  assert.equal(c.tabVisible('heating'), true);
  assert.match(c.homeTypeTile(), /data-mode="apartment" aria-pressed="true"/);
  const a = cardWith(apartment(), {});
  assert.equal(a.heatSystem(), 'rooms');
  setHome(a, 'house');
  assert.equal(a.heatSystem(), 'boiler');
  assert.equal(a.tabVisible('heating'), true);
  assert.match(render(a).body, /boiler-art/);
  setHome(a, null);
  assert.equal(a.heatSystem(), 'rooms');
  const yaml = cardWith(apartment(), {heating_page:{...own.heating_page, system:'boiler'}});
  setHome(yaml, 'apartment');
  assert.equal(yaml.heatSystem(), 'boiler');
});

test('Ustawienia „Rodzaj domu”: bez termostatów grzewczych kafelka nie ma; po niemiecku „Wohnart”', () => {
  assert.equal(cardWith(makeHass({areas}), {}).homeTypeTile(), '');
  const html = cardWith(apartment('de'), {}).homeTypeTile();
  assert.match(html, /Wohnart/);
  assert.match(html, /Wohnung ohne Heizkessel/);
});

function renderClimate(c) {
  const html = {};
  c.setHTML = (sel, v) => { html[sel] = v; };
  c.$ = () => ({textContent:'', hidden:false, querySelector:() => null, style:{setProperty(){}}, dataset:{}});
  c.queue = () => {};
  c.renderClimate(c.getModel().rooms);
  return html['#climate-body'];
}

test('Klimat w mieszkaniu wygląda jak w domu: bez trybów ogrzewania; bez klimatyzacji tytuł „Termostaty”', () => {
  const c = cardWith(apartment('de'), {});
  const body = renderClimate(c);
  assert.doesNotMatch(body, /data-act="heat-mode"/);
  // Thermostate stehen im Reiter Heizung, Klima verweist nur dorthin (keine Doppelung)
  assert.doesNotMatch(body, />Thermostate</);
  assert.match(body, /data-go="heating"[^>]*>.*Heizungsthermostate: 2 · steuern im Reiter Heizung/);
  // Reiter Heizung ausgeblendet: Thermostate wieder in Klima wie im Original
  c.toggleTab('heating');
  const hidden = renderClimate(c);
  assert.match(hidden, />Thermostate</); assert.doesNotMatch(hidden, /heat-link/);
});

test('Klimat w domu z kotłem: bez trybów; sama klimatyzacja: tytuł „Klimatyzacja”', () => {
  const house = cardWith(apartment('pl', [{id:'sensor.boiler_flame', state:'off', platform:'opentherm_gw'}]), {});
  assert.doesNotMatch(renderClimate(house), /data-act="heat-mode"/);
  const ac = cardWith(makeHass({areas, entities:[{id:'climate.ac', name:'AC', state:'cool', area:'wohn', platform:'daikin', attrs:{hvac_modes:['off','cool','heat','dry','fan_only'], current_temperature:24, temperature:22}}]}), {});
  assert.match(renderClimate(ac), />Klimatyzacja</);
});

test('tytuły: pokój i Klimat według urządzeń (termostat, klimatyzacja, oba)', () => {
  const ac = {id:'climate.ac', name:'AC', state:'cool', area:'wohn', platform:'daikin', attrs:{hvac_modes:['off','cool','heat','dry','fan_only'], current_temperature:24, temperature:22}};
  const t = trv('climate.trv', null, {}, {area:'wohn'});
  const titles = ents => { const c = cardWith(makeHass({language:'de', areas, entities:ents}), {}); return [c.climateTitle(ents.map(e => ({entity:e.id}))), renderClimate(c)]; };
  let [room, tab] = titles([t]);
  assert.equal(room, 'Ogrzewanie'); assert.match(tab, /Heizungsthermostate: 1/);
  [room, tab] = titles([ac]);
  assert.equal(room, 'Klimatyzacja'); assert.match(tab, />Klimaanlage</);
  [room, tab] = titles([t, ac]);
  // Klimaanlage bleibt in Klima, der Heizungsthermostat steht im Reiter Heizung
  assert.equal(room, 'Ogrzewanie i klimatyzacja'); assert.match(tab, />Klimaanlage</); assert.match(tab, /Heizungsthermostate: 1/);
});

test('mieszkanie: pokój o ponad 1° cieplejszy od zadanej nie liczy się jako grzejący; nieznany tryb bez chipa „Heizmodus: —”', () => {
  const hass = makeHass({language:'de', areas, devices:trvDevices, entities:[trv('climate.wohn', 'd1', {hvac_action:'heating', current_temperature:20.4, temperature:16, valve_open_percent:40}), trv('climate.schlaf', 'd2', {hvac_action:'heating', current_temperature:16.2, temperature:16})]});
  const c = cardWith(hass, {});
  const st = [...c.heatRooms()].map(r => [r.climate, c.heatRoomState(r).wants]);
  assert.deepEqual(plain(Object.fromEntries(st)), {'climate.wohn':false, 'climate.schlaf':true});
  const {body} = render(c);
  assert.doesNotMatch(body, /Heizmodus: —/);
});

test('mieszkanie: przyciski z temperaturą, „Wszystkie pokoje” plus/minus ustawia jedną nastawę wszędzie, dom bez zmian', async () => {
  const c = cardWith(apartment('de'), {});
  const {body} = render(c);
  assert.match(body, /Warm 21°/); assert.match(body, /Sparen 18°/); assert.match(body, /Aufheizen \+1°/);
  assert.match(body, /Alle Räume/); assert.doesNotMatch(body, /Komfort|Boost/);
  // średnia nastaw 21 i 18 → 19,5; plus o pół stopnia → 20
  assert.equal(c.heatAllNow(), 19.5);
  const calls = [];
  c.call = async (key, domain, service, data) => { calls.push([key, domain, service, plain(data)]); return true; };
  c.toast = () => {}; c.queue = () => {};
  c.heatAllStep(0.5); c.heatAllStep(0.5);
  assert.equal(c.heatAllT, 20.5);
  clearTimeout(c.heatAllTimer);
  await c.heatAllApply();
  assert.deepEqual(calls.map(x => [x[2], x[3].entity_id, x[3].temperature]).sort(), [['set_temperature','climate.schlaf',20.5], ['set_temperature','climate.wohn',20.5]]);
  assert.equal(c.heatAllT, null);
  // granice termostatu
  const lim = cardWith(apartment('pl', []), {});
  lim.queue = () => {};
  for (let i = 0; i < 40; i++) lim.heatAllStep(0.5);
  clearTimeout(lim.heatAllTimer);
  assert.equal(lim.heatAllT, 30);
  // Dogrzej w mieszkaniu: każdy pokój o 1° wyżej
  assert.deepEqual(plain(c.heatPlan('boost')[1].map(([, d]) => [d.entity_id, d.temperature])).sort(), [['climate.schlaf',19], ['climate.wohn',22]]);
});

test('dom z kotłem: tryby Komfort/Eco/Boost jak w oryginale, bez „Wszystkie pokoje”', () => {
  const c = cardWith(apartment('pl', [{id:'binary_sensor.heizkessel_brenner', name:'Heizkessel Brenner', state:'off', platform:'mqtt'}]), {});
  assert.equal(c.heatSystem(), 'boiler');
  const tile = c.heatModesTile();
  assert.match(tile, />Komfort</); assert.match(tile, />Eco</); assert.match(tile, />Boost</);
  assert.doesNotMatch(tile, /heat-all|Ciepło/);
});

test('Klima: Hinweis auf den Reiter Heizung hat ein kleines Symbol (CSS-Größe gesetzt)', async () => {
  const fs = await import('node:fs');
  const src = fs.readFileSync(new URL('../src/aura-domu.js', import.meta.url), 'utf8');
  assert.match(src, /\.tile\.heat-link svg\{width:20px;height:20px/);
});

test('Zuhause-Kachel Klima: in der Wohnung ohne eigene Wahl der Durchschnitt aller Räume statt eines zufälligen Raum-Thermostats, im Haus der Hauptthermostat', () => {
  const flat = cardWith(apartment('de'), {});
  assert.equal(flat.heatSystem(), 'rooms');
  assert.equal(flat.climatePref().mode, 'all');
  assert.equal(flat.houseTemp().mode, 'all');
  // eigene Wahl in Einstellungen bleibt
  flat.setPrefs(p => { p.rooms['@climate'] = {mode:'thermostat'}; });
  assert.equal(flat.climatePref().mode, 'thermostat');
  const house = cardWith(apartment('de', [{id:'binary_sensor.heizkessel_brenner', name:'Heizkessel Brenner', state:'off', platform:'mqtt'}]), {});
  assert.equal(house.heatSystem(), 'boiler');
  assert.equal(house.climatePref().mode, 'thermostat');
});

test('Heizung in der Wohnung: heizende Räume mit Namen statt Anzahl, Chip mit höchstens 3 Namen und +n; keiner heizt = „keiner“', () => {
  const {body, scene} = render(cardWith(apartment('de'), {}));
  assert.deepEqual(plain(scene[4]), [['fire', 'Heizt: Wohnzimmer']]);
  assert.match(body, /Heizende Räume<\/span><b>Wohnzimmer</);
  const idle = render(cardWith(makeHass({language:'de', areas, devices:trvDevices, entities:[...trvzb('climate.wohn', 'd1', {current_temperature:21, temperature:21}), ...trvzb('climate.schlaf', 'd2', {current_temperature:18, temperature:18})]}), {}));
  assert.match(idle.body, /Heizende Räume<\/span><b>keiner</);
  assert.deepEqual(plain(idle.scene[4]), [['fire', '']]);
  const many = Array.from({length:7}, (_, i) => ({id:`r${i}`, name:`Raum ${i}`}));
  const devs = many.map((a, i) => ({id:`dv${i}`, area:a.id, name:`TRV ${i}`}));
  const ents = many.flatMap((a, i) => trvzb(`climate.r${i}`, `dv${i}`, {hvac_action:i < 3 ? 'heating' : 'idle', current_temperature:18, temperature:21}));
  const big = render(cardWith(makeHass({language:'de', areas:many, devices:devs, entities:ents}), {}));
  assert.match(big.body, /Heizende Räume<\/span><b>Raum 0, Raum 1, Raum 2</);
  const ents5 = many.flatMap((a, i) => trvzb(`climate.r${i}`, `dv${i}`, {hvac_action:i < 5 ? 'heating' : 'idle', current_temperature:18, temperature:21}));
  const five = render(cardWith(makeHass({language:'de', areas:many, devices:devs, entities:ents5}), {}));
  assert.deepEqual(plain(five.scene[4]), [['fire', 'Heizt: Raum 0, Raum 1, Raum 2 +2']]);
});

test('ohne Klimaanlage: Reiter Klima ausgeblendet, Heizung zeigt „Temperatur zu Hause“ und Räume ohne Thermostat; mit Klimaanlage bleibt Klima', () => {
  const bad = [{id:'sensor.bad_t', name:'Bad Temperatur', state:'22.4', area:'bad', platform:'mqtt', attrs:{unit_of_measurement:'°C', device_class:'temperature'}}, {id:'sensor.bad_h', name:'Bad Feuchte', state:'61', area:'bad', platform:'mqtt', attrs:{unit_of_measurement:'%', device_class:'humidity'}}];
  const hass = makeHass({language:'de', areas:[...areas, {id:'bad', name:'Badezimmer'}], devices:trvDevices, entities:[...trvzb('climate.wohn', 'd1', {hvac_action:'heating', current_temperature:19.5, temperature:21}), ...trvzb('climate.schlaf', 'd2', {current_temperature:18, temperature:18}), ...bad]});
  const c = cardWith(hass, {});
  assert.equal(c.tabVisible('heating'), true);
  assert.equal(c.tabVisible('climate'), false);
  const {body} = render(c);
  assert.match(body, /data-act="clim-settings"/); assert.match(body, /Temperatur zu Hause/);
  assert.match(body, /Weitere Räume/); assert.match(body, /Badezimmer/); assert.match(body, /61/);
  assert.doesNotMatch(body.slice(body.indexOf('Weitere Räume')), /Wohnzimmer/);
  // Klima-Kachel auf Zuhause führt dann zu Heizung
  let went = ''; c.navigate = p => { went = p; }; c.openGroup('climate');
  assert.equal(went, 'heating');
  // in den Einstellungen wieder eingeblendet: wie vorher, Heizung ohne Extras
  c.toggleTab('climate');
  assert.equal(c.tabVisible('climate'), true);
  assert.doesNotMatch(render(c).body, /Weitere Räume|clim-settings/);
  // mit Klimaanlage bleibt Klima sichtbar
  const ac = {id:'climate.ac', name:'AC', state:'cool', area:'wohn', platform:'daikin', attrs:{hvac_modes:['off','cool','heat','dry','fan_only'], current_temperature:24, temperature:22}};
  const withAc = cardWith(makeHass({language:'de', areas, devices:trvDevices, entities:[...trvzb('climate.wohn', 'd1', {}), ac]}), {});
  assert.equal(withAc.tabVisible('climate'), true);
});
