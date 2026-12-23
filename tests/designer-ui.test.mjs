import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {themes,tokens,uiCSS} from '../src/designer/foundation/ui.mjs';
import {studioCSS} from '../src/designer/creator/look.mjs';
import {controls} from '../src/designer/creator/controls.mjs';

const base = new URL('../src/designer/',import.meta.url);
const files = readdirSync(base,{recursive:true}).filter(f=>String(f).endsWith('.mjs'));
const source = f=>readFileSync(new URL(f,base),'utf8');

test('Template screens share one set of values and define every value they use',()=>{
  for (const css of [uiCSS,studioCSS])
    for (const [,name] of css.matchAll(/var\((--ui-[a-z-]+)\)/g)) assert.ok(tokens[name],name);
  const controls = studioCSS.split('\n').filter(l=>!/data-variant|\.ad-hero|\.ad-thumb/.test(l)).join('\n');
  for (const value of Object.values(themes).flatMap(set=>['--ink','--ui-main','--secondary-text-color'].map(k=>set[k])))
    assert.ok(!controls.includes(value),value);
});

test('Light and dark define the same values and stay readable',()=>{
  assert.deepEqual(Object.keys(themes.light),Object.keys(themes.dark));
  for (const [name,set] of Object.entries(themes)) for (const [text,backs] of [
    ['--primary-text-color',['--ui-back','--card-background-color','--soft']],['--secondary-text-color',['--ui-back','--card-background-color']],
    ['--ink',['--ui-back','--card-background-color','--ui-pressed']],['--ui-on-main',['--ui-main']]
  ]) for (const back of backs) {
    const c = [set[text],set[back]].map(x=>x.slice(1).match(/../g).map(h=>parseInt(h,16)).map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4))
      .map(([r,g,b])=>.2126*r+.7152*g+.0722*b).sort((a,b)=>b-a);
    assert.ok((c[0]+.05)/(c[1]+.05) >= 4.5,`${name} ${text} on ${back}`);
  }
});

test('Files, device rows and delete questions have one implementation',()=>{
  const using = text=>files.filter(f=>source(f).includes(text)).map(f=>String(f).replaceAll('\\','/')).sort();
  assert.deepEqual(using('new Blob([text]'),['creator/controls.mjs']);
  assert.deepEqual(using("openPicker('template-input',String(input.id))"),['creator/controls.mjs']);
  assert.deepEqual(using("t('confirmDelete')"),['creator/controls.mjs']);
});

// Just enough of a document for one row.
function page() {
  const make = tag=>({tag,childNodes:[],dataset:{},attributes:{},append(...n){this.childNodes.push(...n);},
    replaceChildren(...n){this.childNodes=n;},setAttribute(k,v){this.attributes[k]=v;},
    addEventListener(type,fn){this[type]=fn;},focus(){page.focused=this;}});
  const root = make('div');
  root.ownerDocument = {createElement:make};
  return root;
}
const input = {id:3,role:'sensor',required:false};
const card = {_hass:{states:{'sensor.a':{state:'unavailable'}}},labelFor:()=>'Window'};

test('A device row names the device, its state and what is still missing',()=>{
  const {deviceRow} = controls(page(),k=>k);
  const row = value=>deviceRow(card,{selected:()=>value,candidates:()=>[{id:'sensor.a'}]},input,{skip(){}});
  assert.equal(row('sensor.a').text,'sensor · optional · Window · sensor.a · offline');
  assert.equal(row(undefined).missing,true);
  assert.equal(row(null).missing,false);
  assert.ok(row(undefined).node.childNodes.some(n=>n.textContent==='skip'));
  assert.ok(!row(null).node.childNodes.some(n=>n.textContent==='skip'));
});

test('Nothing is deleted before the question is confirmed',()=>{
  const root = page(), {element,removeButton} = controls(root,k=>k);
  let removed = 0;
  const row = element('div'), remove = removeButton(row,'Kitchen',()=>{removed++;});
  row.append(element('strong','Kitchen'),remove);
  remove.click();
  assert.equal(row.childNodes[0].textContent,'Kitchen · confirmDelete');
  row.childNodes[2].click();
  assert.equal(row.childNodes[0].textContent,'Kitchen');
  assert.equal(removed,0);
  remove.click();
  row.childNodes[1].click();
  assert.equal(removed,1);
});
