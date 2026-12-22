import test from 'node:test';
import assert from 'node:assert/strict';
import {templates,templateDesign} from '../src/designer/creator/look.mjs';
import {libraryWords} from '../src/designer/creator/library-words.mjs';
import {parseDesign,serializeDesign,toV1} from '../src/designer/foundation/design.mjs';
import {inputPicker} from '../src/designer/transfer/mapping.mjs';
import {locales,labels} from '../src/designer/integration/labels.mjs';

test('Each built-in design is portable and has a separate room-neutral tab layout',()=>{
  assert.equal(templates.length,4);
  for (const template of templates) {
    const doc = templateDesign(template);
    const text = serializeDesign(doc);
    assert.deepEqual(parseDesign(text),doc);
    assert.equal(doc.theme.variant,template.variant);
    assert.equal(doc.layout.tab.role,'room');
    assert.doesNotMatch(text,/entity_id|device_id|area_id|https?:|data:/);
    assert.throws(()=>toV1(doc));
    const tab = toV1({kind:doc.kind,v:2,type:'layout',layout:doc.layout});
    assert.equal(tab.v,1);
    assert.equal(tab.inputs.length,doc.layout.inputs.length);
    assert.ok(tab.inputs.every(i=>!i.required));
  }
});

test('Area suggestions never silently pick another room and are checked again at commit',()=>{
  const rows = [{id:'light.one',room:'office'},{id:'light.two',room:'kitchen'}];
  const card = {_hass:{user:{id:'u'},connection:{},states:Object.fromEntries(rows.map(({id})=>
    [id,{entity_id:id,state:'on'}]))},localKey:()=>1,canEditOwnTabs:()=>true,
    activeSharedDraft:()=>false,sharedArea:()=>false,ownTileReadable:()=>true,getModel:()=>({rows})};
  const inputs = [{id:1,domain:'light',required:true}];
  const automatic = inputPicker(card,inputs,'office');
  assert.equal(automatic.selected(1),'light.one');
  assert.equal(automatic.snapshot()[1].entity_id,'light.one');
  rows[0].room='kitchen';
  assert.throws(()=>automatic.snapshot(),/staleSelection/);
  rows.pop();
  assert.equal(inputPicker(card,inputs,'office').selected(1),undefined);
  assert.equal(inputPicker(card,inputs).selected(1),'light.one');
});

test('Library names and actions are available in all card locales',()=>{
  for (const language of locales) {
    const t = labels(language,x=>x);
    assert.notEqual(t('library'),t('templates'));
    assert.notEqual(t('library'),t('community'));
    assert.ok(Object.values(libraryWords(language)).every(s=>s?.trim()));
  }
});
