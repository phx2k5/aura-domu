import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {englishStrings} from '../scripts/i18n.mjs'
import {designWords,designRows} from '../src/designer/creator/design-words.mjs'
import {native,locales,labels} from '../src/designer/integration/labels.mjs'
import {roles,icons,heroes,categories,sections} from '../src/designer/creator/source.mjs'
const root=new URL('../i18n/',import.meta.url)
const keys=['templates','new','fromTab','fromTile','import','export','role','hero','acceptOmissions','localDetails',
  'unsupported','mapping','required','optional','skipped','unassigned','skip','full','locked','localOnly','createdLocally',
  'visibilityError','undo','comfort','entity','community','openFile','checkText','saveCopy','use','delete','review','add-entity','add-media',
  'add-section','json','confirmDelete','preview','name','file','apply','remove','cancel','close','search','category',
  ...Object.keys(roles),...icons,...heroes,...categories,...sections,...Object.keys(native)]

{
  const files=readdirSync(root).filter(f=>/^[a-z]{2}\.json$/.test(f))
  test('Every native locale has a template dictionary',()=>{
    assert.deepEqual([...locales].sort(),['pl','en',...files.map(f=>f.slice(0,2))].sort())
  })
  for(const lang of locales)test('Template labels '+lang,()=>{
    const dict=lang==='pl'?null:lang==='en'?englishStrings():
      JSON.parse(readFileSync(new URL(lang+'.json',root))).strings
    const t=labels(lang,k=>dict?dict[k]:k)
    assert.equal(new Set(['openFile','checkText','saveCopy'].map(t)).size,3)
    for(const k of keys){
      assert.ok(t(k)?.trim() && t(k)!==t('failure'),lang+' '+k)
    }
  })
}
test('validation feedback is distinct from field labels in each locale',()=>{
  for (const locale of locales) {
    const t = labels(locale,x=>x)
    for (const k of ['json','file','name','tabName','section','layout','size','empty','duplicateEntity','icon','full']) {
      assert.notEqual(t('error.'+k),t(k),locale+' '+k)
      assert.notEqual(t('error.'+k),t('failure'),locale+' '+k)
    }
  }
})

test('Designer actions cover the same locales as the Creator',()=>{
  assert.deepEqual(Object.keys(designRows).sort(),[...locales].sort())
  for(const lang of locales) {
    const t=designWords(lang,()=>null)
    for(const key of ['simple','advanced','compare','reset','redo','surface','accent','opacity','board',
      'layout','device','auto','phone','tablet','desktop','wall','move','resize','duplicate','group',
      'wider','narrower','taller','shorter','resetSize','cancelled','limit','hint',
      'unsaved','discard','keepEditing','contrast','fixContrast'])
      assert.ok(t(key)?.trim(),lang+' '+key)
    assert.equal(designRows[lang].split('|').length,33,lang)
  }
})
