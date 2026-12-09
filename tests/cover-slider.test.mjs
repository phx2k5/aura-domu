// #37: the blind position slider was too small to hit on a phone.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {cardWith} from './harness.mjs';
import {garageAndCar} from './fixtures.mjs';

const src = fs.readFileSync(new URL('../src/aura-domu.js', import.meta.url), 'utf8');

test('blind slider has a big thumb and a tall touch area, styled for both engines', () => {
  const css = src.match(/\.cover-pos\{[^}]*\}/)[0];
  assert.match(css, /height:36px/);
  assert.match(css, /touch-action:pan-y/);
  const thumb = src.match(/\.cover-pos::-webkit-slider-thumb\{[^}]*\}/)[0];
  assert.match(thumb, /width:28px;height:28px/);
  assert.match(src, /\.cover-pos::-moz-range-thumb\{[^}]*width:26px;height:26px/);
});

test('blind slider carries its position for the filled part of the track', () => {
  const card = cardWith(garageAndCar());
  const row = card.row('cover.roleta_salon');
  const html = card.blindTile({entity:row.id});
  const m = html.match(/class="cover-pos"[^>]*value="(\d+)" style="--pos:(\d+)"/);
  assert.ok(m, html);
  assert.equal(m[1], m[2]);
});
