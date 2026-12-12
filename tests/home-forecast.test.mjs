// 5-dniowa prognoza pogody na scenie Domu (.stage) i 15 wektorowych piktogramów SVG
import test from 'node:test';
import assert from 'node:assert/strict';
import {cardWith, loadCard} from './harness.mjs';
import {makeHass} from './fixtures.mjs';

const ALL_CONDITIONS = [
  'sunny', 'clear-night', 'partlycloudy', 'cloudy',
  'rainy', 'pouring', 'lightning', 'lightning-rainy',
  'snowy', 'snowy-rainy', 'hail', 'fog',
  'windy', 'windy-variant', 'exceptional',
];

const daysFromToday = (count, startOffset = 0, overrides = []) => Array.from({length:count}, (_, i) => {
  const d = new Date(Date.now() + (i + startOffset) * 864e5);
  d.setUTCHours(12, 0, 0, 0);
  return {
    datetime: d.toISOString(),
    condition: ALL_CONDITIONS[i % ALL_CONDITIONS.length],
    temperature: 18.6 - i,
    templow: 8.2 - i,
    ...(overrides[i] || {}),
  };
});

test('piktogramy pogody: wszystkie 15 stanów HA jako cienka linia 48×48 z paletą jasnego i ciemnego motywu', () => {
  const {run} = loadCard();
  const seen = new Set();
  for (const cond of ALL_CONDITIONS) {
    const svg = run(`weatherIcon(${JSON.stringify(cond)})`);
    assert.match(svg, /^<svg class="wx-ico" data-cond="[^"]+" viewBox="0 0 48 48" fill="none" stroke-width="1\.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">.*<\/svg>$/, cond);
    assert.ok(!seen.has(svg), `duplikat SVG dla ${cond}`);
    seen.add(svg);
  }
  // kolory: słońce i błyskawica w ciepłym złocie, chmury/księżyc/mgła w --symbol, opady/wiatr w --aqua
  assert.match(run(`weatherIcon('sunny')`), /--wx-sun,#dc9550/);
  assert.match(run(`weatherIcon('partlycloudy')`), /--wx-sun,#dc9550/);
  assert.match(run(`weatherIcon('partlycloudy')`), /var\(--symbol\)/);
  assert.match(run(`weatherIcon('lightning')`), /--wx-bolt,#c99430/);
  assert.match(run(`weatherIcon('lightning-rainy')`), /--wx-bolt,#c99430/);
  assert.match(run(`weatherIcon('lightning-rainy')`), /var\(--aqua\)/);
  for (const c of ['clear-night', 'cloudy', 'fog']) assert.match(run(`weatherIcon(${JSON.stringify(c)})`), /var\(--symbol\)/, c);
  for (const c of ['rainy', 'pouring', 'snowy', 'snowy-rainy', 'hail', 'windy', 'windy-variant']) {
    assert.match(run(`weatherIcon(${JSON.stringify(c)})`), /var\(--aqua\)/, c);
  }
  // nieznany stan nie psuje układu (zapasowa chmura)
  assert.match(run(`weatherIcon('unknown-state')`), /var\(--symbol\)/);

  // zmienne kolorów w jasnym i ciemnym motywie oraz brak ramki/kafelka na .stage-forecast
  const css = run('AURA_CSS');
  assert.match(css, /--wx-sun:#dc9550;--wx-bolt:#c99430/);
  assert.match(css, /--wx-sun:#e3a25e;--wx-bolt:#d9a43d/);
  assert.match(css, /\.stage-forecast\{[^}]*justify-self:start[^}]*background:none;border:0;box-shadow:none/);
  assert.match(css, /\.sf-day\[data-today=true\] \.sf-dow\{color:var\(--accent\)/);
  // na telefonie (<=480px) 5-dniowa prognoza jest ukryta
  assert.match(css, /@media\(max-width:480px\)\{[\s\S]*?\.stage\[data-forecast\] \.stage-forecast\{display:none!important\}/);
});

test('Dom: prognoza pokazuje maksymalnie 5 dni, oznacza Dziś akcentem, zaokrągla max/min i chowa brakującą min', () => {
  const hass = makeHass({
    language: 'pl',
    entities: [{id:'weather.dom', name:'Pogoda', state:'partlycloudy', attrs:{temperature:18, supported_features:3}}],
  });
  const c = cardWith(hass, {});
  c.snapshot = {mood:'calm'};
  c.forecast = {
    daily: daysFromToday(7, 0, [
      {condition:'sunny', temperature:21.6, templow:11.4},
      {condition:'rainy', temperature:15.2, templow:-0.2},
      {condition:'cloudy', temperature:12, templow:null},
    ]),
  };
  const html = c.stageForecastHTML(false);
  const days = html.match(/class="sf-day"/g) || [];
  assert.equal(days.length, 5);
  assert.match(html, /class="sf-day" data-today="true"><span class="sf-dow">Dziś<\/span>/);
  assert.match(html, /<b class="sf-hi">22°<\/b><span class="sf-lo">11°<\/span>/);
  // -0.2 zaokrąglone do 0° (bez minusa przy zerze)
  assert.match(html, /<b class="sf-hi">15°<\/b><span class="sf-lo">0°<\/span>/);
  // dzień bez templow nie pokazuje pustego sf-lo
  assert.match(html, /<b class="sf-hi">12°<\/b><\/span><\/span>/);
  // pozostałe dni: bez kropki na końcu skrótu dnia i tylko 1 dzień ma data-today
  assert.equal((html.match(/data-today="true"/g) || []).length, 1);
  assert.doesNotMatch(html, /class="sf-dow">[^<]*\.<\/span>/);

  // gdy lista zaczyna się od jutra, żaden dzień nie jest opisany jako Dziś
  c.forecast = {daily: daysFromToday(5, 1)};
  assert.doesNotMatch(c.stageForecastHTML(false), /data-today="true"/);
});

test('Dom: ukrywa prognozę bez encji, bez danych, dla niedostępnej pogody, w trybie zdarzenia i przy alarmie', () => {
  // brak encji pogody
  const noWx = cardWith(makeHass({entities:[]}), {});
  noWx.snapshot = {mood:'calm'};
  noWx.forecast = {daily: daysFromToday(5)};
  assert.equal(noWx.stageForecastHTML(false), '');

  // encja pogody niedostępna
  const unavail = cardWith(makeHass({entities:[{id:'weather.dom', state:'unavailable', attrs:{supported_features:1}}]}), {weather_entity:'weather.dom'});
  unavail.snapshot = {mood:'calm'};
  unavail.forecast = {daily: daysFromToday(5)};
  assert.equal(unavail.stageForecastHTML(false), '');

  // brak danych dziennych
  const c = cardWith(makeHass({entities:[{id:'weather.dom', state:'sunny', attrs:{temperature:20, supported_features:1}}]}), {});
  c.snapshot = {mood:'calm'};
  c.forecast = {};
  assert.equal(c.stageForecastHTML(false), '');
  c.forecast = {daily:[]};
  assert.equal(c.stageForecastHTML(false), '');

  // zdarzenie na scenie (is-event / awake) oraz alarm (mood = alert)
  c.forecast = {daily: daysFromToday(5)};
  assert.ok(c.stageForecastHTML(false).length > 0);
  assert.equal(c.stageForecastHTML(true), '');
  c.snapshot = {mood:'alert'};
  assert.equal(c.stageForecastHTML(false), '');
});

test('Dom: renderStage aktualizuje #stage-forecast i atrybut data-forecast, a kliknięcie otwiera zakładkę Pogoda', () => {
  const subs = [];
  const hass = makeHass({
    language: 'en',
    entities: [{id:'weather.home', name:'Weather', state:'sunny', attrs:{temperature:20, supported_features:1}}],
  });
  hass.connection = {subscribeMessage:(cb, msg) => { subs.push({cb, msg}); return Promise.resolve(() => {}); }};
  const c = cardWith(hass, {});
  c.queue = () => {};
  c.tick = () => {};
  c.ui = {page:'home', area:'', event:null};
  c.snapshot = {mood:'calm', hue:30, tempo:6, caption:'Calm', chips:[], brief:'All quiet', weather:'Sunny, 20°', power:''};

  const stageAttrs = new Set();
  const fcEl = {hidden:true, innerHTML:''};
  const stage = {
    dataset:{}, style:{setProperty(){}},
    toggleAttribute(name, on) { if (on) stageAttrs.add(name); else stageAttrs.delete(name); },
  };
  const dummy = {hidden:false, textContent:'', innerHTML:'', dataset:{}, setAttribute(){}, classList:{toggle(){}, remove(){}, add(){}}, offsetWidth:0};
  const map = {'.stage':stage, '#stage-forecast':fcEl};
  c.shadowRoot = {querySelector: sel => map[sel] || dummy, querySelectorAll: () => []};

  // subskrypcja dziennej prognozy po wejściu na Dom
  const w = c.weatherRow();
  c.subscribeForecast(w);
  assert.equal(subs.length, 1);
  assert.equal(subs[0].msg.type, 'weather/subscribe_forecast');
  assert.equal(subs[0].msg.forecast_type, 'daily');

  // zanim przyjdą dane: ukryte, brak data-forecast
  c.renderStage();
  assert.equal(fcEl.hidden, true);
  assert.equal(stageAttrs.has('data-forecast'), false);

  // po odebraniu 5 dni z HA: widoczne, data-forecast ustawione, po angielsku "Today"
  subs[0].cb({forecast: daysFromToday(5)});
  c.renderStage();
  assert.equal(fcEl.hidden, false);
  assert.equal(stageAttrs.has('data-forecast'), true);
  assert.match(fcEl.innerHTML, /Today/);

  // podczas zdarzenia na scenie: ukryte i data-forecast zdjęte
  c.ui.event = {kind:'bell', title:'Doorbell'};
  c.renderStage();
  assert.equal(fcEl.hidden, true);
  assert.equal(stageAttrs.has('data-forecast'), false);

  // kliknięcie przycisku #stage-forecast otwiera zakładkę Pogoda
  let went = null;
  c.navigate = p => { went = p; };
  const btn = {dataset:{go:'weather'}, closest: sel => sel === 'button' ? btn : null};
  c.click({target:btn, preventDefault(){}, stopPropagation(){}});
  assert.equal(went, 'weather');
  c.unsubscribeForecast();
});

test('Dom: render() na zakładce Dom uruchamia subskrypcję dziennej prognozy pogody', () => {
  const subs = [];
  const hass = makeHass({
    entities: [{id:'weather.dom', name:'Pogoda', state:'cloudy', attrs:{temperature:14, supported_features:1}}],
  });
  hass.connection = {subscribeMessage:(cb, msg) => { subs.push(msg); return Promise.resolve(() => {}); }};
  const c = cardWith(hass, {});
  c.queue = () => {};
  c.tick = () => {};
  c.renderRing = () => {};
  c.revealTab = () => {};
  c.fitHome = () => {};
  c.fitArt = () => {};
  c.renderStage = () => {};
  c.ui = {page:'home', area:'', event:null};
  const dummy = {
    hidden:false, textContent:'', innerHTML:'', dataset:{}, style:{setProperty(){}, removeProperty(){}},
    parentElement:{hidden:false},
    setAttribute(){}, removeAttribute(){}, toggleAttribute(){},
    classList:{toggle(){}, remove(){}, add(){}},
    querySelector: () => null, querySelectorAll: () => [], insertBefore(){},
  };
  dummy.querySelector = () => dummy;
  c.root = dummy;
  c.shadowRoot = {querySelector: () => dummy, querySelectorAll: () => []};
  c.render();
  const wxSubs = subs.filter(m => m.type === 'weather/subscribe_forecast');
  assert.equal(wxSubs.length, 1);
  assert.equal(wxSubs[0].entity_id, 'weather.dom');
  assert.equal(wxSubs[0].forecast_type, 'daily');
  c.unsubscribeForecast();
  c.unsubscribeNotices?.();
});
