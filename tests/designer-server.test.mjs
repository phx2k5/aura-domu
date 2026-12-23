import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {library} from '../src/designer/community/client.mjs';
import {describe,localTitle,parseIndex,support,verify} from '../src/designer/community/index-v2.mjs';
import {templateDesign,templates} from '../src/designer/creator/look.mjs';
import {libraryWords} from '../src/designer/creator/library-words.mjs';
import {locales} from '../src/designer/integration/labels.mjs';

const base = 'https://templates.example/v2/';
function make(n,id=n+1,rev=1) {
  const {body,...facts} = describe(JSON.stringify(templateDesign(templates[n])));
  return {body,entry:{id:'tpl-'+String(id).padStart(6,'0'),rev,area:'standard',type:facts.type,v:facts.v,needs:facts.needs,
    minAura:'0.19.105',title:{en:'Demo',de:'Beispiel'},author:'Aura domu',category:facts.category,inputs:facts.inputs,
    profiles:facts.profiles,license:'CC0-1.0',bytes:Buffer.byteLength(body),
    sri:'sha256-'+createHash('sha256').update(body).digest('base64'),updated:'2026-12-23'}};
}
const index = (rows,generation=1,revoked=[]) => JSON.stringify({indexVersion:2,generation,entries:rows.map(r=>r.entry),revoked});
function server(files) {
  const calls = [];
  return {calls,fetcher:async(url,options)=>{
    calls.push({url,options});
    const file = files[url.slice(base.length)];
    if (file instanceof Error) throw file;
    return new Response(file ?? '',{status:file === undefined ? 404 : 200});
  }};
}

test('The server list and its files are read on request only, without cookies, referrer or own headers',async()=>{
  const row = make(0), {calls,fetcher} = server({'index.json':index([row]),'t/tpl-000001/1.json':row.body});
  const client = library({base,fetcher});
  assert.equal(calls.length,0);
  const [entry] = await client.list();
  assert.equal(await client.file(entry),row.body);
  assert.equal(await client.file(entry),row.body);
  assert.deepEqual(calls.map(c=>c.url),[base+'index.json',base+'t/tpl-000001/1.json']);
  for (const {options} of calls) {
    assert.equal(options.credentials,'omit');
    assert.equal(options.referrerPolicy,'no-referrer');
    assert.equal(options.redirect,'error');
    assert.equal(options.headers,undefined);
  }
  assert.equal(calls[1].options.integrity,entry.sri);
});

test('Wrong addresses, missing, oversized and swapped files end in a clear error',async()=>{
  for (const bad of ['http://templates.example/v2/','https://u:p@templates.example/v2/','https://templates.example/v2','https://templates.example/v2/?a'])
    assert.throws(()=>library({base:bad}));
  const a = make(0), b = make(1);
  await assert.rejects(library({base,fetcher:server({}).fetcher}).list(),/network/);
  await assert.rejects(library({base,fetcher:server({'index.json':new TypeError('x')}).fetcher}).list(),/network/);
  await assert.rejects(library({base,fetcher:server({'index.json':' '.repeat(524289)}).fetcher}).list(),/invalid/);
  const files = {'index.json':index([a]),'t/tpl-000001/1.json':b.body}, client = library({base,fetcher:server(files).fetcher});
  const [entry] = await client.list();
  await assert.rejects(client.file(entry));
  files['t/tpl-000001/1.json'] = a.body;
  assert.equal(await client.file(entry),a.body,'a failed file can be tried again');
});

test('A slow server is given up and closing stops running requests',async()=>{
  const hang = (url,{signal})=>new Promise((_,no)=>signal.addEventListener('abort',()=>no(new DOMException('x','AbortError'))));
  await assert.rejects(library({base,fetcher:hang,timeout:5}).list(),/network/);
  const client = library({base,fetcher:hang}), waiting = assert.rejects(client.list(),/network/);
  client.close();
  await waiting;
  await assert.rejects(client.list(),/closed/);
});

test('The list refuses older states, changed files and false facts',()=>{
  const a = make(0), b = make(1), old = parseIndex(index([a,b],5));
  assert.throws(()=>parseIndex(index([a,b],4),old),/rollback/);
  assert.throws(()=>parseIndex(index([a],6),old),/rollback/);
  assert.equal(parseIndex(index([a],6,['tpl-000002/1']),old).entries.length,1);
  assert.throws(()=>parseIndex(index([a,{entry:{...b.entry,sri:a.entry.sri}}],6),old),/rollback/);
  assert.throws(()=>verify({...a.entry,type:'layout'},a.body),/mismatch/);
  assert.throws(()=>parseIndex(index([{entry:{...a.entry,area:'premium'}}])),'paid templates never belong in the public list');
});

test('Newer templates are recognised and every language explains the request',()=>{
  const {entry} = make(3);
  assert.equal(support(entry,{aura:'0.19.105'}),'ok');
  assert.equal(support(entry,{aura:'0.19.104'}),'version');
  assert.equal(localTitle(entry,'de-AT'),'Beispiel');
  assert.equal(localTitle(entry,'th'),'Demo');
  const texts = locales.map(l=>libraryWords(l));
  for (const w of texts) assert.ok(w.contact.includes('{host}') && /IP/.test(w.contact) && /Home Assistant/.test(w.contact));
  assert.equal(new Set(texts.map(w=>w.contact)).size,locales.length);
});

test('The dashboard passes its own version and never loads the library at the start',()=>{
  const source = readFileSync(new URL('../src/aura-domu.js',import.meta.url),'utf8');
  const version = source.match(/v(\d+\.\d+\.\d+)/)[1];
  assert.ok(source.includes(`aura:'${version}'`));
  assert.equal(source.split('templates.aura-domu.org').length,2);
});
