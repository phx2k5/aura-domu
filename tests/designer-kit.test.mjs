import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {contrast, fontFaces, inkOn, kitPage, kitTheme, kitTile, options, validateKit} from '../src/designer/kit/kit.mjs';
import {curvePath, levelOf, pictureOf, splitState, standing} from '../src/designer/kit/panel.mjs';
import {kitDesign, kitStyles, kitText} from '../src/designer/kit/styles.mjs';
import {tabOf} from '../src/designer/kit/tab.mjs';
import {parseDesign, serializeDesign, toV1, validateDesign} from '../src/designer/foundation/design.mjs';
import {templateDesign, templates} from '../src/designer/creator/look.mjs';
import {preferred} from '../src/designer/transfer/mapping.mjs';

const [night,aurora] = kitStyles.map(style=>kitTheme(kitDesign(style).theme));
const lamp = {id:'light.a',state:'on',attrs:{brightness:128}};
const tile = (theme,row,data = {},own = {}) => kitTile(theme,{row,name:'Name',state:'On',on:row.state === 'on',...data},own);

test('kit: every style is a valid format 3 design and survives a file', () => {
  assert.deepEqual(kitStyles.map(s=>s.key), ['night','aurora']);
  for (const style of kitStyles) {
    const text = serializeDesign(kitDesign(style));
    assert.deepEqual(parseDesign(text), JSON.parse(text), style.key);
    assert.ok(text.length < 6000);
    for (const lang of ['de','pl','en','fr']) assert.equal(kitText(style.key,lang).length, 2);
  }
});
test('kit: only known names, whole numbers in range and hex colours', () => {
  const kit = {form:'panel',flow:'wide',base:'#000000'};
  validateKit(kit);
  for (const bad of [{form:'x'},{flow:'url(x)'},{base:'red'},{base:'#000;}'},{gap:1.5},{gap:99},{tones:[]},{tones:['#fff']},{css:'a'},{title:'Arial'}])
    assert.throws(()=>validateKit({...kit,...bad}), undefined, JSON.stringify(bad));
  const doc = kitDesign(kitStyles[0]);
  assert.throws(()=>validateDesign({...doc,v:2}));
  assert.throws(()=>validateDesign({...doc,theme:{v:1,tokens:doc.theme.tokens}}));
  const old = templateDesign(templates[0]);
  assert.equal(validateDesign(old).v, 2);
  assert.throws(()=>validateDesign({...old,theme:{...old.theme,kit}}));
  const plain = {...old,v:3,type:'layout'}; delete plain.theme;
  assert.throws(()=>validateDesign(plain));
});
test('kit: names from the home are escaped, controls stay', () => {
  const evil = '<img src=x onerror=1>"', toggle = '<button class="toggle"></button>', dim = '<input class="dim">';
  for (const theme of [night,aurora]) {
    const rows = [lamp,{id:'cover.a',state:'open',attrs:{current_position:40}},{id:'climate.a',state:'heat',attrs:{}},{id:'media_player.a',state:'playing',attrs:{media_title:evil,media_artist:evil}},
      {id:'sensor.a',state:'21',attrs:{device_class:'temperature'}},{id:'switch.a',state:'on',attrs:{}}];
    for (const row of rows) {
      const more = {shade:true,target:21,low:7,high:35,shown:evil,aim:evil,status:[evil],word:evil,room:evil,art:evil,times:[evil]};
      const html = tile(theme,row,{name:evil,state:evil,toggle,dim,more});
      assert.doesNotMatch(html, /<img src=x|onerror=1>"/, row.id);
      assert.match(html, new RegExp(`data-act="details" data-id="${row.id.replace('.','\\.')}"`));
    }
    assert.match(tile(theme,lamp,{toggle,dim}), /class="toggle"[\s\S]*class="dim"/);
    assert.match(kitPage(theme,{title:'<i>',time:'<b>',date:'<u>'},['a','b']), /&lt;u&gt;/);
  }
});
test('kit: pictures follow the device', () => {
  assert.equal(levelOf(lamp), 50); assert.equal(levelOf({id:'light.a',state:'off'}), 0);
  assert.equal(levelOf({id:'cover.a',state:'open',attrs:{current_position:40}}), 40); assert.equal(levelOf({id:'cover.a',state:'closed'}), 0);
  assert.equal(pictureOf({id:'cover.gate',attrs:{}},{shade:false}), 'unit'); assert.equal(pictureOf({id:'sensor.a',attrs:{device_class:'power'}}), 'unit');
  assert.equal(standing({attrs:{icon:'mdi:floor-lamp'}},0), true); assert.equal(standing({attrs:{icon:'mdi:ceiling-light'}},1), true); assert.equal(standing({attrs:{}},0), false);
  assert.deepEqual(splitState('-3,5 °C'), {number:'-3,5',unit:'°C',rest:''}); assert.deepEqual(splitState('An · 35%'), {word:'An',rest:'35%'});
  assert.match(tile(night,lamp), /--lv:50/); assert.match(tile(night,{...lamp,state:'unavailable'},{off:true,on:false}), /data-off="true"/);
  assert.match(tile(aurora,lamp), /data-bright/); assert.doesNotMatch(tile(aurora,lamp,{},{surface:'#112233'}), /data-bright/);
  assert.equal((tile(night,lamp).match(/<article/g) || []).length, 1);
});
test('kit: a curve shows real readings only', () => {
  const now = 1e9*60, at = (h,v)=>({t:now-h*36e5,v});
  assert.equal(curvePath([],24,now), null); assert.equal(curvePath([at(1,20),at(0,21)],24,now), null);
  assert.equal(curvePath([at(20,20),at(19,21),at(18,22)],6,now), null);
  const curve = curvePath([at(24,20),at(12,22),at(0,21),{t:NaN,v:NaN}],24,now);
  assert.match(curve.d, /^M0 [\d.]+C/); assert.equal(curve.end[0], 550);
  for (const v of [5,5,5]) assert.ok(curvePath([at(3,v),at(2,v),at(1,v)],24,now).end[1] > 10);
  const row = {id:'sensor.t',state:'21',attrs:{device_class:'temperature'}};
  assert.doesNotMatch(tile(night,row,{state:'21 °C',more:{curve:[],hours:24,now}}), /p-line/);
  const pair = {row:{id:'sensor.h',state:'50',attrs:{device_class:'humidity'}},state:'50 %',word:'Humidity',curve:[at(3,50),at(2,55),at(1,52)]};
  const both = tile(night,row,{state:'21 °C',more:{curve:[at(3,20),at(2,21),at(1,21)],hours:24,now,pair,word:'Temperature',room:'Bath'}});
  assert.equal(both.match(/p-line/g).length, 2); assert.match(both, /data-id="sensor\.t"[\s\S]*data-id="sensor\.h"/);
});
test('kit: text and marks can be read', () => {
  for (const theme of [night,aurora]) {
    assert.ok(contrast(theme.tokens.surface,inkOn(theme.tokens.surface,theme.tokens.text)) >= 4.5);
    for (const surface of ['#ffffff','#112233','#ffcc00']) {
      const [,ground,text,tone] = /--ground:(#\w+);--text:(#\w+);--tone:(#\w+)/.exec(tile(theme,lamp,{},{surface}));
      assert.equal(ground, surface); assert.ok(contrast(ground,text) >= 4.5); assert.ok(contrast(ground,tone) >= 3);
    }
  }
  for (const tone of night.kit.tones) assert.ok(contrast(night.tokens.surface,tone) >= 4.5);
});
test('kit: a tab takes over look, sizes and order; plain templates stay plain', () => {
  const doc = kitDesign(kitStyles[1]), [first,second] = doc.layout.groups[1].placements;
  first.hidden = true; second.style = {surface:'#112233'}; second.size = {span:2};
  const tab = tabOf(doc);
  assert.equal(tab.document.inputs.length, doc.layout.inputs.length - 1);
  assert.deepEqual(tab.look.sizes[3], {span:2,surface:'#112233'});
  assert.equal(tab.look.kit.form, 'glass');
  assert.deepEqual(tab.document.layout.items.filter(i=>i.type === 'section').map(i=>i.role), ['lighting','media','comfort']);
  for (const template of templates) assert.equal(tabOf(templateDesign(template)).look, null);
  assert.equal(tabOf({kind:'aura-domu-design',v:2,type:'theme',theme:{v:1,tokens:{surface:'#112233'}}}), null);
  const layout = templateDesign(templates[0]); delete layout.theme; layout.type = 'layout';
  assert.ok(toV1(layout)); assert.equal(kitTheme(null), null);
});
test('kit: suggested devices suit their picture', () => {
  const row = (id,attrs,room)=>({id,attrs,room}), card = {row:id=>id === 't' ? row('t',{device_class:'temperature'},'bath') : null};
  assert.equal(preferred(card,{domain:'cover'},[row('gate',{device_class:'gate'}),row('blind',{current_position:5})]).id, 'blind');
  assert.equal(preferred(card,{domain:'light'},[row('a',{}),row('b',{brightness:9})]).id, 'b');
  assert.equal(preferred(card,{domain:'sensor',deviceClass:'humidity'},[row('a',{},'hall'),row('b',{},'bath')],new Set(['t'])).id, 'b');
  assert.equal(preferred(card,{domain:'switch'},[]), null);
});
test('kit: typefaces are local files that ship with the module', () => {
  const urls = [];
  for (const key of new Set([...options.title,...options.text])) fontFaces([key],file=>{ urls.push(file); return './'+file; });
  for (const file of urls) for (const dir of ['src/designer/kit/fonts/','dist/fonts/']) assert.ok(fs.existsSync(new URL('../'+dir+file,import.meta.url)), dir+file);
  assert.equal(new Set(urls).size, fs.readdirSync(new URL('../src/designer/kit/fonts/',import.meta.url)).filter(f=>f.endsWith('.woff2')).length);
});
