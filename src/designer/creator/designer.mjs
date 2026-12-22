import {controls} from './controls.mjs';
import {bindPreview, inertEntity, previewColors} from './preview.mjs';
import {designWords} from './design-words.mjs';
import {openLocalDesigns} from './local-design.mjs';
import {readFile} from '../transfer/index.mjs';
import {backdrops, bestInk, parseColor, readable} from './contrast.mjs';
import {sections} from './source.mjs';
import {profiles} from '../foundation/design.mjs';
import {bindGestures, columnsFor, layoutCSS, neighbour, profileFor, resizeBy, setSize} from './layout.mjs';

export async function mountDesigner({root,card,context,t,language,store,back,valid}) {
  const local = await openLocalDesigns(card,context);
  const label = designWords(language,t);
  const {element:el,button,field,show} = controls(root,label);
  const error = el('p','',{role:'alert'});
  const heading = () => el('h2','Aura Designer');
  let session, dispose, pick, holdBack, closed = false, busy = false;
  function leave() {
    dispose?.();
    dispose = pick = holdBack = session = null;
    local.clear();
  }
  function run(action) {
    return async()=>{
      if (busy || closed || !valid()) return;
      busy = true;
      error.textContent = '';
      try { await action(); }
      catch { if (!closed) error.textContent = t('failure'); }
      finally { busy = false; }
    };
  }
  // Draft edits are immediate. They must not be lost while an image or a save is pending.
  function act(action) {
    return ()=>{
      if (closed || !valid()) return;
      error.textContent = '';
      try { action(); }
      catch { error.textContent = t('failure'); }
    };
  }
  async function list() {
    leave();
    show(heading(),error,button('back',back));
    const rows = await local.list();
    if (closed || !valid()) return;
    const file = el('input',null,{type:'file',accept:'.json,application/json'});
    const open = button('openFile',run(async()=>{
      const selected = file.files[0];
      const text = await readFile(selected);
      if (!closed && valid() && file.files[0]===selected) edit(local.importText(text),selected.name);
    }),true);
    file.onchange = ()=>{open.disabled = !file.files.length;};
    const items = rows.map(row=>{
      const line = el('div',null,{className:'device-actions'});
      line.append(el('strong',row.name),button('edit',run(async()=>edit(await local.open(row.id),row.name))));
      return line;
    });
    for (const row of store.list()) {
      const line = el('div',null,{className:'device-actions'});
      line.append(el('strong',row.name),button('copy',run(()=>edit(local.importText(JSON.stringify(row.document)),row.name))));
      items.push(line);
    }
    show(heading(),error,field('file',file),open,...items,button('back',back));
  }

  function edit(next,title) {
    if (closed || !valid()) return;
    session = next;
    const source = JSON.parse(session.serialize());
    const name = el('input',null,{value:title.slice(0,80),maxLength:80});
    const editor = el('div'), details = el('div'), board = el('div'), panel = el('div');
    const choices = el('div'), summary = el('ol'), status = el('p','',{role:'status'});
    const saveState = el('p','',{ariaLive:'polite'}), warning = el('div',null,{ariaLive:'polite'});
    let baseline, stored = false;
    const target = el('select'), nodes = new Map();
    const theme = el('option',label('overview'),{value:'theme'});
    target.append(theme);
    if (source.layout) target.append(el('option',label('board'),{value:'board'}));
    function syncTargets(layout) {
      const rows = layout?.groups.flatMap(g=>g.placements) || [];
      const ids = [...target.options].map(o=>o.value).filter(id=>id.startsWith('p'));
      if (ids.join() === rows.map(p=>p.id).join()) return;
      const {value} = target;
      for (const option of [...target.options]) if (option.value.startsWith('p')) option.remove();
      for (const p of rows) {
        const tile = layout.tiles.find(row=>row.id === p.tile);
        target.append(el('option',label(layout.inputs[tile.input-1].role)+' · '+p.id,{value:p.id}));
      }
      target.value = value;
      if (target.selectedIndex < 0) target.value = arranging ? rows[0].id : 'theme';
    }
    const colors = previewColors(board);
    const simple = button('simple',()=>{}), advanced = button('advanced',()=>{});
    const compare = button('compare',()=>{}), undo = button('undo',()=>{});
    const redo = button('redo',()=>{}), reset = button('reset',()=>{});
    const surface = el('input',null,{type:'color'}), accent = el('input',null,{type:'color'});
    const opacity = el('input',null,{type:'range',min:0,max:100});
    const image = el('input',null,{type:'file',accept:'image/jpeg,image/png'});
    const photo = el('img',null,{alt:'',hidden:true});
    const stage = el('div');
    stage.style.cssText='position:relative;isolation:isolate;border-radius:18px;overflow:hidden';
    photo.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-1';
    stage.append(el('style',layoutCSS),photo,board);
    photo.onerror = ()=>{local.release();photo.hidden=true;};
    image.onchange = run(async()=>{
      if (image.files[0]) { await local.setImage(image.files[0]); refresh(); }
    });
    board.style.cssText='min-height:84px;padding:12px;border-radius:18px;background:var(--preview-fill,var(--paper));color:var(--preview-text,inherit)';
    let columns, profile, device = 'auto', arranging = false, resolved = null, shown, gestures;
    const groups = new Map();
    function paint(node,style) {
      const alpha = Math.round((style.opacity ?? 100)*255/100).toString(16).padStart(2,'0');
      colors.fill(node,style.surface ? style.surface+alpha : null);
      colors.accent(node,style.accent ?? null);
      colors.text(node,style.text ?? null);
    }
    function rebuild() {
      gestures.cancel();
      nodes.clear();
      groups.clear();
      board.replaceChildren();
      const inputs = [];
      for (const input of source.layout?.inputs || []) {
        const id = session.inputs.selected(input.id);
        const row = el('div',null,{className:'device-actions'});
        const choose = button('select',()=>card.openPicker('template-input',String(input.id)));
        choose.dataset.templateInput = String(input.id);
        const match = session.inputs.candidates(input).find(r=>r.id===id);
        row.append(el('span',label(input.role)+' · '+(match ? card.labelFor(match) :
          label(id===null?'skipped':'unassigned'))),choose);
        if (!input.required) row.append(button('skip',act(()=>{session.inputs.choose(input.id,null);rebuild();})));
        inputs.push(row);
      }
      choices.replaceChildren(...inputs);
      status.textContent = '';
      refresh();
    }
    function handle(kind, glyph) {
      const node = el('button',null,{type:'button',className:'mini'});
      node.append(el('span',glyph,{ariaHidden:'true'}));
      node.dataset.handle = kind;
      return node;
    }
    function createTile(p) {
      const row = card.row(p.entityId);
      const tile = row && inertEntity(card,row);
      if (!tile) return null;
      const node = el('div',null,{className:'design-tile'}), bar = el('div',null,{className:'design-bar'});
      const grip = handle('move','⠿'), corner = handle('resize','⤡');
      const size = el('span',null,{ariaHidden:'true'});
      node.dataset.placement = p.placementId;
      bar.append(grip,size,corner);
      node.append(tile,bar);
      return {node,grip,corner,size,name:card.labelFor(row)};
    }
    const placements = () => resolved?.groups.flatMap(g=>g.placements) || [];
    // Reconcile by placement id. Existing native tiles stay in the document.
    function arrange() {
      const focused = board.getRootNode().activeElement;
      const held = board.contains(focused) ? focused.closest('[data-placement]')?.dataset.placement : null;
      const all = placements(), rows = [], sectionsShown = [];
      for (const group of resolved?.groups || []) {
        if (!groups.has(group.id)) {
          const node = el('div',null,{className:'design-group'}), grid = el('div',null,{className:'design-grid'});
          node.dataset.group = group.id;
          node.append(el('strong',group.role ? label(group.role) : '',{hidden:!group.role}),grid);
          groups.set(group.id,{node,grid});
        }
        const {node,grid} = groups.get(group.id);
        node.firstChild.textContent = group.role ? label(group.role) : '';
        node.firstChild.hidden = !group.role;
        sectionsShown.push(node);
        const wanted = [];
        for (const p of group.placements) {
          if (!nodes.has(p.placementId)) {
            const tile = createTile(p);
            if (!tile) continue;
            nodes.set(p.placementId,tile);
          }
          const tile = nodes.get(p.placementId);
          const place = tile.name+' · '+(all.indexOf(p)+1)+'/'+all.length;
          setSize(tile.node,p.span,p.rows);
          tile.size.textContent = p.desiredSpan+' × '+p.rows;
          tile.grip.setAttribute('aria-label',label('move')+' · '+place);
          tile.corner.setAttribute('aria-label',label('resize')+' · '+place);
          wanted.push(tile.node);
          rows.push(el('li',tile.name+(p.offline?' · '+label('offline'):'')));
        }
        order(grid,wanted);
      }
      order(board,sectionsShown);
      for (const [id,group] of groups) if (!group.node.isConnected) groups.delete(id);
      for (const [id,tile] of nodes) if (!tile.node.isConnected) nodes.delete(id);
      summary.replaceChildren(...rows);
      if (held && board.getRootNode().activeElement !== focused) {
        const next = nodes.has(held) ? focused : (nodes.get(target.value) || nodes.values().next().value)?.grip;
        next?.focus({preventScroll:true});
      }
    }
    function order(parent, wanted) {
      const keep = new Set(wanted);
      for (const node of [...parent.children]) if (!keep.has(node)) node.remove();
      wanted.forEach((node,i)=>{ if (parent.children[i] !== node) parent.insertBefore(node,parent.children[i] || null); });
    }
    function refresh() {
      gestures.cancel();
      const doc = session.comparing ? source : JSON.parse(session.serialize());
      shown = doc;
      try {
        resolved = doc.layout ? session.view(profile,columns) : null;
        if (status.textContent === label('mapping')) status.textContent = '';
      } catch { resolved = null; status.textContent = label('mapping'); }
      syncTargets(doc.layout);
      arrange();
      paint(board,resolved?.style ?? {...doc.theme?.tokens,...doc.layout?.style});
      for (const p of placements()) if (nodes.has(p.placementId)) paint(nodes.get(p.placementId).node,p.style);
      undo.disabled = !session.canUndo;
      redo.disabled = !session.canRedo;
      const url = local.imageURL();
      photo.hidden = !url;
      if (url && photo.src!==url) photo.src = url;
      if (!url) photo.removeAttribute('src');
      board.toggleAttribute('data-arranging',arranging && !session.comparing);
      showSelection();
      colors.flush();
      checkContrast();
      showSaveState();
    }
    const snapshot = () => ({text:session.serialize(),image:session.image,name:name.value});
    function dirty() {
      if (session.comparing) return !saveState.hasAttribute('data-clean');
      const now = snapshot();
      return Object.keys(now).some(key=>now[key]!==baseline[key]);
    }
    function showSaveState() {
      if (!baseline) return;
      const changed = dirty();
      saveState.toggleAttribute('data-clean',!changed);
      const text = changed ? label('unsaved') : stored ? label('saved') : '';
      if (saveState.textContent!==text) saveState.textContent = text;
    }
    name.oninput = showSaveState;
    // Keep the draft on screen until the user decides. Continue is the safe default.
    function hold(next) {
      if (closed || !valid() || !dirty()) return false;
      gestures.cancel();
      const pending = root.querySelector('[role=alertdialog]');
      if (pending) { pending.querySelector('button').focus(); return true; }
      const focused = board.getRootNode().activeElement;
      const box = el('div',null,{role:'alertdialog',ariaLabel:label('unsaved')});
      box.append(el('strong',label('unsaved')),el('br'),
        button('keepEditing',()=>{
          box.remove();
          (focused?.isConnected && root.contains(focused) ? focused : name).focus();
        }),button('discard',next));
      root.prepend(box);
      box.scrollIntoView({block:'nearest'});
      box.querySelector('button').focus();
      return true;
    }
    holdBack = hold;

    function checkContrast() {
      const issues = [];
      if (shown.theme) {
        const paper = photo.hidden ? parseColor(getComputedStyle(root.closest('dialog') || root).backgroundColor) : null;
        const boardStyle = resolved?.style ?? {...shown.theme.tokens,...shown.layout?.style};
        const add = (id,title,styles,text,accent) => {
          const result = readable({text:parseColor(text),accent:accent && parseColor(accent)},backdrops(styles,paper));
          if (result) issues.push({...result,id,title,surface:styles.findLast(s=>s.surface)?.surface});
        };
        add('board',label('board'),[boardStyle],getComputedStyle(board).color);
        for (const p of placements()) {
          const node = nodes.get(p.placementId)?.node;
          const color = part => node && getComputedStyle(node.querySelector(part) || node).color;
          if (node) add(p.placementId,nodes.get(p.placementId).name,[boardStyle,p.style],
            color('.entity-name'),p.style.accent && color('.entity-icon'));
        }
      }
      const key = JSON.stringify([session.comparing,issues]);
      if (warning.dataset.key===key) return;
      warning.dataset.key = key;
      warning.replaceChildren();
      if (!issues.length) return;
      warning.append(el('p','⚠ '+label('contrast')+' · '+[...new Set(issues.map(i=>i.title))].join(', ')));
      if (session.comparing) return;
      warning.append(button('fixContrast',act(()=>{
        session.restyle(issues.map(({id,ink,solid,text,accent,surface})=>{
          const fill = surface || '#112233', color = ink || bestInk(parseColor(fill));
          return [id,{...(text && {text:color}),...(accent && {accent:color}),...(solid && {surface:fill,opacity:100})}];
        }));
        refresh();
        undo.focus();
      })));
    }
    // Selecting a tile only updates the controls and outlines. The board stays as it is.
    function showSelection() {
      const {theme,layout} = shown, id = target.value;
      const base = theme?.tokens || {}, board = {...base,...layout?.style};
      const own = id.startsWith('p') && layout.groups.flatMap(g=>g.placements).find(p=>p.id===id);
      const selected = id==='theme' ? base : {...board,...(own && own.style)};
      surface.value = selected.surface || '#112233';
      accent.value = selected.accent || '#8fbaff';
      opacity.value = selected.opacity ?? 100;
      for (const input of [surface,accent,opacity]) input.disabled = !theme;
      mark(layout);
    }
    function mark(layout) {
      for (const [id,tile] of nodes) tile.node.toggleAttribute('data-selected',arranging && id===target.value);
      if (!arranging || !layout) return;
      const own = layout.groups.find(g=>g.placements.some(p=>p.id===target.value));
      const used = new Set(layout.groups.map(g=>g.role));
      groupSelect.replaceChildren(
        ...layout.groups.map(g=>el('option',g.role ? label(g.role) : '—',{value:'g:'+g.id})),
        ...sections.filter(role=>!used.has(role)).map(role=>el('option','+ '+label(role),{value:'r:'+role})));
      groupSelect.value = 'g:'+own?.id;
      chosen.textContent = nodes.get(target.value)?.name ?? '';
    }

    const current = id => placements().find(p=>p.placementId===id);
    function select(id) {
      if (target.value===id) return;
      target.value = id;
      showSelection();
    }
    const say = (id,...facts) => {
      status.textContent = [nodes.get(id)?.name,...facts].filter(Boolean).join(' · ');
    };
    function describe(id) {
      const all = placements(), at = all.findIndex(p=>p.placementId===id);
      const group = resolved.groups.find(g=>g.placements.includes(all[at]));
      say(id,(at+1)+'/'+all.length,group.role && label(group.role));
    }
    // Keep the draft and the preview in step even if a limit rejects the change.
    function change(id, action, done) {
      if (closed || !valid() || session.comparing) return;
      if (!current(id)) return;
      let result = false;
      try { result = action(); } catch {}
      if (typeof result==='string') target.value = result;
      refresh();
      if (result) done(typeof result==='string' ? result : id);
      else say(id,label('limit'));
    }
    const sized = id => { const p = current(id); say(id,p.desiredSpan+' × '+p.rows,label(profile)); };
    const moveTo = (id,to) => change(id,()=>!!to && session.move(id,to),describe);
    const resizeTo = (id,size) => change(id,()=>!!size && Object.keys(size).length>0 && session.resize(id,profile,size),sized);
    const nudge = (id,step) => moveTo(id,neighbour(resolved?.groups || [],id,step));
    const grow = (id,x,y) => { if (current(id)) resizeTo(id,resizeBy(current(id),x,y,columns)); };

    gestures = bindGestures(board,{
      placement:id=>!session.comparing && valid() && current(id),
      columns:()=>columns, select, move:moveTo, resize:resizeTo,
      restore(id,cancelled) { refresh(); if (cancelled) say(id,label('cancelled')); }
    });
    board.addEventListener('focusin',e=>{
      const id = e.target.closest('[data-handle]') && e.target.closest('[data-placement]').dataset.placement;
      if (id) select(id);
    });
    board.addEventListener('click',e=>{
      const id = arranging && e.target.closest('[data-placement]')?.dataset.placement;
      if (id) select(id);
    });
    board.addEventListener('keydown',e=>{
      const kind = e.target.closest('[data-handle]')?.dataset.handle;
      const step = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
      if (!kind || !step || e.altKey || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      const id = e.target.closest('[data-placement]').dataset.placement;
      if (kind==='resize' || e.shiftKey) grow(id,...step);
      else nudge(id,step[0]+step[1]);
      nodes.get(id)?.node.scrollIntoView({block:'nearest'});
    });

    const groupSelect = el('select');
    groupSelect.onchange = ()=>{
      const [kind,...rest] = groupSelect.value.split(':'), value = rest.join(':');
      moveTo(target.value,kind==='r' ? {role:value} : {group:value});
    };
    const tools = el('div',null,{className:'device-actions'}), chosen = el('strong');
    tools.append(chosen);
    for (const [key,action] of [
      ['up',id=>nudge(id,-1)],['down',id=>nudge(id,1)],
      ['narrower',id=>grow(id,-1,0)],['wider',id=>grow(id,1,0)],
      ['shorter',id=>grow(id,0,-1)],['taller',id=>grow(id,0,1)],
      ['duplicate',id=>change(id,()=>session.duplicate(id),describe)],
      ['resetSize',id=>change(id,()=>session.resize(id,profile,null),sized)]
    ]) tools.append(button(key,()=>action(target.value)));
    const layoutMode = button('layout',()=>{
      gestures.cancel();
      arranging = !arranging;
      layoutMode.setAttribute('aria-pressed',String(arranging));
      if (arranging) {
        if (!current(target.value) && placements().length) target.value = placements()[0].placementId;
        panel.replaceChildren(tools,field('group',groupSelect),el('p',label('hint')));
      } else panel.replaceChildren();
      refresh();
    });
    layoutMode.setAttribute('aria-pressed','false');
    layoutMode.hidden = !source.layout;
    const devices = el('div',null,{className:'device-actions',role:'group',ariaLabel:label('device'),hidden:!source.layout});
    for (const key of ['auto',...profiles]) {
      const choice = button(key,()=>{
        gestures.cancel();
        device = key;
        for (const node of devices.children) node.setAttribute('aria-pressed',String(node===choice));
        stage.style.maxWidth = {phone:'390px',tablet:'620px'}[key] || '';
        measure();
      });
      choice.setAttribute('aria-pressed',String(key==='auto'));
      devices.append(choice);
    }
    target.onchange = showSelection;
    for (const [key,input] of Object.entries({surface,accent,opacity})) {
      const value = ()=>key==='opacity' ? Number(input.value) : input.value;
      input.oninput = ()=>{
        if (session.comparing) return;
        const node = nodes.get(target.value)?.node || board;
        paint(node,{surface:surface.value,accent:accent.value,opacity:Number(opacity.value)});
      };
      input.onchange = act(()=>{session.style(target.value,key,value());refresh();});
    }
    const unbind = bindPreview({simple,advanced,details,compare,editor,undo,redo,reset,stage},{
      showOriginal(active) {gestures.cancel();session.showOriginal(active);refresh();},
      step(back) {gestures.cancel();session.step(back);refresh();},
      resetSelection() {session.reset(target.value);refresh();}
    });
    const presets = el('div',null,{className:'device-actions'});
    for (const [name,bg,ink] of [['Nordlicht','#101f34','#67e8d0'],['Abendrot','#311e2e','#ffb17a']]) {
      const swatch = el('button',name,{type:'button',className:'mini'});
      swatch.style.cssText='background:'+bg+';color:'+ink+';min-height:44px';
      swatch.onclick = act(()=>{session.preset(bg,ink);refresh();});
      presets.append(swatch);
    }
    details.append(field('select',target),field('surface',surface),field('accent',accent),
      field('opacity',opacity),field('hero',image),button('remove',act(()=>{session.setImage(null);refresh();})));
    const save = copy=>run(async()=>{
      const saved = snapshot();
      await local.save(name.value,copy);
      if (closed || !valid()) return;
      baseline = saved;
      stored = true;
      showSaveState();
    });
    editor.append(devices,layoutMode,undo,redo,panel,field('name',name),choices,simple,advanced,presets,details,reset,
      button('save',save(false)),button('saveCopy',save(true)));
    show(heading(),error,compare,button('back',()=>{ if (!hold(run(list))) run(list)(); }),saveState,status,stage,warning,editor,summary);
    pick = id=>session.inputs.picker(Number(id),label('select'),'[data-template-input="'+Number(id)+'"]',rebuild);
    function measure() {
      if (closed || !valid()) return;
      const n = columnsFor(board.clientWidth-24), next = profileFor(device,view.innerWidth);
      if (n===columns && next===profile) return;
      columns = n;
      profile = next;
      board.style.setProperty('--design-columns',n);
      refresh();
    }
    const view = root.ownerDocument.defaultView;
    const observer = new ResizeObserver(measure);
    view.addEventListener('resize',measure);
    dispose = ()=>{
      view.removeEventListener('resize',measure);
      observer.disconnect();gestures.close();unbind();colors.close();photo.removeAttribute('src');
    };
    measure();
    rebuild();
    baseline = snapshot();
    observer.observe(board);
  }
  return {
    open:run(list),
    hold:next=>holdBack?.(next) ?? false,
    pickerOptions:id=>pick?.(id) ?? null,
    close(){closed=true;leave();local.close();}
  };
}
