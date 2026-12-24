// A new card never works with an old module from the browser cache.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';

test('Every module loaded on demand carries the fingerprint of its file',()=>{
  const dist = new URL('../dist/',import.meta.url), code = fs.readFileSync(new URL('aura-domu.js',dist),'utf8');
  const loads = [...code.matchAll(/import\('\.\/([a-z]+\.js)([^']*)'\)/g)];
  assert.deepEqual(loads.map(m=>m[1]).sort(),['designer.js','kit.js','looks.js','templates.js']);
  for (const [,file,query] of loads) {
    assert.equal(query,'?v=' + createHash('sha256').update(fs.readFileSync(new URL(file,dist))).digest('hex').slice(0,16),file);
  }
});
