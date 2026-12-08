// Cena prądu w Ustawieniach: waluta z Home Assistant (hass.config.currency), ręczna zmiana, EUR/ct
import test from 'node:test';
import assert from 'node:assert/strict';
import {cardWith} from './harness.mjs';
import {makeHass} from './fixtures.mjs';

const card = currency => {
  const hass = makeHass({entities:[]});
  if (currency !== undefined) hass.config = {...hass.config, currency};
  const c = cardWith(hass, {}); c.queue = () => {}; c.toast = () => {};
  return c;
};
const chips = html => [...html.matchAll(/data-act="(rate-[a-z]+)" data-key="([^"]*)" data-val="([^"]*)" aria-pressed="(true|false)">([^<]*)</g)]
  .map(([, act, key, val, on, label]) => ({act, key, val, on:on === 'true', label}));
const rate = (c, v, u) => c.energyRate({state:String(v), attrs:{unit_of_measurement:u}})?.text ?? null;

test('waluta z Home Assistant: EUR pokazuje tylko jednostki euro, bez PLN i GBP', () => {
  const c = card('EUR');
  assert.equal(c.rateCurrency(), 'EUR');
  const units = chips(c.rateOptionsHTML()).filter(x => x.act === 'rate-unit');
  assert.deepEqual(units.map(x => x.label), ['EUR/kWh', 'ct/kWh', 'Automatycznie']);
  assert.ok(units.find(x => x.val === 'auto').on, 'domyślnie bez przeliczania');
  assert.doesNotMatch(c.rateOptionsHTML(), /PLN\/kWh|GBP\/kWh|gr\/kWh|p\/kWh/);
});

test('PLN i GBP z HA: te same przyciski i domyślne wartości co dotąd', () => {
  const pl = chips(card('PLN').rateOptionsHTML()).filter(x => x.act === 'rate-unit');
  assert.deepEqual(pl.map(x => [x.label, x.on]), [['PLN/kWh', false], ['gr/kWh', false], ['Automatycznie', true]]);
  const gb = chips(card('GBP').rateOptionsHTML()).filter(x => x.act === 'rate-unit');
  assert.deepEqual(gb.map(x => [x.label, x.on]), [['GBP/kWh', false], ['p/kWh', true]]);
});

test('ręczna zmiana waluty: mały wybór, „Automatycznie” pokazuje walutę z HA', () => {
  const c = card('EUR');
  const cur = chips(c.rateOptionsHTML()).filter(x => x.act === 'rate-currency');
  assert.deepEqual(cur.map(x => [x.val, x.label, x.on]), [['auto', 'Automatycznie (EUR)', true], ['PLN', 'PLN', false], ['GBP', 'GBP', false]]);
  c.setPrefs(p => { p.energy.rate_currency = 'GBP'; });
  assert.equal(c.rateCurrency(), 'GBP');
  const after = chips(c.rateOptionsHTML());
  assert.ok(after.find(x => x.act === 'rate-currency' && x.val === 'GBP').on);
  assert.deepEqual(after.filter(x => x.act === 'rate-unit').map(x => x.label), ['GBP/kWh', 'p/kWh']);
});

test('przycisk waluty zapisuje wybór, „Automatycznie” go usuwa; złe wartości są pomijane', () => {
  const c = card('EUR');
  for (const k of ['render','navigate']) c[k] = () => {};
  const tap = dataset => c.click({target:{closest:sel => sel === 'button' ? {dataset, closest:()=>null} : null}, preventDefault(){}, stopPropagation(){}});
  tap({act:'rate-currency', val:'PLN'});
  assert.equal(c.prefs().energy.rate_currency, 'PLN');
  assert.equal(c.rateCurrency(), 'PLN');
  tap({act:'rate-currency', val:'XYZ'});
  assert.equal(c.prefs().energy.rate_currency, 'PLN', 'nieznana waluta nie nadpisuje');
  tap({act:'rate-currency', val:'auto'});
  assert.equal('rate_currency' in c.prefs().energy, false);
  assert.equal(c.rateCurrency(), 'EUR');
  tap({act:'rate-unit', key:'rate_eur', val:'minor'});
  assert.equal(c.prefs().energy.rate_eur, 'minor');
});

test('bez waluty w HA albo z nieznaną: Aura nie zgaduje PLN; inna waluta zostaje w jednostce czujnika', () => {
  const none = card(undefined);
  assert.equal(none.rateCurrency(), 'EUR', 'HA bez waluty: EUR (domyślna waluta HA)');
  const chf = card('CHF');
  assert.equal(chf.rateCurrency(), 'CHF');
  const html = chf.rateOptionsHTML();
  assert.equal(chips(html).filter(x => x.act === 'rate-unit').length, 0);
  assert.equal(chips(html).find(x => x.val === 'auto').label, 'Automatycznie (CHF)');
  assert.equal(rate(chf, '0.31', 'CHF/kWh'), '0,31 CHF/kWh');
  card('chf'); // mała litera z HA nie psuje niczego
  assert.equal(card('chf').rateCurrency(), 'CHF');
  assert.equal(card('<x>').rateCurrency(), 'EUR', 'śmieci w konfiguracji HA nie trafiają do HTML');
});

test('zapisane wcześniej ustawienie PLN/GBP zostaje widoczne i działa, nawet przy innej walucie HA', () => {
  const c = card('EUR');
  c.setPrefs(p => { p.energy.rate_gbp = 'major'; });
  const units = chips(c.rateOptionsHTML()).filter(x => x.act === 'rate-unit');
  assert.ok(units.some(x => x.key === 'rate_gbp' && x.val === 'major' && x.on), 'wiersz GBP z zapisanym wyborem');
  assert.ok(units.some(x => x.key === 'rate_eur'), 'wiersz EUR z HA też jest');
  assert.equal(rate(c, '0.25', 'GBP/kWh'), '0,25 GBP/kWh');
});

test('EUR: przeliczanie EUR/kWh, €/kWh, ct/kWh i EUR/MWh według wyboru', () => {
  const c = card('EUR');
  assert.equal(rate(c, '0.3125', 'EUR/kWh'), '0,3125 EUR/kWh', 'automatycznie bez zmian');
  assert.equal(rate(c, '120', 'EUR/MWh'), '120 EUR/MWh', 'automatycznie bez zmian');
  c.setPrefs(p => { p.energy.rate_eur = 'minor'; });
  for (const [v, u] of [['0.3125', 'EUR/kWh'], ['0.3125', '€/kWh'], ['31.25', 'ct/kWh'], ['31.25', 'Cent/kWh'], ['312.5', 'EUR/MWh'], ['312.5', '€/MWh']]) assert.equal(rate(c, v, u), '31,25 ct/kWh', u);
  c.setPrefs(p => { p.energy.rate_eur = 'major'; });
  for (const [v, u] of [['0.3125', 'eur/kwh'], ['31.25', 'ct/kWh'], ['312.5', 'EUR/MWh']]) assert.equal(rate(c, v, u), '0,3125 EUR/kWh', u);
  assert.equal(rate(c, '0.95', 'PLN/kWh'), '0,95 PLN/kWh', 'inne waluty bez zmian');
  assert.equal(rate(c, '25', 'p/kWh'), '25 p/kWh', 'pensy bez zmian');
  assert.equal(c.energyRate({state:'31', attrs:{unit_of_measurement:'ct/kWh'}}).pence, null, 'progi tanio/drogo tylko dla pensów jak dotąd');
});

test('wartości spoza listy (np. „constructor”) nie są walutą', () => {
  const c = card('EUR');
  c.setPrefs(p => { p.energy.rate_currency = 'constructor'; });
  assert.equal(c.rateCurrency(), 'EUR');
  assert.doesNotThrow(() => c.rateOptionsHTML());
});
