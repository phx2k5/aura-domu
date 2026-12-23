import {validateTemplate} from '../foundation/index.mjs';
import {controls,preview} from './controls.mjs';
import {categories,icons,heroes,sections,roles,placeholder,placement,fromTab,
  personalScope,sameScope,canUsePersonalTabs} from './source.mjs';

export function createCreator({root,card,store,t,useTemplate,exportTemplate,openFile,returnToLibrary,close}) {
  const {element:el,button,field,select,show} = controls(root,t);
  const scope = personalScope(card);
  const error = el('p', '', {role:'alert'});
  const heading = key => el('h2',t(key));
  const guard = action => (...args) => {
    error.textContent = '';
    if (!sameScope(card,scope)) { root.replaceChildren(); close(); return; }
    try { return action(...args); }
    catch (e) {
      const code = e.code || e.message || 'error';
      error.textContent = t('error.'+(code==='size'?'collectionSize':code));
      error.scrollIntoView({block:'nearest'});
    }
  };
  const act = (key,fn,disabled) => button(key,guard(fn),disabled);

  function list() {
    if (returnToLibrary) return returnToLibrary();
    show(heading('templates'),...tabItems());
  }
  function tabItems(openCopy) {
    const rows = store.list().map(entry=>{
      const row = el('div',null,{className:'device-actions'});
      row.append(el('strong',entry.name),el('span',t(entry.document.tab.role)),
        act('edit',()=>edit(entry.document,entry)),
        act('copy',()=>edit(entry.document,null,[],entry.name)),
        act('delete',()=>show(heading('confirmDelete'),el('p',entry.name),error,
          act('delete',()=>{store.remove(entry.id,entry.revision);list();}),act('cancel',list))));
      if (openCopy) {
        const design = el('button','Aura Designer',{type:'button'});
        design.onclick = ()=>openCopy(entry);
        row.append(design);
      }
      if (useTemplate) row.append(act('use',()=>useTemplate(structuredClone(entry.document))));
      if (exportTemplate) row.append(act('export',()=>exportTemplate(entry.document)));
      return row;
    });
    const search = el('input',null,{type:'search',className:'ed-input'});
    search.oninput = () => rows.forEach(row=>{
      row.hidden = !row.firstChild.textContent.toLocaleLowerCase().includes(search.value.toLocaleLowerCase());
    });
    const actions = [act('new',()=>edit({kind:'aura-domu-tab-template',v:1,
      tab:{role:'room',icon:'spark',hero:'none'},inputs:[],layout:{mode:'auto',items:[]}}))];
    const sources = [];
    if (canUsePersonalTabs(card)) for (const [key,tab] of Object.entries(card.ownTabs(true))) {
      const row = el('div',null,{className:'device-actions'});
      row.append(el('b',tab.name || key),act('fromTab',()=>capture(key)),
        act('fromTile',()=>chooseTile(key)));
      sources.push(row);
    }
    if (openFile) actions.push(act('import',openFile));
    if (sources.length) {
      if (openCopy) {
        const capture = el('details');
        capture.append(el('summary',t('fromTab')+' / '+t('fromTile')),...sources);
        actions.push(capture);
      } else actions.push(...sources);
    }
    return [error,...actions,...(rows.length ? [field('search',search)] : []),...rows];
  }

  function chooseTile(key) {
    if (!canUsePersonalTabs(card)) throw new Error('locked');
    const tc = card.tabCustom(key);
    const choices = [];
    let omitted = false;
    for (const group of card.ownLayout(key)) {
      if (group.sep && tc.hide.includes('sep:'+group.sep.id)) continue;
      for (const k of group.keys) {
        if (tc.hide.includes(k)) continue;
        const {entity:id,omission} = placement(card,tc,k);
        if (omission) { omitted = true; continue; }
        const row = el('div',card.labelFor(card.row(id)));
        row.append(act('fromTile',()=>capture(key,k)));
        choices.push(row);
      }
    }
    show(heading('fromTile'),error,...(omitted||!choices.length?[el('p',t('unsupported'))]:[]),...choices,act('cancel',list));
  }

  function capture(key, only) {
    const {document,omissions} = fromTab(card,key,only);
    edit(document,null,omissions);
  }

  function edit(source, entry, omissions = [], initial = '') {
    const draft = structuredClone(source);
    const {inputs,layout,tab} = draft;
    const name = el('input',null,{value:entry?.name || initial,maxLength:80,className:'ed-input'});
    const accepted = el('input',null,{type:'checkbox'});
    const refresh = (index, action) => {
      const used = [...new Set(layout.items.filter(i=>i.type !== 'section').map(i=>i.input))];
      const next = used.map((id,i)=>({...inputs.find(x=>x.id === id),id:i+1}));
      for (const item of layout.items) if (item.type !== 'section') item.input = used.indexOf(item.input)+1;
      inputs.splice(0,inputs.length,...next);
      layout.mode = layout.items.some(i=>i.type === 'section') ? 'sections' : 'auto';
      render(index, action);
    };
    function render(index, action) {
      const view = el('div');
      const redraw = () => view.replaceChildren(
        el('p',[tab.role,tab.icon,tab.hero].map(key=>t(key)).join(' · ')),
        preview(root.ownerDocument,draft,t));
      let target;
      const rows = layout.items.map((item,i)=>{
        const row = el('fieldset');
        row.append(el('legend',t(item.type)+' '+(i+1)));
        if (item.type === 'section') row.append(select('section',sections,item.role,v=>{item.role=v;redraw();}));
        else {
          const input = inputs.find(x=>x.id === item.input);
          const sync = () => {
            layout.items.forEach((other,j)=>{
              if (other.input !== item.input || i === j) return;
              rows[j].querySelector('select').value = input.role;
              rows[j].querySelector('input').checked = input.required;
            });
            redraw();
          };
          const required = el('input',null,{type:'checkbox',checked:input.required});
          required.onchange = guard(()=>{ input.required = required.checked; sync(); });
          const media = layout.items.some(it=>it.input === input.id && it.type === 'media');
          row.append(select('role',media ? ['player'] : Object.keys(roles),input.role,guard(v=>{
            delete input.deviceClass;
            Object.assign(input,placeholder(v,input.required));
            sync();
          })),field('required',required));
        }
        function move(step) {
          layout.items.splice(i+step,0,...layout.items.splice(i,1));
          refresh(i+step,step < 0 ? 'up' : 'down');
        }
        const up = act('up',()=>move(-1),!i);
        const down = act('down',()=>move(1),i===layout.items.length-1);
        const remove = act('remove',()=>{
          layout.items.splice(i,1);
          refresh(Math.min(i,layout.items.length-1),'remove');
        });
        row.append(up,down,remove);
        if (index === i) {
          if (action === 'up') target = up.disabled ? down : up;
          else if (action === 'down') target = down.disabled ? up : down;
          else target = row.querySelector('select');
        }
        return row;
      });
      function add(type) {
        if (type === 'section') layout.items.push({type,role:'overview'});
        else {
          const id = inputs.length+1;
          inputs.push({id,...placeholder(type === 'media' ? 'player' : 'light')});
          layout.items.push({type,input:id});
        }
        refresh(layout.items.length-1,'add');
      }
      const warnings = omissions.length ? [el('p',omissions.map(tKey=>t(tKey)).join(' · ')),
        field('acceptOmissions',accepted)] : [];
      function save(asCopy) {
        if (omissions.length && !accepted.checked) throw new Error('acceptOmissions');
        if (!inputs.length) throw new Error('empty');
        const document = validateTemplate(draft);
        const title = name.value.trim();
        if (!title) throw new Error('name');
        if (entry && !asCopy) store.update(entry.id,entry.revision,{name:title,document});
        else store.create(title,document);
        list();
      }
      redraw();
      const addButtons = ['section','entity','media'].map(type=>act('add-'+type,()=>add(type),
        layout.items.filter(i=>(i.type==='section')===(type==='section')).length >= (type==='section'?20:30)));
      const content = [heading('creator'),error,field('name',name),
        select('category',categories,tab.role,v=>{tab.role=v;redraw();}),
        select('icon',icons,tab.icon,v=>{tab.icon=v;redraw();}),
        select('hero',heroes,tab.hero,v=>{tab.hero=v;redraw();}),...warnings,...rows,
        ...addButtons,
        el('h3',t('preview')),view,act('save',()=>save(false)),
        ...(entry ? [act('copy',()=>save(true))] : []),act('cancel',list)];
      if (!action) return show(...content);
      root.replaceChildren(...content);
      (target || addButtons[1]).focus();
    }
    render();
  }
  return {tabItems,open:guard(list),capture:guard(capture),edit:guard(doc=>edit(validateTemplate(doc)))};
}
