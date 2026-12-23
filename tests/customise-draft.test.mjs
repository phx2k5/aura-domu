// Customise on Home: draft, undo, conflict between two devices and changes waiting for a connection.
import test from 'node:test';
import assert from 'node:assert/strict';
import {loadCard} from './harness.mjs';
import {makeHass} from './fixtures.mjs';

const plain = x => x === undefined ? undefined : JSON.parse(JSON.stringify(x));
const tick = ms => new Promise(r=>setTimeout(r,ms));
const START = {v:1,entities:{},rooms:{},cameras:{},energy:{},ui:{},own:{},_rev:1};
const KEYS = ['lights','climate','energy','security'];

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
function device(ha,storage = new Map(),user = 'u1') {
  const card = new (loadCard({storage}).AuraDomu)();
  Object.defineProperty(card,'isConnected',{value:true});
  card.notes = []; card.toast = text=>card.notes.push(text);
  card.queue = card.invalidate = card.applyLang = () => {}; card.config = {}; card.ui.page = 'home';
  card._hass = {...makeHass({}),callWS:ha.callWS,connection:{subscribeMessage:ha.subscribeMessage},user:{id:user,is_admin:true}};
  card.startPrefs();
  card.edit = () => { card.openDraft('home'); card.tabEdit = 'home'; };
  card.place = (key,anchor,after = false) => card.editTabTile('home','place',key,card.keys(),1,{anchor,after});
  card.keys = () => { const saved = card.tabCustom('home').order; return saved.length ? saved : KEYS; };
  return card;
}
const settle = async (...cards) => { for (let i = 0; i < 80; i++) { await tick(25); if (cards.every(c=>!c.prefsTimer && !c.prefsSaving)) break; } await tick(400); };
const order = ha => plain(ha.value.ui.tab_tiles?.home?.order);

test('Cancel writes nothing, Done writes once',async()=>{
  const ha = fakeHA(), card = device(ha); await tick(10);
  card.edit(); card.place('security','lights'); card.place('energy','lights'); card.editTabTile('home','hide','climate');
  assert.deepEqual(plain(card.tabCustom('home').order),['security','energy','lights','climate']);
  await tick(700); assert.equal(ha.writes,0);
  card.closeDraft();
  assert.equal(card.tabEdit,null); assert.deepEqual(plain(card.tabCustom('home').order),[]);
  card.edit(); card.place('security','lights'); card.finishDraft(); await settle(card);
  assert.equal(ha.writes,1); assert.deepEqual(order(ha),['security','lights','climate','energy']);
});
test('Undo and redo, a new change clears redo, history is limited',()=>{
  const card = device(fakeHA()); card.edit();
  card.place('security','lights'); const first = card.keys(); card.place('energy','security');
  card.draftHistory('undo','redo'); assert.deepEqual(plain(card.keys()),plain(first));
  card.draftHistory('redo','undo'); assert.equal(card.keys()[0],'energy');
  card.draftHistory('undo','redo'); card.editTabTile('home','hide','climate');
  assert.equal(card.layoutDraft.redo.length,0);
  for (let i = 0; i < 60; i++) card.editTabTile('home',i % 2 ? 'show' : 'hide','lights');
  assert.equal(card.layoutDraft.undo.length,50);
});
test('A tile keeps the places of keys that are not on screen',()=>{
  const card = device(fakeHA({...START,ui:{tab_tiles:{home:{order:['lights','gone','climate','energy']}}}}));
  card.store.user = {...card.store.user,ui:{tab_tiles:{home:{order:['lights','gone','climate','energy']}}}}; card.prefsCache = null;
  card.edit(); card.editTabTile('home','place','energy',['lights','climate','energy'],1,{anchor:'lights',after:false});
  assert.deepEqual(plain(card.tabCustom('home').order),['energy','gone','lights','climate']);
});
test('Settings changed while a draft is open are saved without the draft',async()=>{
  const ha = fakeHA(), card = device(ha); await tick(10);
  card.edit(); card.place('security','lights');
  card.setPrefs(p=>{ p.entities['light.x'] = {name:'New'}; }); await settle(card);
  assert.equal(ha.value.entities['light.x'].name,'New'); assert.equal(order(ha),undefined);
  assert.equal(card.keys()[0],'security');
});
test('A draft survives leaving the page and a reload, but not a change of account',async()=>{
  const ha = fakeHA(), storage = new Map(), card = device(ha,storage); await tick(10);
  card.edit(); card.place('security','lights'); card.ui.page = 'settings';
  assert.deepEqual(plain(card.tabCustom('home').order),[]);
  assert.match(card.draftBar(),/draft-resume/);
  const other = device(ha,storage,'u2'); other.ensureStore(); assert.equal(other.layoutDraft,null);
  const again = device(ha,storage); await tick(10); again.tabEdit = 'home';
  assert.equal(again.keys()[0],'security'); again.finishDraft(); await settle(again);
  assert.equal(order(ha)[0],'security'); assert.equal([...storage.keys()].some(k=>k.endsWith(':u1:draft')),false);
});
test('Without a connection the draft stays open',async()=>{
  const ha = fakeHA(), card = device(ha); await tick(10);
  card.edit(); card.place('security','lights'); card._hass = {...card._hass,connected:false}; card.finishDraft();
  assert.equal(card.tabEdit,'home'); assert.equal(card.notes.length,1); assert.equal(ha.writes,0);
  card._hass = {...card._hass,connected:true}; card.finishDraft(); await settle(card);
  assert.equal(order(ha)[0],'security');
});
test('A failed save waits in its own slot and arrives after a reload',async()=>{
  const ha = fakeHA(), storage = new Map(), card = device(ha,storage); await tick(10);
  card.edit(); card.place('security','lights'); ha.offline = true; card.finishDraft(); await settle(card);
  assert.ok([...storage.keys()].some(k=>k.endsWith(':dirty-layout'))); assert.equal([...storage.keys()].some(k=>k.endsWith(':dirty')),false);
  ha.offline = false; ha.subs.clear();
  const again = device(ha,storage); await settle(again);
  assert.equal(order(ha)[0],'security'); assert.equal([...storage.keys()].some(k=>k.endsWith(':dirty-layout')),false);
});
test('Two devices editing different tabs at the same time keep both changes',async()=>{
  const ha = fakeHA(), a = device(ha), b = device(ha); await tick(10);
  a.edit(); a.place('security','lights'); a.finishDraft(); b.editTabTile('climate','hide','x'); await settle(a,b); await settle(a,b);
  assert.equal(order(ha)[0],'security'); assert.deepEqual(plain(ha.value.ui.tab_tiles.climate),{hide:['x']});
  assert.deepEqual(plain(a.prefs().ui.tab_tiles),plain(b.prefs().ui.tab_tiles));
});
test('Order and hidden tiles of Home from two devices are merged',async()=>{
  const ha = fakeHA(), a = device(ha), b = device(ha); await tick(10);
  a.edit(); b.edit(); a.place('security','lights'); b.editTabTile('home','hide','climate');
  a.finishDraft(); await settle(a,b); b.finishDraft(); await settle(a,b);
  assert.deepEqual(plain(ha.value.ui.tab_tiles.home),{order:['security','lights','climate','energy'],hide:['climate']});
});
for (const mine of [true,false]) test(`The same order changed on two devices asks first (${mine ? 'mine' : 'other'})`,async()=>{
  const ha = fakeHA(), a = device(ha), b = device(ha); await tick(10);
  a.edit(); b.edit(); a.place('security','lights'); b.place('energy','lights');
  a.finishDraft(); await settle(a,b); b.finishDraft(); await settle(a,b);
  assert.equal(order(ha)[0],'security'); assert.match(b.draftBar(),/draft-mine/);
  if (mine) b.finishDraft(true); else b.closeDraft();
  await settle(a,b); assert.equal(order(ha)[0],mine ? 'energy' : 'security'); assert.equal(b.layoutDraft,null);
});
test('A conflict found while saving becomes a draft again',async()=>{
  const ha = fakeHA(), a = device(ha), b = device(ha); await tick(10);
  a.edit(); b.edit(); a.place('security','lights'); b.place('energy','lights'); a.finishDraft(); b.finishDraft();
  await settle(a,b); await settle(a,b);
  const asks = [a,b].filter(c=>c.layoutDraft?.conflict); assert.equal(asks.length,1);
  const winner = order(ha)[0]; asks[0].finishDraft(true); await settle(a,b);
  assert.notEqual(order(ha)[0],winner);
});
test('Other tabs still save at once, the last change of the same order wins',async()=>{
  const ha = fakeHA(), a = device(ha), b = device(ha); await tick(10);
  a.editTabTile('climate','up','b',['a','b']); await settle(a,b);
  b.editTabTile('climate','up','a',['b','a']); await settle(a,b);
  assert.deepEqual(plain(ha.value.ui.tab_tiles.climate.order),['a','b']);
});
test('Drop target names a neighbour and a side',()=>{
  const {run} = loadCard(), at = (x,y,key = 'a',wide = false) => plain(run(`tileDropTarget({left:0,top:0,right:300,bottom:200},${JSON.stringify(wide
    ? [{key:'a',left:0,top:0,right:300,bottom:90},{key:'b',left:0,top:100,right:300,bottom:200}]
    : [{key:'a',left:0,top:0,right:90,bottom:90},{key:'b',left:100,top:0,right:190,bottom:90},{key:'c',left:200,top:0,right:290,bottom:90}])},'${key}',${x},${y})`));
  assert.deepEqual(at(180,40),{anchor:'b',after:true,stacked:false}); assert.equal(at(110,40),null,'place it already has');
  assert.equal(at(40,40),null); assert.equal(at(600,40),null,'outside');
  assert.deepEqual(at(50,180,'a',true),{anchor:'b',after:true,stacked:true});
});
