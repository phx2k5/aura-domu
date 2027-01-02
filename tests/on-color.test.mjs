// Settings → This screen: optional green for sockets and switches that are on
import test from 'node:test';
import assert from 'node:assert/strict';
import {loadCard} from './harness.mjs';
import {makeHass} from './fixtures.mjs';

const setup = storage => {
  const {AuraDomu, run} = loadCard({storage}), c = new AuraDomu();
  c.config = {};
  c._hass = makeHass({areas:[{id:'salon', name:'Salon'}], entities:[
    {id:'switch.pump', name:'Pump', state:'on', area:'salon'},
    {id:'input_boolean.holiday', name:'Holiday mode', state:'on', area:'salon'},
    {id:'switch.lamp', name:'Ceiling lamp', state:'on', area:'salon'},
    {id:'switch.oven_interior', name:'Interior', state:'on', area:'salon'},
    {id:'light.sofa', name:'Sofa', state:'on', area:'salon'},
    {id:'fan.vent', name:'Vent', state:'on', area:'salon'},
    {id:'sensor.oven', name:'Oven', state:'idle', area:'salon'},
    {id:'cover.living', name:'Blind', state:'open', attrs:{device_class:'blind'}, area:'salon'},
  ]});
  c.applyLang();
  c.queue = c.toast = c.wake = c.applyKiosk = c.applyPageHeroSize = c.observeTop = () => {};
  c.root = {dataset:{}, style:{setProperty(){},removeProperty(){}}, removeAttribute(name){ delete this.dataset[name.slice(5).replace(/-(.)/g,(_,x)=>x.toUpperCase())]; }};
  return {c, virtual:run('VIRTUAL_DEVICE')};
};

test('only sockets and switches are marked, a switch used as a light is not', () => {
  const {c} = setup(new Map()), tile = id => c.entityTile(c.row(id));
  assert.match(tile('switch.pump'), /data-on="true" data-switch/);
  assert.match(tile('input_boolean.holiday'), /data-on="true" data-switch/);
  assert.doesNotMatch(tile('light.sofa'), /data-switch/);
  assert.doesNotMatch(tile('fan.vent'), /data-switch/);
  assert.equal(c.isLight(c.row('switch.lamp')), true);
  assert.doesNotMatch(tile('switch.lamp'), /data-switch/);
});

test('added tiles, details popups, virtual rows and YAML device switches mark only non-light switches', () => {
  const {c, virtual} = setup(new Map());
  // customEntityTile ("+ Add tile" on Home and tabs)
  assert.match(c.customEntityTile('switch.pump'), /tile-custom active" data-entity="switch\.pump" data-switch/);
  assert.match(c.customEntityTile('input_boolean.holiday'), /tile-custom active" data-entity="input_boolean\.holiday" data-switch/);
  assert.doesNotMatch(c.customEntityTile('light.sofa'), /data-switch/);
  assert.doesNotMatch(c.customEntityTile('switch.lamp'), /data-switch/);
  // details popup (genericParts)
  const pop = id => { const p = c.genericParts(c.row(id)); return `${p.head}${p.state}${p.visual || ''}`; };
  assert.match(pop('switch.pump'), /pop-ico" data-tone="open" data-switch/);
  assert.match(pop('switch.pump'), /pop-state" data-tone="open" data-switch/);
  assert.match(pop('switch.pump'), /pop-power" data-act="toggle" data-id="switch\.pump" aria-pressed="true" data-switch/);
  assert.match(pop('input_boolean.holiday'), /pop-power" data-act="toggle" data-id="input_boolean\.holiday" aria-pressed="true" data-switch/);
  assert.doesNotMatch(pop('light.sofa'), /data-switch/);
  assert.doesNotMatch(pop('switch.lamp'), /data-switch/);
  // virtual device rows
  const vHtml = c.deviceCard({name:'Helper', icon:'device', status:'', rows:[
    {entity:'switch.pump'}, {entity:'input_boolean.holiday'}, {entity:'switch.lamp'}, {entity:'light.sofa'}, {entity:'fan.vent'},
  ], [virtual]:`virtual:${'a'.repeat(32)}`});
  assert.match(vHtml, /data-id="switch\.pump" aria-pressed="true" data-switch/);
  assert.match(vHtml, /data-id="input_boolean\.holiday" aria-pressed="true" data-switch/);
  assert.doesNotMatch(vHtml, /data-id="switch\.lamp" aria-pressed="true" data-switch/);
  assert.doesNotMatch(vHtml, /data-id="light\.sofa" aria-pressed="true" data-switch/);
  assert.doesNotMatch(vHtml, /data-id="fan\.vent" aria-pressed="true" data-switch/);
  // YAML device switches and action buttons (a `light:` action keeps the warm colour)
  const yHtml = c.deviceCard({type:'oven', name:'Oven', status:'sensor.oven', power:'switch.pump', light:'switch.oven_interior',
    switches:[{entity:'input_boolean.holiday'}, {entity:'switch.lamp'}, {entity:'light.sofa'}]});
  assert.match(yHtml, /data-id="switch\.pump" aria-pressed="true" data-switch/);
  assert.match(yHtml, /data-id="input_boolean\.holiday" aria-pressed="true" data-switch/);
  assert.doesNotMatch(yHtml, /data-id="switch\.oven_interior" aria-pressed="true" data-switch/);
  assert.doesNotMatch(yHtml, /data-id="switch\.lamp" aria-pressed="true" data-switch/);
  // blind extra switch buttons (coverExtras)
  const cx = c.coverExtras(c.row('cover.living'), {entity:'cover.living', switches:[{entity:'switch.pump'}, {entity:'switch.lamp'}]});
  assert.match(cx, /data-id="switch\.pump" aria-pressed="true" data-switch/);
  assert.doesNotMatch(cx, /data-id="switch\.lamp" aria-pressed="true" data-switch/);
});

test('Aura is the default; green is kept on this screen and goes away with the reset', () => {
  const storage = new Map(), {c} = setup(storage);
  c.applyScreen();
  assert.equal(c.root.dataset.onColor, undefined);
  const choose = mode => { c.click({target:{closest:sel=>sel === 'button' ? {dataset:{act:'on-color',mode}} : null}}); c.applyScreen(); };
  choose('green');
  assert.equal(storage.get('aura-domu:on-color'), 'green');
  assert.equal(c.root.dataset.onColor, 'green');
  choose('aura');
  assert.equal(c.root.dataset.onColor, undefined);
  storage.set('aura-domu:on-color','pink');
  assert.equal(c.onColor(), 'aura');
  c.resetScreen();
  assert.equal(storage.has('aura-domu:on-color'), false);
});
