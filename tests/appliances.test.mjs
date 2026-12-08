import test from 'node:test';
import assert from 'node:assert/strict';
import {cardWith} from './harness.mjs';
import {makeHass} from './fixtures.mjs';

const plain = v => JSON.parse(JSON.stringify(v));
const HC = ['inactive','ready','delayedstart','run','pause','actionrequired','finished','error','aborting'];
// Home Connect w HA po niemiecku: identyfikatory encji z przetłumaczonych nazw, klucze tłumaczeń w rejestrze
const kitchen = (deviceName = 'Geschirrspüler', model = 'SN63EX14CE') => makeHass({
  language:'de',
  areas:[{id:'kuche', name:'Küche'}],
  devices:[{id:'dw', area:'kuche', name:deviceName, manufacturer:'Siemens', model},
    {id:'cm', area:'kuche', name:'Kaffeevollautomat', manufacturer:'Siemens', model:'TI9575X1DE'},
    {id:'ov', area:'kuche', name:'Backofen', manufacturer:'Siemens', model:'HB678GBS6'}],
  entities:[
    {id:'sensor.geschirrspuler_betriebszustand', device:'dw', platform:'home_connect', tkey:'operation_state', state:'run', attrs:{device_class:'enum', options:HC}},
    {id:'sensor.geschirrspuler_programmende', device:'dw', platform:'home_connect', tkey:'program_finish_time', state:'2099-01-01T12:30:00+00:00', attrs:{device_class:'timestamp'}},
    {id:'sensor.geschirrspuler_programmfortschritt', device:'dw', platform:'home_connect', tkey:'program_progress', state:'40', attrs:{unit_of_measurement:'%'}},
    {id:'binary_sensor.geschirrspuler_tur', device:'dw', platform:'home_connect', tkey:'door', state:'off', attrs:{device_class:'door'}},
    {id:'sensor.kaffeevollautomat_betriebszustand', device:'cm', platform:'home_connect', tkey:'operation_state', state:'ready', attrs:{device_class:'enum', options:HC}},
    {id:'sensor.backofen_betriebszustand', device:'ov', platform:'home_connect', tkey:'operation_state', state:'run', attrs:{device_class:'enum', options:HC}},
    {id:'sensor.backofen_aktuelle_temperatur', device:'ov', platform:'home_connect', state:'180', attrs:{device_class:'temperature', unit_of_measurement:'°C'}},
  ],
});
const devices = card => plain(card.getModel().roomsCfg.find(r=>r.id === 'kuche')?.devices || []);

test('Home Connect po niemiecku: zmywarka, ekspres i piekarnik w kuchni ze stanem, końcem i postępem', () => {
  const list = devices(cardWith(kitchen()));
  const dw = list.find(d=>d.type === 'dishwasher');
  assert.deepEqual(dw, {type:'dishwasher', name:'Geschirrspüler', status:'sensor.geschirrspuler_betriebszustand',
    end_time:'sensor.geschirrspuler_programmende', progress:'sensor.geschirrspuler_programmfortschritt'});
  assert.equal(list.find(d=>d.type === 'coffee')?.status, 'sensor.kaffeevollautomat_betriebszustand');
  assert.equal(list.find(d=>d.type === 'oven')?.temperature, 'sensor.backofen_aktuelle_temperatur');
});

test('Home Connect: bez nazwy rodzaj z kodu modelu Bosch/Siemens', () => {
  const list = devices(cardWith(kitchen('Siemens iQ500', 'SN63EX14CE')));
  assert.ok(list.some(d=>d.type === 'dishwasher' && d.name === 'Siemens iQ500'));
  const none = devices(cardWith(makeHass({areas:[{id:'kuche', name:'Küche'}], devices:[{id:'x', area:'kuche', name:'Siemens iQ500', model:'SN63EX14CE'}],
    entities:[{id:'sensor.x_status', device:'x', platform:'demo', state:'run'}]})));
  assert.equal(none.length, 0);
});

test('karta AGD: stan po niemiecku z HA, aktywna w trakcie programu, wiersze Koniec i Postęp', () => {
  const hass = kitchen();
  hass.formatEntityState = st => ({run:'Läuft', ready:'Bereit'})[st.state] || st.state;
  const c = cardWith(hass);
  const dw = c.getModel().roomsCfg.find(r=>r.id === 'kuche').devices.find(d=>d.type === 'dishwasher');
  const html = c.deviceCard(dw);
  assert.match(html, /class="tile active"/);
  assert.match(html, /big-value">Läuft</);
  assert.match(html, /Endet/);
  assert.match(html, /Fortschritt.*40 %/s);
  const cm = c.getModel().roomsCfg.find(r=>r.id === 'kuche').devices.find(d=>d.type === 'coffee');
  assert.doesNotMatch(c.deviceCard(cm), /class="tile active"/);
});

test('koniec programu AGD daje zdarzenie po niemiecku (Home Connect: „finished”)', () => {
  const hass = kitchen();
  const c = cardWith(hass);
  c.queue = () => {};
  const before = {...hass.states};
  const after = {...hass.states, 'sensor.geschirrspuler_betriebszustand':{...hass.states['sensor.geschirrspuler_betriebszustand'], state:'finished', last_changed:new Date().toISOString()}};
  const shown = [];
  c.showEvent = e => shown.push(e);
  c.observeEvents(before, after);
  const titles = [...(c.events || []), ...shown].map(e=>e.title);
  assert.ok(titles.includes('Spülgang beendet'), JSON.stringify(titles));
});
