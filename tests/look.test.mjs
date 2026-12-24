// Aura Designer: own colours for the existing dashboard. Off by default, layout and tiles stay untouched
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {cardWith} from './harness.mjs';
import {makeHass} from './fixtures.mjs';

const src = fs.readFileSync(new URL('../src/aura-domu.js', import.meta.url), 'utf8');
const part = src.slice(src.indexOf('const LOOKS = {'), src.indexOf('const PREF_CLEAN = {'));
const {LOOKS, LOOK_COLOURS, cleanLook, hexContrast, lookGround, lookVars, lookCSS} =
  new Function(`const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);${part};return {LOOKS, LOOK_COLOURS, cleanLook, hexContrast, lookGround, lookVars, lookCSS};`)();

const same = (a, b, msg) => assert.equal(JSON.stringify(a), JSON.stringify(b), msg);   // values come from the card's own realm
const setup = () => {
  const c = cardWith(makeHass({language:'en', areas:[{id:'living', name:'Living room'}], entities:[
    {id:'light.lamp', name:'Lamp', area:'living', state:'on'},
    {id:'climate.living', name:'Heating', area:'living', state:'heat', attrs:{current_temperature:21, temperature:22}},
  ]}), {});
  c.queue = c.invalidate = () => {};
  c.$ = () => null;
  c.ui.page = 'home';
  return c;
};
const press = (c, dataset) => {
  const b = {dataset, closest:sel=>sel === 'button' ? b : null};
  c.click({target:b, preventDefault(){}, stopPropagation(){}});
};
const customise = c => { c.openDraft('home'); c.tabEdit = 'home'; };
const home = c => { const m = c.getModel(); return c.overview(m.rows, m.rooms); };

test('Look: nothing is stored or styled until a look is chosen', () => {
  const c = setup();
  same(c.prefs().look, {});
  assert.equal(lookCSS({}), '');
  assert.doesNotMatch(home(c), /data-tint/);
  assert.equal(c.lookButton(), '');
});

test('Look: a change is a draft with undo, Cancel drops it and Done keeps the layout as it was', () => {
  const c = setup(), before = JSON.stringify(c.ensureStore().user.ui);
  press(c, {act:'look-ready', val:'nordlicht'});
  same(c.prefs().look, {}, 'outside Customise nothing changes');
  customise(c);
  press(c, {act:'look-ready', val:'nordlicht'});
  same(c.prefs().look.all, {tint:LOOKS.nordlicht.tint, accent:LOOKS.nordlicht.accent, scene:'nordlicht'});
  same(c.ensureStore().user.look, {}, 'nothing saved before Done');
  press(c, {act:'look-style', mode:'line'});
  press(c, {act:'draft-undo'});
  assert.equal(c.prefs().look.all.style, undefined);
  press(c, {act:'draft-redo'});
  assert.equal(c.prefs().look.all.style, 'line');
  press(c, {act:'draft-cancel'});
  same(c.prefs().look, {});
  customise(c);
  press(c, {act:'look-ready', val:'lavendel'});
  press(c, {act:'draft-done'});
  assert.equal(c.ensureStore().user.look.all.scene, 'lavendel');
  assert.equal(JSON.stringify(c.ensureStore().user.ui), before);
  customise(c);
  press(c, {act:'look-ready', val:'aura'});
  same(c.prefs().look, {}, 'Aura is the original again');
});

test('Look: one tile gets its own colour and keeps everything else', () => {
  const c = setup();
  customise(c);
  press(c, {act:'tile-tint', tab:'home', val:'climate', colour:'#9a6fdc'});
  press(c, {act:'draft-done'});
  same(c.prefs().look, {'tile:home|climate':'#9a6fdc'});
  const html = home(c);
  assert.equal(html.match(/data-tint="#9a6fdc"/g).length, 1);
  assert.match(lookCSS(c.prefs().look), /\[data-tint="#9a6fdc"\]/);
  assert.equal(html.replace(/ data-tint="#9a6fdc"/, ''), home(setup()));
  customise(c);
  press(c, {act:'look-reset'});
  same(c.prefs().look, {});
});

test('Look: the Designer opens from the tools of a room too', () => {
  const c = setup();
  Object.assign(c.ui, {page:'room', area:'living'});
  c.editMode = true; c.openDraft('room:living');
  c.$ = sel => sel === '#room-body' ? {contains:()=>true} : null;
  press(c, {act:'look-open'});
  assert.equal(c.lookOpen, true);
  assert.match(c.draftBar(), /data-act="look-ready" data-val="nordlicht"/);
});

test('Look: broken values never reach the style sheet', () => {
  assert.equal(cleanLook({tint:'red;}', accent:'#12345', style:'x', scene:'../x'}), undefined);
  const c = setup();
  c.setPrefs(q=>{ q.look = {all:{tint:'#ABCDEF', extra:1}, 'tile:home|climate':'url(x)', nonsense:'#ffffff'}; });
  same(c.prefs().look, {all:{tint:'#abcdef'}});
});

test('Look: text and accent stay readable for every colour in both themes', () => {
  const colours = [...LOOK_COLOURS.map(([hex])=>hex), ...Object.values(LOOKS).flatMap(l=>[l.tint, l.accent]).filter(Boolean), '#000000', '#ffffff', '#ffff00', '#0000ff', '#808080'];
  for (const dark of [true, false]) for (const tint of [undefined, ...colours]) for (const accent of [undefined, ...colours]) for (const tile of [false, true]) {
    if (tile && !tint || !tint && !accent) continue;
    const g = lookGround(dark, tint, tile), v = lookVars(dark, {tint, accent}, tile), at = `${dark} ${tint} ${accent} ${tile}`;
    for (const k of ['--base', '--high', '--low']) {
      assert.ok(hexContrast(v['--accent'], g[k]) >= 4.5, `accent ${at} ${k}`);
      if (tint) { assert.ok(hexContrast(g['--ink'], g[k]) >= 4.5, `ink ${at}`); assert.ok(hexContrast(g['--muted'], g[k]) >= 4.5, `muted ${at}`); }
    }
    assert.ok(hexContrast(v['--accent'], v['--wash']) >= 4.5, `wash ${at}`);
  }
});

test('the four built-in templates change the boxes, stay readable and leave the gallery alone', () => {
  for (const [variant,tint,accent] of [['aura','#1f232c','#f0a080'],['landscape','#182c49','#67e8d0'],['clear','#f5f3ee','#2f6f5e'],['wall','#141414','#c8ff3d']]) {
    const css = lookCSS({style:{name:'x',tint,accent,variant}});
    assert.match(css,new RegExp(`--base:${variant === 'wall' ? '#000000' : tint}`));
    for (const line of css.split('\n').filter(l=>/^\.aura\[data-variant\]:is/.test(l) && !/^[^ ]+\{/.test(l)))
      for (const one of line.slice(0,line.indexOf('{')).split(/,(?=\.aura)/)) assert.match(one,/:not\(\.template-modal \*\)/);
    const vars = lookVars(variant !== 'clear',{tint,accent});
    for (const ground of [tint,variant === 'wall' ? '#000000' : tint]) for (const k of ['--ink','--muted','--accent']) assert.ok(hexContrast(vars[k],ground) >= 4.5,`${variant} ${k} ${hexContrast(vars[k],ground)}`);
  }
  assert.doesNotMatch(lookCSS({style:{name:'x',tint:'#1f232c',accent:'#f0a080'}}),/data-variant/);
});
