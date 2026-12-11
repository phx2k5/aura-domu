import test from 'node:test';
import assert from 'node:assert/strict';
import {cardWith, loadCard} from './harness.mjs';
import {makeHass} from './fixtures.mjs';

const plain = v => JSON.parse(JSON.stringify(v));
const home = () => makeHass({
  areas:[{id:'salon', name:'Salon'}, {id:'sypialnia', name:'Sypialnia'}],
  entities:[
    {id:'light.salon', name:'Lampa salon', area:'salon', state:'on'},
    {id:'climate.salon', name:'Termostat salon', area:'salon', state:'heat', attrs:{current_temperature:21.5, temperature:22}},
    {id:'climate.sypialnia', name:'Termostat sypialnia', area:'sypialnia', state:'heat', attrs:{current_temperature:19.5, temperature:20}},
    {id:'sensor.co2_salon', name:'CO2 salon', area:'salon', state:'620', attrs:{unit_of_measurement:'ppm'}},
    {id:'switch.fontanna', name:'Fontanna', area:'salon', state:'off'},
    {id:'sensor.ogrod_wilg', name:'Wilgotność ogród', state:'58', attrs:{unit_of_measurement:'%'}},
    {id:'calendar.dom', name:'Kalendarz domowy', state:'off'},
  ],
});

const card = (cfg = {}) => {
  const c = cardWith(home(), {
    rooms:[
      {id:'salon', name:'Salon', lights:['light.salon'], climate:['climate.salon']},
      {id:'sypialnia', name:'Sypialnia', climate:['climate.sypialnia']},
    ],
    ...cfg,
  });
  c.queue = () => {};
  return c;
};

test('Dom „Dostosuj”: ukrywanie, przywracanie i kolejność kart zapisane w koncie HA', () => {
  const c = card();
  const k = c.dayKey(Date.now() + 864e5);
  c.calFor = `calendar.dom|${c.calDays()}`;
  c.calEvents = [{summary:'Spotkanie', start:{date:k}, end:{date:k}, cal:{entity:'calendar.dom'}}];
  const m = c.getModel();
  c.tabEdit = 'home';
  const editHtml = c.overview(m.rows, m.rooms);
  assert.match(editHtml, /tile-edit-item/);
  assert.match(editHtml, /data-act="tab-tile-hide" data-tab="home" data-val="lights"/);

  c.editTabTile('home', 'hide', 'lights');
  assert.deepEqual(plain(c.uiPrefs().tab_tiles.home.hide), ['lights']);
  const afterHide = c.overview(m.rows, m.rooms);
  assert.doesNotMatch(afterHide, /data-card="lights"/);
  assert.ok(c.homeHidden.some(x => x.key === 'lights'));

  // ukryta domyślnie karta Kalendarz dostępna do pokazania w „Dostosuj”
  assert.ok(c.homeHidden.some(x => x.key === 'calendar'));
  c.editTabTile('home', 'show', 'calendar');
  assert.match(c.overview(m.rows, m.rooms), /data-card="calendar"/);

  // przesunięcie kart strzałkami w obrębie widocznych pozycji
  const keys = [...c.overview(m.rows, m.rooms).matchAll(/data-act="tab-tile-up"[^>]*data-val="([^"]+)"/g)].map(x => x[1]);
  assert.ok(keys.length >= 3);
  c.editTabTile('home', 'down', keys[0], keys);
  const moved = [...c.overview(m.rows, m.rooms).matchAll(/data-act="tab-tile-up"[^>]*data-val="([^"]+)"/g)].map(x => x[1]);
  assert.equal(moved[0], keys[1]);
  assert.equal(moved[1], keys[0]);

  c.editTabTile('home', 'reset');
  assert.equal(c.uiPrefs().tab_tiles, undefined);
});

test('kliknięcie strzałki w trybie „Dostosuj” nie przewija strony ani nie otwiera karty', () => {
  const c = card();
  c.ui.page = 'home';
  c.tabEdit = 'home';
  let opened = 0, navigated = 0;
  c.openGroup = () => { opened++; };
  c.navigate = () => { navigated++; };
  const bar = {};
  const slot = {};
  const btn = {
    dataset:{act:'tab-tile-down', tab:'home', val:'lights', order:JSON.stringify(['lights','climate','weather'])},
    closest: sel => sel === '.tile-edit-item' ? slot : sel === '.tile-edit-bar' ? bar : sel === 'button' ? btn : null,
  };
  c.click({target:btn, preventDefault(){}, stopPropagation(){}});
  assert.equal(opened, 0);
  assert.equal(navigated, 0);
  assert.deepEqual(plain(c.uiPrefs().tab_tiles.home.order), ['climate','lights','weather']);
});

test('tryb „Dostosuj” działa na pozostałych zakładkach (Pokoje, Pokój, Rolety, Ogrzewanie, Media, Pogoda, Kalendarz, Energia, Ochrona, Osoby, Kosze, F1, Piłka)', () => {
  const now = new Date();
  const calKey = d => new Date(Date.now() + d * 864e5).toISOString().slice(0,10);
  const h = makeHass({
    areas:[{id:'salon', name:'Salon'}, {id:'sypialnia', name:'Sypialnia'}],
    entities:[
      {id:'light.salon', name:'Lampa salon', area:'salon', state:'on'},
      {id:'climate.salon', name:'Termostat salon', area:'salon', state:'heat', attrs:{current_temperature:21.5, temperature:22}},
      {id:'climate.sypialnia', name:'Termostat sypialnia', area:'sypialnia', state:'heat', attrs:{current_temperature:19.5, temperature:20}},
      {id:'cover.roleta_salon', name:'Roleta salon', area:'salon', state:'open', attrs:{device_class:'shutter', current_position:80, supported_features:15}},
      {id:'cover.roleta_sypialnia', name:'Roleta sypialnia', area:'sypialnia', state:'closed', attrs:{device_class:'shutter', current_position:0, supported_features:15}},
      {id:'media_player.tv', name:'TV Salon', area:'salon', state:'playing', attrs:{media_title:'Film', supported_features:20927}},
      {id:'weather.dom', name:'Pogoda', state:'sunny', attrs:{temperature:18, temperature_unit:'°C', humidity:50, pressure:1015, wind_speed:12}},
      {id:'sun.sun', name:'Sun', state:'above_horizon', attrs:{next_rising:new Date(Date.now() + 12 * 36e5).toISOString(), next_setting:new Date(Date.now() + 4 * 36e5).toISOString()}},
      {id:'person.jan', name:'Jan', state:'home', attrs:{friendly_name:'Jan'}},
      {id:'sensor.power_now', name:'Moc domu', state:'450', attrs:{unit_of_measurement:'W', device_class:'power'}},
      {id:'sensor.energy_today', name:'Prąd dziś', state:'5.2', attrs:{unit_of_measurement:'kWh', device_class:'energy'}},
      {id:'calendar.dom', name:'Kalendarz', state:'off'},
      {id:'calendar.bins', name:'Waste Collection', state:'off'},
      {id:'binary_sensor.okno_salon', name:'Okno salon', area:'salon', state:'off', attrs:{device_class:'window'}},
      {id:'sensor.f1_next_race', name:'F1 Next', state:'5', attrs:{round:5, race_name:'Monaco GP', circuit_name:'Monaco', race_start:new Date(Date.now() + 864e5).toISOString()}},
      {id:'sensor.team_fav', name:'Arsenal', state:'PRE', attrs:{sport:'soccer', league:'EPL', league_name:'Premier League', team_name:'Arsenal', team_abbr:'ARS', opponent_name:'Chelsea', opponent_abbr:'CHE', date:new Date(Date.now() + 864e5).toISOString()}},
      {id:'sensor.ogrod_wilg', name:'Wilgotność ogród', state:'58', attrs:{unit_of_measurement:'%'}},
    ],
  });
  const c = cardWith(h, {
    rooms:[
      {id:'salon', name:'Salon', lights:['light.salon'], climate:['climate.salon'], covers:['cover.roleta_salon'], media:['media_player.tv']},
      {id:'sypialnia', name:'Sypialnia', climate:['climate.sypialnia'], covers:['cover.roleta_sypialnia']},
    ],
    heating_page:{source:'climate.salon', rooms:[{name:'Salon', climate:'climate.salon'}, {name:'Sypialnia', climate:'climate.sypialnia'}]},
    energy_page:{power_entity:'sensor.power_now', el_today:'sensor.energy_today'},
    security_page:{windows:['binary_sensor.okno_salon']},
    bins:{calendar:'calendar.bins', schedule:[{date:calKey(1), summary:'Zmieszane'}, {date:calKey(3), summary:'Papier'}]},
    f1:{next:'sensor.f1_next_race'},
    football:{teams:['sensor.team_fav']},
  });
  c.queue = () => {};
  const html = {};
  const intro = {textContent:''};
  c.$ = sel => sel === '#weather-intro' ? intro : sel === '#heating' ? {dataset:{}} : sel === '#energy-flow' ? {hidden:true} : null;
  c.setHTML = (sel, v) => { html[sel] = v; };
  c.renderPageScene = () => {};
  const m = c.getModel();

  const cases = [
    ['rooms', () => { c.ui.page = 'rooms'; const fg = c.floorGroups(m.rooms); return fg.html + c.tabEditTools('rooms', fg.hidden); }],
    ['room:salon', () => { c.ui.page = 'room'; c.ui.area = 'salon'; c.editMode = true; c.renderRoom(m.rooms); return html['#room-body']; }],
    ['covers', () => { c.ui.page = 'covers'; c.renderCovers(); return html['#covers-body']; }],
    ['heating', () => { c.ui.page = 'heating'; c.renderHeating(); return html['#heating-body']; }],
    ['media', () => { c.ui.page = 'media'; c.renderMedia(); return html['#media-body']; }],
    ['weather', () => { c.ui.page = 'weather'; c.renderWeather(); return html['#weather-body']; }],
    ['calendar', () => { c.ui.page = 'calendar'; c.calFor = `${c.calIds().map(x=>x.entity).join(',')}|${c.calDays()}`; c.calEvents = [{summary:'Test', start:{date:now.toISOString().slice(0,10)}, end:{date:calKey(1)}, cal:{entity:'calendar.dom'}}]; c.renderCalendar(); return html['#calendar-body']; }],
    ['energy', () => { c.ui.page = 'energy'; c.renderEnergy(m.rows); return html['#energy-body']; }],
    ['security', () => { c.ui.page = 'security'; c.secEdit = true; c.renderSecurity(); return html['#security-body'] + html['#security-rest']; }],
    ['persons', () => { c.ui.page = 'persons'; c.renderPersons(); return html['#persons-body']; }],
    ['bins', () => { c.ui.page = 'bins'; c.renderBins(); return html['#bins-body']; }],
    ['f1', () => { c.ui.page = 'f1'; c.renderF1(); return html['#f1-body']; }],
    ['football', () => { c.ui.page = 'football'; c.renderFootball(); return html['#football-body']; }],
  ];

  for (const [tab, run] of cases) {
    c.tabEdit = tab.startsWith('room:') || tab === 'security' ? null : tab;
    c.editTabTile(tab, 'add', 'sensor.ogrod_wilg');
    const out = run();
    assert.match(out, new RegExp(`data-act="tab-add" data-val="${tab}"`), `brak + Dodaj kafelek dla ${tab}`);
    assert.match(out, /data-entity="sensor\.ogrod_wilg"/, `brak dodanego kafelka dla ${tab}`);
    assert.match(out, /data-act="tab-tile-hide"/, `brak kontrolki ukrywania dla ${tab}`);
  }
});

test('Dom „Dostosuj”: „+ Dodaj kafelek” z wyszukiwarką dodaje encję i usuwa po kliknięciu Usuń', () => {
  const c = card();
  const pick = c.pickOptions('tab_add', 'home');
  assert.equal(pick.search, true);
  assert.ok(pick.options.some(([id]) => id === 'sensor.co2_salon'));
  assert.ok(pick.options.some(([id]) => id === 'switch.fontanna'));

  c.picking = {kind:'tab_add', id:'home', selected:null};
  c.closePicker = () => {};
  c.choosePicked('sensor.co2_salon');
  c.picking = {kind:'tab_add', id:'home', selected:null};
  c.choosePicked('switch.fontanna');
  assert.deepEqual(plain(c.uiPrefs().tab_tiles.home.add), ['sensor.co2_salon', 'switch.fontanna']);
  // już dodane encje nie dublują się na liście wyboru
  assert.ok(!c.pickOptions('tab_add', 'home').options.some(([id]) => id === 'sensor.co2_salon'));

  const m = c.getModel();
  const out = c.overview(m.rows, m.rooms);
  assert.match(out, /data-entity="sensor\.co2_salon"[\s\S]*CO2 salon[\s\S]*620/);
  assert.match(out, /data-entity="switch\.fontanna"[\s\S]*data-act="toggle"/);

  c.editTabTile('home', 'hide', 'ent:sensor.co2_salon');
  assert.deepEqual(plain(c.uiPrefs().tab_tiles.home.add), ['switch.fontanna']);
});

test('Klimat „Dostosuj”: ukrywanie pokoju i termostatu, kolejność, dodanie własnego czujnika', () => {
  const c = card();
  const html = {};
  c.setHTML = (sel, v) => { html[sel] = v; };
  c.renderPageScene = () => {};
  const m = c.getModel();

  c.tabEdit = 'climate';
  c.renderClimate(m.rooms);
  assert.match(html['#climate-body'], /data-act="tab-add" data-val="climate"/);
  assert.match(html['#climate-body'], /data-act="tab-tile-hide" data-tab="climate" data-val="room:salon"/);
  assert.match(html['#climate-body'], /data-act="tab-tile-hide" data-tab="climate" data-val="clim:climate\.salon"/);

  c.editTabTile('climate', 'hide', 'room:salon');
  c.editTabTile('climate', 'add', 'sensor.ogrod_wilg');
  c.renderClimate(m.rooms);
  assert.doesNotMatch(html['#climate-body'], /data-room="salon"/);
  assert.match(html['#climate-body'], /data-act="tab-tile-show" data-tab="climate" data-val="room:salon"/);
  assert.match(html['#climate-body'], /data-entity="sensor\.ogrod_wilg"[\s\S]*Wilgotność ogród/);

  // kolejność w grupie termostatów/dodanych kafelków działa bez mieszania z pokojami
  const grp = ['clim:climate.salon', 'clim:climate.sypialnia', 'ent:sensor.ogrod_wilg'];
  c.editTabTile('climate', 'up', 'ent:sensor.ogrod_wilg', grp);
  assert.deepEqual(plain(c.uiPrefs().tab_tiles.climate.order), ['clim:climate.salon', 'ent:sensor.ogrod_wilg', 'clim:climate.sypialnia']);
});

test('tryb „Dostosuj” na zakładce blokuje polecenia do urządzeń i kliknięcia kafelka', async () => {
  const c = card();
  const calls = [];
  c._hass.callService = async (...a) => { calls.push(a); };
  c.ui.page = 'home';
  c.tabEdit = 'home';
  assert.equal(await c.call('switch.fontanna', 'switch', 'turn_on', {entity_id:'switch.fontanna'}, 'err'), false);
  assert.equal(calls.length, 0);

  let opened = false;
  c.openGroup = () => { opened = true; };
  const slot = {dataset:{card:'lights'}, closest: sel => sel === '.tile-edit-item' ? slot : sel === '.tile-edit-bar' ? null : null};
  let prevented = false;
  c.click({target:slot, preventDefault(){ prevented = true; }, stopPropagation(){}});
  assert.equal(prevented, true);
  assert.equal(opened, false);
});

test('prefs: czyszczenie tab_tiles odrzuca nieznane zakładki i błędne encje', () => {
  const c = card();
  c.setPrefs(q => {
    q.ui.tab_tiles = {
      home: {hide:['lights'], add:['sensor.ok', 'zly wpis']},
      nieznana: {hide:['x']},
    };
  });
  assert.deepEqual(plain(c.uiPrefs().tab_tiles), {home:{hide:['lights'], add:['sensor.ok']}});
});

test('ikonka trybika przy obrazku przełącza jednocześnie rozmiar obrazka i edycję kafelków, bez osobnego napisu „Dostosuj”', () => {
  const c = card();
  assert.doesNotMatch(c.pageHeroHeading('climate', 'Domowy komfort'), />Dostosuj</);
  assert.doesNotMatch(c.pageHeroHeading('climate', 'Domowy komfort'), /data-act="tab-edit"/);

  const sec = {id:'climate'};
  const details = {open:false, closest: sel => sel === '[data-hero-size]' ? sec : null};
  const summary = {dataset:{act:'hero-tools'}, parentElement:details, focus(){}};
  summary.closest = sel => sel === 'summary[data-act="hero-tools"]' ? summary : null;

  c.ui.page = 'climate';
  let prevented = false;
  c.click({target:summary, preventDefault(){ prevented = true; }, stopPropagation(){}});
  assert.equal(prevented, true);
  assert.equal(details.open, true);
  assert.equal(c.tabEdit, 'climate');

  // wybór rozmiaru obrazka zostawia otwarte menu i edycję na zakładce z kafelkami
  const sizeBtn = {
    dataset:{act:'page-hero-size', mode:'small'},
    closest: sel => sel === 'button' ? sizeBtn : sel === '[data-hero-size]' ? sec : sel === 'details' ? details : null,
  };
  c.click({target:sizeBtn, preventDefault(){}, stopPropagation(){}});
  assert.equal(c.pageHeroSize('climate'), 'small');
  assert.equal(details.open, true);
  assert.equal(c.tabEdit, 'climate');

  // ponowne kliknięcie trybika wyłącza edycję
  c.click({target:summary, preventDefault(){}, stopPropagation(){}});
  assert.equal(details.open, false);
  assert.equal(c.tabEdit, null);

  // w Ustawieniach kliknięcie rozmiaru zamyka menu
  const setSec = {id:'settings'};
  const setDetails = {open:true, querySelector: () => ({focus(){}}), closest: sel => sel === '[data-hero-size]' ? setSec : null};
  const setSizeBtn = {
    dataset:{act:'page-hero-size', mode:'small'},
    closest: sel => sel === 'button' ? setSizeBtn : sel === '[data-hero-size]' ? setSec : sel === 'details' ? setDetails : null,
  };
  c.click({target:setSizeBtn, preventDefault(){}, stopPropagation(){}});
  assert.equal(setDetails.open, false);
});

test('Domowy komfort ma piktogramy na kafelkach pokoi, a Rolety mają pasujący obrazek i poprawny SVG', () => {
  const c = card();
  const html = {};
  c.setHTML = (sel, v) => { html[sel] = v; };
  c.renderPageScene = () => {};
  c.renderClimate(c.getModel().rooms);
  assert.match(html['#climate-body'], /class="tile room[^"]*"[\s\S]*class="tile-art"/);

  const hero = loadCard().run("pageScene('covers')");
  assert.match(hero, /data-scene="covers"[\s\S]*data-scene-img="covers"/);
  assert.match(hero, /data-scene="covers"[\s\S]*class="wx-scene illustration scene-img scene-dark"/);
  const h = makeHass({entities:[{id:'cover.roleta_salon', name:'Roleta Salon', area:'salon', state:'open', attrs:{current_position:75}}]});
  const blind = cardWith(h, {rooms:[{id:'salon', name:'Salon', covers:['cover.roleta_salon']}]}).blindTile({entity:'cover.roleta_salon'}, 'Salon');
  assert.match(blind, /class="blind-art"[\s\S]*class="blind-well"[\s\S]*class="blind-shutter"[\s\S]*class="blind-sill"/);
});

test('setHTML z zablokowanym przyciskiem z data-id (np. koniec ruchu rolety) nie rzuca błędu act?.startsWith', () => {
  const c = card();
  const focusBtn = {
    dataset:{id:'cover.roleta_salon', act:'cover'},
    disabled:true,
    focus(){},
  };
  const container = {
    innerHTML:'',
    contains: el => el === focusBtn,
    querySelectorAll: () => [focusBtn],
  };
  c.signatures = {};
  c.shadowRoot = {activeElement:focusBtn};
  c.$ = () => container;
  assert.doesNotThrow(() => c.setHTML('#covers-body', '<div>nowy</div>'));
});
