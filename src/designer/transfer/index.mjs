import {parseTemplate,serializeTemplate,validateTemplate} from '../foundation/index.mjs';
import {controls,preview} from '../creator/controls.mjs';
import {personalScope,sameScope} from '../creator/source.mjs';
import {mapping,fail} from './mapping.mjs';

export function exportText(document) {
  return serializeTemplate(validateTemplate(document));
}

export async function readFile(file) {
  if (!file) fail('file');
  if (file.size > 32768) fail('size');
  const bytes = await file.arrayBuffer();
  if (bytes.byteLength > 32768) fail('size');
  try { return new TextDecoder('utf-8',{fatal:true}).decode(bytes); }
  catch { fail('encoding'); }
}

export function createTransfer({root,card,store,t,normalize,close,onApplied,back,valid=()=>true}) {
  const {element:el,button,field,show,saveFile,deviceRow} = controls(root,t);
  const scope = personalScope(card);
  let current, epoch = 0;
  const error = el('p','',{role:'alert'});
  const check = () => { if (!valid() || !sameScope(card,scope)) { cancel(); fail('context'); } };
  function cancel() {
    epoch++;
    current?.cancel();
    current = null;
    root.replaceChildren();
    close();
  }
  // Leaving a step returns to the template list when there is one.
  function leave() {
    if (!back) return cancel();
    epoch++;
    current?.cancel();
    current = null;
    back();
  }
  function act(key,fn,disabled) {
    return button(key,async()=>{
      error.textContent = '';
      try { check(); await fn(); }
      catch (e) {
        const code = e.code || 'error';
        error.textContent = t('error.'+(code==='name'?'tabName':code));
        error.scrollIntoView({block:'nearest'});
      }
    },disabled);
  }
  function openFile() {
    check();
    current?.cancel();
    current = null;
    const instance = ++epoch;
    const file = el('input',null,{type:'file',accept:'.json,application/json'});
    const text = el('textarea',null,{className:'ed-input',maxLength:32769});
    const open = act('openFile',async()=>{
      const selected = file.files[0];
      const content = await readFile(selected);
      if (file.files[0] !== selected) return;
      if (instance === epoch) openImport(content);
    },true);
    const checkText = act('checkText',()=>openImport(text.value),true);
    file.onchange = () => { open.disabled = !file.files.length; };
    text.oninput = () => { checkText.disabled = !text.value.trim(); };
    show(el('h2',t('import')),error,field('file',file),open,
      field('json',text),checkText,act('cancel',leave));
  }
  function openImport(text) {
    check();
    if (typeof text !== 'string') fail('format');
    openDocument(parseTemplate(text));
  }
  // One tap: the devices of the home are filled in and the page is there. Places without a device stay out.
  function apply(source,title,area='',look=null) {
    check();
    const next = mapping(card,{...source,inputs:source.inputs.map(input=>({...input,required:false}))},area,t,look);
    try {
      if (!next.target) fail(next.target === false ? 'locked' : 'full');
      if (!next.document.inputs.some(input=>next.selected(input.id))) fail('unassigned');
      const name = (title || '').replace(/[\x00-\x1f]/g,' ').trim().slice(0,24).trim() || t(next.document.tab.role);
      const result = next.commit(name,normalize);
      current?.cancel();
      current = null;
      epoch++;
      onApplied(result,name);
    } finally { next.cancel(); }
  }
  function openDocument(source,title,area='',look=null) {
    check();
    const next = mapping(card,source,area,t,look);
    current?.cancel();
    epoch++;
    current = next;
    error.textContent = '';
    const name = el('input',null,{value:title || t(next.document.tab.role),maxLength:24,className:'ed-input'});
    let confirmed = false;
    function render() {
      check();
      if (current !== next) return;
      const labels = new Map(), rows = [];
      let missing = false;
      for (const input of next.document.inputs) {
        const row = deviceRow(card,next,input,{action:act,skip(){next.choose(input.id,null);render();}});
        missing ||= row.missing;
        labels.set(input.id,row.device);
        rows.push(row);
      }
      const buttons = [];
      if (store) buttons.push(act('saveCopy',()=>{
        store.create(name.value.trim(),next.document);
        error.textContent = t('saved');
      }));
      if (!next.target) buttons.push(el('p',t(next.target === false ? 'locked' : 'full')));
      else buttons.push(act('review',()=>{
        const tab = next.build(name.value);
        const summary = el('ol');
        for (const key of tab.tiles.order) {
          const id = key.slice(key.indexOf(':')+1);
          const title = key.startsWith('sep:') ? tab.tiles.sep.find(s=>s.id===id).name :
            key.startsWith('tile:') ? tab.tiles.special[id].options.entity : id;
          summary.append(el('li',title));
        }
        confirmed = true;
        show(el('h2',t('review')),error,el('p',tab.name+' · '+next.target),
          ...rows.map(row=>el('p',row.text)),
          summary,el('p',t('localOnly')),act('apply',()=>{
            if (!confirmed || current!==next) fail('context');
            const result = next.commit(name.value,normalize);
            confirmed = false;
            current = null;
            epoch++;
            root.replaceChildren();
            onApplied(result);
          }),act('back',()=>{confirmed=false;render();}),act('cancel',leave));
      },missing));
      show(el('h2',t('mapping')),error,field('name',name),...rows.map(row=>row.node),
        preview(root.ownerDocument,next.document,t,labels),...buttons,act('cancel',leave));
    }
    next.options = id => {
      if (confirmed || current!==next || !Number.isInteger(id)) return null;
      return next.picker(id,t('select'),'[data-template-input="'+id+'"]',render);
    };
    render();
  }
  function pickerOptions(id) {
    return sameScope(card,scope) ? current?.options(Number(id)) ?? null : null;
  }
  function download(document) {
    check();
    saveFile(exportText(document),'aura-template.json');
  }
  return {openFile,openImport,openDocument,apply,pickerOptions,download,cancel};
}
