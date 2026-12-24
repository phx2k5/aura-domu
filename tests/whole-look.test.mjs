// A template's look for the whole dashboard: stored in the account, reversible, nothing else touched.
import test from 'node:test';
import assert from 'node:assert/strict';
import {loadCard} from './harness.mjs';
import {makeHass} from './fixtures.mjs';
import {kitDesign,kitStyles} from '../src/designer/kit/styles.mjs';
import {pageCSS} from '../src/designer/kit/page.mjs';
import {studioCSS,templates} from '../src/designer/creator/look.mjs';
import {pageArt} from '../src/designer/kit/panel.mjs';

const plain = x => x === undefined ? undefined : JSON.parse(JSON.stringify(x));
const tick = ms => new Promise(r=>setTimeout(r,ms));
const START = {v:1,entities:{},rooms:{},cameras:{},energy:{},ui:{},own:{own1:{name:'Garden',icon:'spark',tiles:{add:['light.a']}}},look:{all:{tint:'#d58585'}},_rev:1};

function fakeHA(value = START) {
  const ha = {value:plain(value),subs:new Set(),writes:0,offline:false};
  ha.callWS = async msg => {
    if (ha.offline) throw new Error('offline');
    if (msg.type === 'frontend/get_user_data') return {value:plain(ha.value)};
    if (msg.type === 'frontend/set_user_data') {
      ha.value = plain(msg.value); ha.writes++;
      await tick(2);
      for (const cb of ha.subs) cb({value:plain(ha.value)});
      return null;
    }
    return {};
  };
  ha.subscribeMessage = (cb,msg) => {
    if (msg.type === 'frontend/subscribe_user_data') { ha.subs.add(cb); setTimeout(()=>cb({value:plain(ha.value)}),0); }
    return Promise.resolve(()=>ha.subs.delete(cb));
  };
  return ha;
}
async function device(ha) {
  const card = new (loadCard({storage:new Map()}).AuraDomu)();
  Object.defineProperty(card,'isConnected',{value:true});
  card.toast = card.queue = card.invalidate = card.applyLang = () => {}; card.config = {}; card.ui.page = 'climate';
  card._hass = {...makeHass({}),callWS:ha.callWS,connection:{subscribeMessage:ha.subscribeMessage},user:{id:'u1',is_admin:true}};
  card.startPrefs(); await tick(10);
  return card;
}
const saved = async card => { for (let i = 0; i < 80; i++) { await tick(25); if (!card.prefsTimer && !card.prefsSaving) break; } await tick(50); };
const styles = kitStyles.map(kitDesign).map(d=>({name:d.name,...d.theme}));

test('A look is saved once for all pages and adds no tab',async()=>{
  const ha = fakeHA(), card = await device(ha), before = plain(ha.value);
  assert.ok(card.useStyle(styles[0])); await saved(card);
  assert.deepEqual(plain(ha.value.own),before.own);
  assert.deepEqual(ha.value.look.all,before.look.all);
  assert.deepEqual(ha.value.look.style.kit,plain(styles[0].kit));
  assert.equal(card.resolveTheme(),'dark');
  const other = await device(ha);
  assert.equal(other.lookPrefs().style.kit.form,styles[0].kit.form);
});

test('Undo returns to the earlier look, removing it to the own colours',async()=>{
  const ha = fakeHA(), card = await device(ha), first = card.useStyle({name:'Clear',tint:'#f5f3ee',accent:'#2f6f5e'});
  assert.equal(card.resolveTheme(),'light');
  const second = card.useStyle(styles[1]); assert.equal(card.resolveTheme(),'dark');
  second(); assert.equal(card.lookPrefs().style.name,'Clear');
  first(); assert.equal(card.lookPrefs().style,undefined);
  card.useStyle(styles[1]); card.useStyle(null); await saved(card);
  assert.equal(ha.value.look.style,undefined);
  assert.deepEqual(ha.value.look.all,{tint:'#d58585'});
});

test('Changing and removing a saved look reaches Home Assistant',async()=>{
  const ha = fakeHA(), card = await device(ha), clear = {name:'Clear',tint:'#f5f3ee',accent:'#2f6f5e'};
  card.useStyle(styles[0]); await saved(card);
  card.useStyle(clear); await saved(card);
  assert.deepEqual(plain(ha.value.look.style),clear);
  card.useStyle(styles[1]); await saved(card);
  assert.deepEqual(Object.keys(ha.value.look.style).sort(),['kit','name','tokens']);
  card.useStyle(null); await saved(card);
  assert.equal(ha.value.look.style,undefined);
  assert.equal(card.lookPrefs().style,undefined);
  assert.deepEqual(ha.value.look.all,{tint:'#d58585'});
});

test('Only known colours and shapes are accepted',async()=>{
  const card = await device(fakeHA());
  for (const bad of [{name:'x'},{name:'x',tint:'red',accent:'#ffffff'},{...styles[0],tokens:{...styles[0].tokens,surface:'url(x)'}},{...styles[0],kit:{...styles[0].kit,base:'#fff;}'}}]) assert.equal(card.useStyle(bad),null);
  assert.equal(card.lookPrefs().style,undefined);
});

test('The drawn tiles stay inside the card',()=>{
  for (const style of styles) {
    const css = pageCSS(style);
    assert.ok(css.includes('.aura[data-form]'));
    assert.doesNotMatch(css,/@import|https?:|<|(^|})\s*(body|html|:root|\*)\s*[{,]/);
  }
});

test('Every rule stays inside the look and the drawings carry no foreign markup',()=>{
  for (const style of styles) {
    const flat = pageCSS(style).replace(/url\([^)]*\)/g,'');
    for (const line of flat.split('\n')) if (/^[.#~\w]/.test(line) && line.includes('{')) assert.ok(line.startsWith('.aura[data-form'),line.slice(0,80));
    for (const [kind,data] of [['dial',{id:'climate.a"<b>',part:.5}],['lamp',{id:'"><b>',on:true}],['window',{level:40}],['blind',{level:40,state:'<b>',exact:false}],['player',{playing:true,title:'<b>',artist:'<b>',art:'"><b>'}]]) {
      assert.ok(!pageArt(style,kind,{...data,page:'home'}).includes('<b>'),kind);
    }
  }
});

test('The built-in templates bring their boxes to every page',async()=>{
  const ha = fakeHA(), card = await device(ha);
  for (const {variant,name,surface,accent} of templates) {
    assert.ok(card.useStyle({name,tint:surface,accent,variant})); await saved(card);
    assert.equal(ha.value.look.style.variant,variant);
  }
  card.useStyle({name:'x',tint:'#141414',accent:'#c8ff3d',variant:'round'});
  assert.equal(card.lookPrefs().style.variant,undefined);
});

test('The cards of the gallery share one height',()=>{
  assert.doesNotMatch(studioCSS,/ad-thumb\.ad-kit \{[^}]*[^-]height/);
});
