import test from 'node:test';
import assert from 'node:assert/strict';
import {backdrops, bestInk, contrast, parseColor, readable} from '../src/designer/creator/contrast.mjs';

const white = [255,255,255], navy = {surface:'#112233'};
test('contrast uses the effective layers and the least favourable unknown backdrop',()=>{
  assert.equal(contrast(white,backdrops([navy,{surface:'#ffffff'}],white)),1);
  assert.ok(contrast(white,backdrops([navy,{surface:'#ffffff',opacity:0}],white)) > 15);
  assert.ok(contrast(white,backdrops([{...navy,opacity:0}],null)) === 1);
  assert.ok(contrast(white,backdrops([navy],null)) > 15);
  assert.equal(Math.round(contrast([0,0,0],[white,white])),21);
});
test('corrections choose readable ink and require a solid surface only when needed',()=>{
  assert.equal(readable({text:white,accent:white},backdrops([navy],white)),null);
  assert.deepEqual(readable({text:white},[white,white]),{ink:'#000000',solid:false,text:true,accent:false});
  assert.deepEqual(readable({text:white,accent:parseColor('#cccccc')},[[0,0,0],white]),
    {ink:null,solid:true,text:true,accent:true});
  for (let n=0; n<256; n++) assert.ok(contrast(parseColor(bestInk([n,n,n])),[[n,n,n],[n,n,n]]) >= 4.5,String(n));
});
test('only opaque browser colours are measured',()=>{
  assert.deepEqual(parseColor('rgb(1, 2, 3)'),[1,2,3]);
  assert.deepEqual(parseColor('color(srgb 1 0 0)'),[255,0,0]);
  assert.equal(parseColor('rgba(1, 2, 3, 0.5)'),null);
  assert.equal(parseColor('url(x)'),null);
});
