// Rysunek w rogu kafelka nie może leżeć pod przyciskami ani tekstem (zgłoszenie: „Zgaś wszystkie” i „Otwórz/Zamknij” na rysunku)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {loadCard} from './harness.mjs';

const rect = (l,t,r,b) => ({left:l,top:t,right:r,bottom:b,width:r - l,height:b - t});

// kafelek 226×220, rysunek 134×94 przy prawym dolnym rogu, skalowany przez --art-k
function scene(button) {
  const {AuraDomu,run} = loadCard();
  run(`document.createRange = () => ({selectNodeContents(){}, getClientRects(){ return []; }})`);
  const props = new Map(), attrs = new Map();
  const art = {
    style:{setProperty:(k,v)=>props.set(k,v), removeProperty:k=>props.delete(k)},
    setAttribute:(k,v)=>attrs.set(k,v), removeAttribute:k=>attrs.delete(k),
    contains:el=>el === art || el === path,
    querySelectorAll:()=>[path],
  };
  const path = {getBoundingClientRect(){ const k = Number(props.get('--art-k') ?? 1); return rect(226 - 134 * k,220 - 94 * k,226,220); }};
  const btn = {tagName:'BUTTON', childNodes:[], parentElement:null, closest:()=>null, matches:sel=>sel.includes('button'), getBoundingClientRect:()=>button};
  const tile = {closest:()=>null, offsetParent:{}, clientWidth:226, clientHeight:220, className:'tile card', textContent:'x', contains:()=>true, querySelectorAll:()=>[btn]};
  art.parentElement = tile;
  btn.parentElement = tile;
  const card = new AuraDomu();
  Object.defineProperty(card,'isConnected',{get:()=>true});
  card.root = {};
  card.shadowRoot = {querySelectorAll:sel=>sel === '.tile > .tile-art' ? [art] : []};
  card.fitArt();
  return {k:props.get('--art-k'), off:attrs.get('data-fit')};
}

test('rysunek zostaje w pełnym rozmiarze, gdy nic go nie zasłania', () => {
  assert.deepEqual(scene(rect(20,40,80,70)), {k:undefined, off:undefined});
});

test('rysunek maleje, gdy przycisk na dole kafelka by na nim leżał', () => {
  assert.deepEqual(scene(rect(20,180,140,214)), {k:'0.55', off:undefined});
});

test('rysunek znika, gdy nawet najmniejszy nie mieści się obok przycisku', () => {
  assert.deepEqual(scene(rect(20,180,200,214)), {k:undefined, off:'off'});
});

test('style: skala rysunku i ukrycie są w CSS, a karta mediów zawija przycisk „Przypnij”', () => {
  const src = fs.readFileSync(new URL('../src/aura-domu.js', import.meta.url), 'utf8');
  assert.ok(src.includes('.tile-art{scale:var(--art-k,1);transform-origin:100% 100%}.tile-art[data-fit=off]{display:none}'));
  assert.ok(src.includes('.media-head{display:flex;flex-wrap:wrap;'));
  assert.ok(src.includes('.media-text{flex:1 1 150px;min-width:0;display:grid;grid-template-columns:minmax(0,1fr)'));
});
