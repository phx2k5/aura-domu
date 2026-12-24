import {libraryWords} from './library-words.mjs';
import {controls} from './controls.mjs';
import {bindPreview, inertEntity, previewColors} from './preview.mjs';
import {designWords} from './design-words.mjs';
import {openLocalDesigns} from './local-design.mjs';
import {readFile} from '../transfer/index.mjs';
import {backdrops, bestInk, parseColor, readable} from './contrast.mjs';
import {sections} from './source.mjs';
import {parseDesign, profiles, serializeDesign, toV1} from '../foundation/design.mjs';
import {library} from '../community/client.mjs';
import {localTitle, support} from '../community/index-v2.mjs';
import {accents, artFile, artURL, fills, lookOf, lookWords, looks, studioCSS, templateDesign, templates} from './look.mjs';
import {inputPicker, assign} from '../transfer/mapping.mjs';
import {fontFaces, kitPage, kitTheme, kitTile} from '../kit/kit.mjs';
import {kitCSS} from '../kit/css.mjs';
import {kitDesign, kitStyles, kitText} from '../kit/styles.mjs';
import {tabOf} from '../kit/tab.mjs';
import {bindGestures, columnsFor, layoutCSS, neighbour, profileFor, resizeBy, setSize} from './layout.mjs';

export async function mountDesigner({root,card,context,t,language,online,tabParts,openTab,applyTab,applyStyle,openText,valid}) {
  const local = await openLocalDesigns(card,context);
  const label = designWords(language,t);
  const {element:el,button,field,show,saveFile,removeButton,deviceRow} = controls(root,label);
  const error = el('p','',{role:'alert'});
  const heading = () => el('h2','Aura Designer');
  let session, dispose, pick, holdBack, remote, closed = false, busy = false;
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
  let section = null;
  // The typefaces of the kit come from the files beside this module, for the document the dialog lives in.
  function kitFonts(kit) {
    const keys = [kit.title,kit.text].filter(Boolean), css = fontFaces(keys,file=>card.kitFont(file));
    if (!css || [...document.querySelectorAll('style[data-aura-kit]')].some(node=>node.dataset.auraKit===keys.join())) return;
    const style = el('style',css);
    style.dataset.auraKit = keys.join();
    document.head.append(style);
  }
  const kitWords = () => {
    const at = new Date();
    return {lang:language,title:card.greeting(),...card.kitScenes(),time:new Intl.DateTimeFormat(language,{hour:'2-digit',minute:'2-digit'}).format(at),
      date:new Intl.DateTimeFormat(language,{weekday:'long',day:'numeric',month:'long'}).format(at)};
  };
  function kitNode(theme,sections = []) {
    kitFonts(theme.kit);
    const hold = el('template');
    hold.innerHTML = kitPage(theme,kitWords(),sections);
    for (const node of hold.content.querySelectorAll('[data-act]')) node.removeAttribute('data-act');
    return hold.content.firstElementChild;
  }
  // The same drawn tile as on the finished tab, without its actions.
  const kitPicture = (theme,row,turn,own,pair)=>inertEntity(card,row,data=>kitTile(theme,{...data,more:{...data.more,uid:'d',turn}},own),pair);
  const useTab = (doc,title,area,open = applyTab) => {
    const tab = tabOf(doc);
    return tab && (()=>{
      try { open(tab.document,title().slice(0,24),area(),tab.look); }
      catch (e) {
        if (!e.code) throw e;
        error.textContent = label(e.code);
        error.scrollIntoView({block:'nearest'});
      }
    });
  };
  // The look of a design for the whole dashboard: the drawn tiles of a kit, or the two colours of an older one.
  const useStyle = (doc,title) => {
    const {theme} = doc, {surface,text,accent} = theme?.tokens || {};
    if (!theme || !applyStyle) return null;
    const scene = looks.indexOf(lookOf(doc))-1;
    return ()=>applyStyle(theme.kit ? {name:title(),tokens:kitTheme(theme).tokens,kit:theme.kit} : {name:title(),tint:surface,accent,text},scene);
  };
  const words = {...lookWords(language),...libraryWords(language)};
  const download = document => saveFile(serializeDesign(document),'aura-design.json');
  async function list(next=section) {
    leave();
    let rows = [], failed = false;
    try { rows = await local.list(); }
    catch { failed = true; }
    if (closed || !valid()) return;
    const saved = tabParts(entry=>run(()=>edit(local.importText(JSON.stringify(entry.document)),entry.name))());
    // An empty list helps nobody, so the first visit starts with the ready-made templates.
    next ??= rows.length || saved.rows.length || failed ? 'templates' : 'community';
    section = next;
    const shell = el('div',null,{className:'ad ad-gallery'});
    const nav = el('div',null,{className:'ad-library-nav'});
    for (const key of ['templates','community']) {
      const item = button(key,run(()=>list(key)));
      if (key==='community') item.textContent = words.discover;
      item.setAttribute('aria-pressed',String(section===key));
      nav.append(item);
    }
    shell.append(el('style',studioCSS),el('h2',t('library')),nav,error);
    show(shell);
    if (section==='community') {
      gallery(shell);
      if (online) serverTemplates(shell);
      return;
    }
    if (failed) error.textContent = t('failure');
    const mine = el('div',null,{className:'ad-mine'}), entries = [...saved.rows];
    for (const row of rows) {
      const line = el('div',null,{className:'device-actions'});
      const style = useStyle(row.document,()=>row.name), apply = style || applyTab && useTab(row.document,()=>row.name,()=>'');
      line.append(el('strong',row.name),...(apply ? [el('button',style ? words.everywhere : words.tabOnly,{type:'button',onclick:run(apply)})] : []),button('edit',run(async()=>edit(await local.open(row.id),row.name))),
        button('export',run(()=>download(row.document))),
        removeButton(line,row.name,run(async()=>{await local.remove(row.id,row.revision);await list();})));
      entries.unshift(line);
    }
    const file = el('input',null,{type:'file',accept:'.json,application/json'});
    const open = button('openFile',run(async()=>{
      const selected = file.files[0];
      const text = await readFile(selected);
      if (!closed && valid() && file.files[0]===selected) {
        await openAny(text,selected.name.replace(/\.json$/i,''),()=>file.files[0]===selected);
      }
    }),true);
    file.onchange = ()=>{open.disabled = !file.files.length;};
    const pasted = el('textarea',null,{className:'ed-input',maxLength:32769,rows:5});
    const check = button('checkText',run(()=>openAny(pasted.value,label('room'),()=>true)),true);
    pasted.oninput = ()=>{check.disabled = !pasted.value.trim();};
    const text = el('details');
    text.append(el('summary',label('advanced')),field('json',pasted),check);
    const own = el('details');
    own.append(el('summary',words.ownFile),field('file',file),open,text);
    const [form,...sources] = saved.create;
    form.textContent = words.form;
    const create = el('details'), start = el('div',null,{className:'device-actions'});
    start.append(el('button','Aura Designer',{type:'button',onclick:run(()=>use(templateDesign(templates[0]),label('room')))}),form);
    create.append(el('summary',t('new')),start,...sources);
    if (entries.length > 1) {
      const search = el('input',null,{type:'search'});
      search.oninput = ()=>{
        const query = search.value.toLocaleLowerCase();
        for (const row of entries) row.hidden = !row.querySelector('strong').textContent.toLocaleLowerCase().includes(query);
      };
      mine.append(field('search',search));
    }
    mine.append(saved.error,el('p',entries.length ? words.stored : words.empty),...entries,create,own);
    shell.append(mine);
  }
  // One entry for both formats: a tab template goes on to its devices, a design opens in the editor.
  async function openAny(text,name,current) {
    try {
      let doc;
      try { doc = JSON.parse(text); } catch { throw Object.assign(new Error('json'),{code:'json'}); }
      if (doc?.kind === 'aura-domu-tab-template') return openText(text);
      const next = local.importText(text), source = next.serialize();
      const preset = templates.map(templateDesign).find(design=>serializeDesign(design)===source);
      const image = preset && await artwork(preset);
      if (current()) edit(next,name,image);
    } catch (e) {
      if (!e.code) throw e;
      error.textContent = t('error.'+e.code);
      error.scrollIntoView({block:'nearest'});
    }
  }
  // The preview shows the user's own devices, so it looks like the page they will get.
  function thumbnail({name,doc},area='',again=true) {
    const {tokens={},variant='landscape'} = doc.theme || {}, {surface=looks[0].surface,accent=looks[0].accent,text='#ffffff'} = tokens;
    // Colours alone need something to colour.
    const layout = doc.layout || templateDesign(templates[0]).layout;
    const picker = inputPicker(card,layout.inputs);
    assign(card,picker,layout.inputs,area);
    const tiles = new Map(layout.tiles.map(tile=>[tile.id,tile])), device = profileFor('auto',root.ownerDocument.defaultView.innerWidth);
    const rows = layout.groups.flatMap(g=>g.placements.map(p=>({...p,group:g}))).filter(p=>!p.hidden).flatMap(p=>{
      const tile = tiles.get(p.tile), input = layout.inputs[tile.input-1];
      const row = picker.candidates(input).find(r=>r.id===picker.selected(input.id));
      const {span=tile.type==='media' ? 2 : 1,rows:high=1} = {...p.size,...p.profiles?.[device]};
      return row ? [{row,span,high,group:p.group,own:p.style,style:{surface,accent,text,...layout.style,...p.style}}] : [];
    });
    picker.cancel();
    const box = el('div',null,{className:'ad-thumb',inert:true,ariaHidden:'true'}), frame = el('div',null,{className:'ad-frame'});
    box.style.setProperty('--thumb',surface);
    box.style.setProperty('--thumb-text',text);
    frame.dataset.variant = variant;
    const photo = el('img',null,{alt:'',src:artURL(lookOf(doc) || looks[0])});
    const hero = heroNode(photo,name);
    hero.node.style.setProperty('--orb',accent);
    hero.update(rows.map(({row})=>row.id));
    const board = el('div',null,{className:'ad-board'}), group = el('div',null,{className:'design-group'}), grid = el('div',null,{className:'design-grid'});
    const colors = previewColors(board);
    board.style.cssText = 'color:var(--thumb-text);--design-columns:2';
    // More rows than this never fit into the picture.
    if (doc.theme?.kit) {
      const theme = kitTheme(doc.theme), groups = new Map();
      let lamps = 0;
      const pairs = theme.kit.flow==='wide' ? card.kitPairs(rows.map(({row})=>'ent:'+row.id)) : new Map(), paired = new Set(pairs.values());
      for (const {row,span,high,group,own} of rows.slice(0,12)) {
        if (paired.has(row)) continue;
        const tile = kitPicture(theme,row,row.domain==='light' ? lamps++ : 0,{...own,span,rows:high},pairs.get('ent:'+row.id));
        if (tile) groups.set(group,(groups.get(group) || '')+tile.outerHTML);
      }
      const page = kitNode(theme,[...groups].map(([g,tiles])=>`<section class="kit-group">${g.role ? `<h3 class="kit-sep">${t(g.role)}</h3>` : ''}<div class="kit-grid">${tiles}</div></section>`));
      box.classList.add('ad-kit');
      box.append(el('style',kitCSS),page);
      // The curves need the history of the home, which arrives a moment later.
      if (again) void card.kitHistory(rows.map(({row})=>row)).then(loaded=>{ if (loaded && box.isConnected) box.replaceChildren(...thumbnail({name,doc},area,false).childNodes); });
      colors.close();
      return box;
    }
    for (const {row,span,high,style} of rows.slice(0,8)) {
      const tile = inertEntity(card,row);
      if (!tile) continue;
      const node = el('div',null,{className:'design-tile'});
      setSize(node,Math.min(2,span),high);
      tile.style.setProperty('--accent',style.accent);
      tile.style.setProperty('--preview-fill',style.surface);
      tile.style.setProperty('--preview-text',style.text);
      node.append(tile);
      grid.append(node);
    }
    colors.close();
    group.append(grid);
    board.append(group);
    frame.append(hero.node,el('style',layoutCSS),board);
    box.append(frame);
    return box;
  }
  // One card for every template, whether it is built in or comes from the server.
  function templateCard(template) {
    const {doc} = template, inputs = doc.layout?.inputs || [];
    const rooms = inputs.length ? (card.getModel().rooms || []).filter(r=>r.id && r.name) : [];
    const item = el('article',null,{className:'ad-card'});
    const preview = el('div');
    preview.append(thumbnail(template));
    const options = el('details');
    const room = el('select');
    room.append(el('option',label('all'),{value:''}));
    for (const r of rooms) room.append(el('option',r.name,{value:r.id}));
    const name = el('input',null,{value:template.name,maxLength:80});
    room.onchange = act(()=>{
      name.value = room.value ? room.selectedOptions[0].textContent.slice(0,80) : template.name;
      preview.replaceChildren(thumbnail(template,room.value));
    });
    const controls = el('div',null,{className:'device-actions'});
    const title = ()=>name.value.trim() || template.name;
    const save = button('saveCopy',run(async()=>{
      const next = local.importText(serializeDesign(doc));
      const image = await artwork(doc);
      if (closed || !valid()) return;
      if (image) next.setImage(image);
      await local.save(title(),true);
      if (!closed && valid()) await list('templates');
    }));
    controls.append(el('button',words.editDesign,{type:'button',onclick:run(()=>use(doc,title(),room.value))}),
      save,el('button',words.download,{type:'button',onclick:run(()=>download(doc))}));
    options.append(el('summary',label('more')));
    if (inputs.length) options.append(field('room',room));
    options.append(field('name',name),controls);
    // The page is one tap away. Who wants to pick the devices first finds that under the options.
    const tab = applyTab && useTab(doc,title,()=>room.value);
    const style = useStyle(doc,title), first = style || tab;
    const take = first && el('button',style ? words.everywhere : words.tabOnly,{type:'button',className:'ad-take',onclick:run(first)});
    if (tab && style) controls.append(el('button',words.tabOnly,{type:'button',onclick:run(tab)}));
    if (tab) controls.append(button('mapping',run(useTab(doc,title,()=>room.value,openTab))));
    options.ontoggle = ()=>{
      if (!options.open) return;
      for (const other of root.querySelectorAll('.ad-card>details[open]')) if (other!==options) other.open=false;
      options.scrollIntoView({block:'nearest'});
    };
    preview.onclick = ()=>{ if (take) take.click(); else options.open=!options.open; };
    item.append(preview,el('h3',template.name),el('p',template.text),...(style && !doc.theme.kit && template.text !== words.themeOnly ? [el('p',words.themeOnly)] : []),...(take ? [take] : []),options);
    return item;
  }
  function gallery(shell) {
    shell.append(el('p',words.styleNote));
    if (applyStyle && card.lookPrefs().style) {
      const off = el('div',null,{className:'device-actions ad-off'});
      off.append(el('strong',card.lookPrefs().style.name),button('unstyle',run(()=>applyStyle(null))));
      shell.append(off);
    }
    for (const template of templates)
      shell.append(templateCard({name:template.name,text:words.texts[template.variant],doc:templateDesign(template)}));
    for (const style of kitStyles) {
      const [name,text] = kitText(style.key,language);
      shell.append(templateCard({name,text,doc:kitDesign(style)}));
    }
  }
  // Templates from the website. Nothing is requested before the user asks for them.
  function serverTemplates(shell) {
    remote ??= library(online);
    const box = el('section',null,{className:'ad-online'}), status = el('p','',{role:'status'});
    const facts = {theme:words.themeOnly,layout:words.layoutOnly,complete:''};
    let shown = [];
    const clear = ()=>{ for (const node of shown) node.remove(); shown = []; };
    async function fill(slot,entry,name) {
      const text = [entry.area==='standard' ? words.official : t('community')+' · '+entry.author,facts[entry.type]].filter(Boolean).join(' · ');
      try {
        if (support(entry,{aura:online.aura})!=='ok') throw Error('incompatible');
        const doc = parseDesign(await remote.file(entry));
        if (!closed && valid() && slot.isConnected) slot.replaceWith(shown[shown.indexOf(slot)] = templateCard({name,text,doc}));
      } catch (e) {
        if (closed || !slot.isConnected) return;
        slot.replaceChildren(el('div',null,{className:'ad-wait'}),el('h3',name),el('p',text),
          el('p',t(['network','checksum','incompatible'].includes(e.message) ? e.message : 'failure')));
      }
    }
    function draw(entries,count) {
      clear();
      for (const {entry,name} of entries.slice(0,count)) {
        const slot = el('article',null,{className:'ad-card'});
        slot.append(el('div',null,{className:'ad-wait'}),el('h3',name));
        shown.push(slot);
        shell.append(slot);
        fill(slot,entry,name);
      }
      if (entries.length>count) {
        const more = button('more',()=>draw(entries,count+12));
        shown.push(more);
        shell.append(more);
      }
      status.textContent = entries.length ? '' : t('empty');
    }
    const open = el('button',words.load,{type:'button',className:'mini',onclick:run(async()=>{
      open.disabled = true;
      status.textContent = '…';
      try {
        const entries = (await remote.list()).map(entry=>({entry,name:localTitle(entry,language)}));
        if (closed || !valid() || !box.isConnected) return;
        const search = el('input',null,{type:'search',maxLength:80,placeholder:t('search'),ariaLabel:t('search')});
        search.oninput = ()=>{
          const query = search.value.trim().toLocaleLowerCase();
          draw(entries.filter(({entry,name})=>(name+' '+entry.author).toLocaleLowerCase().includes(query)),12);
        };
        if (entries.length>6) open.replaceWith(search);
        else open.remove();
        draw(entries,12);
      } catch (e) {
        if (closed || !box.isConnected) return;
        open.disabled = false;
        status.textContent = t(e.message==='network' ? 'network' : 'failure');
      }
    })});
    box.append(el('h3',words.online),el('p',words.contact.replace('{host}',remote.host)),open,status);
    shell.append(box);
  }
  async function artwork(doc) {
    const look = lookOf(doc);
    return look ? local.prepareImage(await artFile(root.ownerDocument,look)) : null;
  }
  async function use(doc,title,area='') {
    const next = local.importText(serializeDesign(doc));
    if (doc.layout) assign(card,next.inputs,doc.layout.inputs,area);
    const picture = await artwork(doc);
    if (!closed && valid()) edit(next,title,picture);
  }
  function heroNode(photo,title) {
    const words = lookWords(language), now = new Date();
    const node = el('div',null,{className:'ad-hero'}), heading = el('strong',title);
    const time = el('time'), greet = el('span',null,{className:'ad-greet'}), chips = el('span',null,{className:'ad-chips'});
    node.append(photo,el('small',new Intl.DateTimeFormat(language,{weekday:'long',day:'numeric',month:'long'}).format(now)),
      heading,time,greet,chips,el('span',null,{className:'ad-orb'}));
    return {node,heading,update(entities){
      const at = new Date(), hour = at.getHours();
      time.textContent = new Intl.DateTimeFormat(language,{hour:'2-digit',minute:'2-digit'}).format(at);
      greet.textContent = (hour<11 ? words.morning : hour<18 ? words.day : words.evening);
      chips.replaceChildren(...entities.flatMap(id=>{
        const state = card._hass.states[id];
        const unit = state?.attributes?.unit_of_measurement;
        return id.startsWith('sensor.') && unit && Number.isFinite(Number(state.state)) ?
          [el('span',new Intl.NumberFormat(language).format(Number(state.state))+' '+unit)] : [];
      }));
    }};
  }

  function edit(next,title,picture) {
    if (closed || !valid()) return;
    session = next;
    if (picture) session.setImage(picture);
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
      if (target.selectedIndex < 0) target.value = arranging ? rows.find(p=>!p.hidden).id : 'theme';
    }
    const colors = previewColors(board);
    const advanced = button('advanced',()=>{});
    const compare = button('compare',()=>{}), undo = button('undo',()=>{});
    const redo = button('redo',()=>{}), reset = button('reset',()=>{});
    const surface = el('input',null,{type:'color'}), accent = el('input',null,{type:'color'});
    const opacity = el('input',null,{type:'range',min:0,max:100});
    const image = el('input',null,{type:'file',accept:'image/jpeg,image/png'});
    const photo = el('img',null,{alt:''});
    const calm = artURL(looks[0]);
    const stage = el('div');
    stage.style.cssText='position:relative;isolation:isolate;border-radius:18px;overflow:hidden';
    stage.append(el('style',layoutCSS),board);
    photo.onerror = ()=>{if (photo.src.startsWith('blob:')) {local.release();photo.src=calm;}};
    image.onchange = run(async()=>{
      if (image.files[0]) { await local.setImage(image.files[0]); refresh(); }
    });
    board.style.cssText='min-height:84px;padding:12px;background:var(--preview-fill,var(--preview-base));color:var(--preview-text,inherit)';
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
        inputs.push(deviceRow(card,session.inputs,input,
          {skip:act(()=>{session.inputs.choose(input.id,null);rebuild();})}).node);
      }
      choices.replaceChildren(...inputs);
      status.textContent = '';
      refresh();
      afterRebuild();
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
    // With a kit the page itself is the picture: its frame, its head and one drawn tile per device.
    let kitted = null;
    function paintKit() {
      const theme = kitTheme(shown.theme);
      let lamps = 0;
      hero.node.hidden = !!theme;
      if (kitted) { kitted.head?.remove(); for (const name of kitted.names) frame.removeAttribute(name); frame.className='ad-frame'; }
      if (!theme && !kitted) return;
      if (theme) {
        const page = kitNode(theme), head = page.querySelector('.kit-head');
        for (const {name,value} of page.attributes) if (name!=='class') frame.setAttribute(name,value);
        frame.className = 'ad-frame kit';
        if (head) frame.prepend(head);
        kitted = {head,names:[...page.attributes].map(a=>a.name).filter(n=>n!=='class')};
      } else kitted = null;
      for (const {grid} of groups.values()) grid.classList.toggle('kit-grid',!!theme);
      const own = new Map((shown.layout?.groups || []).flatMap(g=>g.placements).map(p=>[p.id,p.style]));
      for (const p of placements()) {
        const slot = nodes.get(p.placementId), row = slot && card.row(p.entityId);
        const tile = row && (theme ? kitPicture(theme,row,row.domain==='light' ? lamps++ : 0,{...own.get(p.placementId),span:p.span,rows:p.rows}) : inertEntity(card,row));
        if (tile) slot.node.firstChild.replaceWith(tile);
        // The look decides how wide a tile is until its handle is pulled.
        if (tile && theme) slot.node.style.gridColumn = '';
      }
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
      paintKit();
      undo.disabled = !session.canUndo;
      redo.disabled = !session.canRedo;
      const url = local.imageURL();
      if (photo.getAttribute('src')!==(url || calm)) photo.src = url || calm;
      const theme = shown.theme?.tokens;
      for (const [i,look] of looks.entries())
        lookGrid.children[i]?.setAttribute('aria-pressed',String(theme?.surface===look.surface && theme?.accent===look.accent));
      const variant = shown.theme?.kit ? kitStyles.find(k=>JSON.stringify(k.kit)===JSON.stringify(shown.theme.kit))?.key || 'kit' : shown.theme?.variant || 'landscape';
      frame.dataset.variant = variant;
      hero.node.style.setProperty('--orb',theme?.accent || '#f0a080');
      frame.style.setProperty('--hero-fill',theme?.surface || '#f5f3ee');
      hero.node.style.setProperty('--hero-text',theme?.text || '#1d1d1b');
      hero.update(placements().map(p=>p.entityId));
      for (const choice of styles.children) choice.setAttribute('aria-pressed',String(choice.dataset.variant===variant));
      lookGrid.hidden = readyTitle.hidden = backgrounds.hidden = variant!=='landscape';
      swatches.hidden = variant==='landscape' && root.ownerDocument.defaultView.innerWidth<=800;
      for (const swatch of swatches.children) {
        swatch.disabled = !theme;
        swatch.setAttribute('aria-pressed',String(theme?.accent===swatch.dataset.accent));
      }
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
      if (shown.theme && !shown.theme.kit) {
        // A local image lies behind the dashboard, so its colour is unknown.
        const pictured = (shown.theme.variant || 'landscape')==='landscape';
        const paper = pictured && local.imageURL() ? null : parseColor(getComputedStyle(root.closest('dialog') || root).backgroundColor);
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
      for (const [id,tile] of nodes) tile.node.toggleAttribute('data-selected',(arranging || shownTab==='tiles') && id===target.value);
      showQuick();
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
      const id = (arranging || shownTab==='tiles') && e.target.closest('[data-placement]')?.dataset.placement;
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
        layoutMore.replaceChildren(el('summary',words.tools),tools,field('group',groupSelect),el('p',label('hint')));
        panel.replaceChildren(layoutTools,layoutMore);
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
    let shownTab = 'looks', afterRebuild = ()=>{}, showQuick = ()=>{};
    for (const [key,input] of Object.entries({surface,accent,opacity})) {
      const value = ()=>key==='opacity' ? Number(input.value) : input.value;
      input.oninput = ()=>{
        if (session.comparing) return;
        const node = nodes.get(target.value)?.node || board;
        paint(node,{surface:surface.value,accent:accent.value,opacity:Number(opacity.value)});
      };
      input.onchange = act(()=>{session.style(target.value,key,value());refresh();});
    }
    const unbind = bindPreview({advanced,details,compare,editor,undo,redo,reset,stage},{
      showOriginal(active) {gestures.cancel();session.showOriginal(active);refresh();},
      step(back) {gestures.cancel();session.step(back);refresh();},
      resetSelection() {session.reset(target.value);refresh();}
    });
    const words = lookWords(language);
    const hero = heroNode(photo,name.value), heroTitle = hero.heading, frame = el('div',null,{className:'ad-frame'});
    const styles = el('div',null,{className:'ad-styles'}), readyTitle = el('h4',words.ready);
    // Looks are ready once their landscapes are local images; then a click is one history step.
    const lookGrid = el('div',null,{className:'ad-looks'}), images = new Map();
    const swatches = el('div',null,{className:'ad-accents'});
    for (const look of looks) {
      const choice = el('button',look.name,{type:'button',disabled:true});
      choice.style.backgroundImage = 'url("'+artURL(look)+'")';
      choice.onclick = act(()=>{session.preset(look.surface,look.accent,images.get(look),{variant:'landscape'});refresh();});
      lookGrid.append(choice);
    }
    async function prepareLooks() {
      for (const [i,look] of looks.entries()) {
        try { images.set(look,look.colors ? await local.prepareImage(await artFile(root.ownerDocument,look)) : null); }
        catch { if (closed || !valid()) return; images.set(look,null); }
        if (closed || !valid() || session!==next) return;
        lookGrid.children[i].disabled = false;
      }
    }
    for (const template of templates) {
      const choice = el('button',template.name,{type:'button'});
      choice.dataset.variant = template.variant;
      choice.onclick = act(()=>{
        const look = looks[template.look];
        session.preset(template.surface,template.accent,look ? images.get(look) ?? session.image : session.image,
          {text:template.text,variant:template.variant});
        refresh();
      });
      styles.append(choice);
    }
    for (const style of kitStyles) {
      const choice = el('button',kitText(style.key,language)[0],{type:'button'});
      choice.dataset.variant = style.key;
      choice.onclick = act(()=>{session.preset(style.surface,style.accent,session.image,{text:style.text,kit:style.kit});refresh();});
      styles.append(choice);
    }
    for (const color of accents) {
      const swatch = el('button',null,{type:'button',ariaLabel:color});
      swatch.style.background = color;
      swatch.dataset.accent = color;
      swatch.onclick = act(()=>{session.style('theme','accent',color);refresh();});
      swatches.append(swatch);
    }
    details.append(field('select',target),field('surface',surface),field('accent',accent),
      field('opacity',opacity),button('remove',act(()=>{session.setImage(null);refresh();})));
    const save = copy=>run(async()=>{
      const saved = snapshot();
      await local.save(name.value,copy);
      if (closed || !valid()) return;
      baseline = saved;
      stored = true;
      showSaveState();
    });
    frame.append(hero.node,stage);
    const lookPane = el('div'), tilePane = el('div',null,{hidden:true}), devicePane = el('div');
    const ownImage = el('button',words.own,{type:'button'});
    ownImage.onclick = ()=>image.click();
    const backgrounds = el('div',null,{className:'device-actions'});
    backgrounds.append(ownImage);
    const lookMore = el('div');
    lookMore.append(backgrounds,reset);
    lookPane.append(el('h4',words.style),styles,readyTitle,lookGrid,el('h4',label('accent')),swatches);

    // Tiles: tap one, then two plain actions.
    const tileTools = el('div',null,{className:'ad-quick'}), tileName = el('strong'), tileHint = el('p',words.tap,{className:'ad-hint'});
    const quick = (key,action,parent) => {
      const node = el('button',words[key] ?? label(key),{type:'button'});
      node.onclick = act(action);
      parent.append(node);
      return node;
    };
    tileTools.append(tileName);
    quick('other',()=>{
      const layout = shown.layout, placed = layout.groups.flatMap(g=>g.placements).find(p=>p.id===target.value);
      card.openPicker('template-input',String(layout.tiles.find(t=>t.id===placed.tile).input));
    },tileTools);
    quick('hide',()=>{
      const id = target.value;
      try { session.hide(id); } catch { status.textContent = label('limit'); return; }
      target.value = 'theme';
      refresh();
    },tileTools);
    // Colours of the tapped tile: symbol colour and tile background, each one step.
    const tileColors = el('div'), tileAccents = el('div',null,{className:'ad-accents'}), tileFills = el('div',null,{className:'ad-accents'});
    const dot = (parent,color,title,action) => {
      const node = el('button',null,{type:'button',ariaLabel:title+' '+color});
      node.style.background = color;
      node.dataset.color = color;
      node.onclick = act(()=>{action();refresh();});
      parent.append(node);
    };
    for (const color of accents) dot(tileAccents,color,words.symbol,()=>session.style(target.value,'accent',color));
    for (const color of fills)
      dot(tileFills,color,words.fill,()=>session.restyle([[target.value,{surface:color,text:bestInk(parseColor(color)),opacity:100}]]));
    const plain = el('button',words.plain,{type:'button'});
    plain.onclick = act(()=>{session.reset(target.value);refresh();});
    tileColors.append(el('p',words.symbol,{className:'ad-hint'}),tileAccents,el('p',words.fill,{className:'ad-hint'}),tileFills,plain);
    const unhide = el('button',words.unhide,{type:'button'});
    unhide.onclick = act(()=>{session.unhide();refresh();});
    const allDevices = el('details',null,{open:root.ownerDocument.defaultView.innerWidth>800});
    allDevices.append(el('summary',words.all));
    tilePane.append(tileTools,tileColors,tileHint,unhide,allDevices);

    // Layout: up, down and three sizes.
    const layoutTools = el('div',null,{className:'ad-quick'}), layoutName = el('strong');
    layoutTools.append(layoutName);
    for (const [key,step] of [['up',-1],['down',1]]) quick(key,()=>nudge(target.value,step),layoutTools).dataset.move = key;
    const sizes = [['small',1,1],['wide',2,1],['big',2,2]].map(([key,span,rows])=>{
      const node = quick(key,()=>resizeTo(target.value,{span:Math.min(span,columns),rows}),layoutTools);
      node.dataset.size = span+'x'+rows;
      return node;
    });
    const layoutMore = el('details',null,{open:root.ownerDocument.defaultView.innerWidth>800});
    showQuick = ()=>{
      const placed = current(target.value);
      tileTools.hidden = layoutTools.hidden = !placed;
      tileColors.hidden = !placed || !shown.theme;
      const own = placed && shown.layout.groups.flatMap(g=>g.placements).find(p=>p.id===placed.placementId)?.style;
      for (const [row,key] of [[tileAccents,'accent'],[tileFills,'surface']])
        for (const node of row.children) node.setAttribute('aria-pressed',String(own?.[key]===node.dataset.color));
      plain.disabled = !own;
      tileHint.hidden = !!placed;
      tileName.textContent = layoutName.textContent = nodes.get(target.value)?.name ?? '';
      for (const node of sizes) {
        node.setAttribute('aria-pressed',String(!!placed && node.dataset.size===placed.desiredSpan+'x'+placed.rows));
        node.disabled = node.dataset.size==='1x1' && placed?.type==='media';
      }
      unhide.hidden = !shown.layout?.groups.some(g=>g.placements.some(p=>p.hidden));
    };
    const tiles = el('button',words.tiles,{type:'button'}), lookTab = el('button',words.looks,{type:'button'});
    const tabs = el('div',null,{className:'ad-tabs'});
    tabs.append(lookTab,tiles,layoutMode);
    function tab(key) {
      if (key!=='layout' && arranging) layoutMode.click();
      shownTab = key;
      lookTab.setAttribute('aria-pressed',String(key==='looks'));
      tiles.setAttribute('aria-pressed',String(key==='tiles'));
      lookPane.hidden = lookMore.hidden = key!=='looks';
      tilePane.hidden = key!=='tiles';
      devicePane.hidden = false;
      // Open questions stay visible; once every device is chosen they live with the tiles.
      const open = (source.layout?.inputs || []).some(i=>session.inputs.selected(i.id)===undefined);
      if (open) devicePane.append(choices);
      else allDevices.append(choices);
      showSelection();
    }
    afterRebuild = ()=>tab(shownTab);
    lookTab.onclick = ()=>tab('looks');
    tiles.onclick = ()=>tab('tiles');
    layoutMode.addEventListener('click',()=>tab(arranging ? 'layout' : 'looks'));
    editor.className = 'ad-panel';
    advanced.classList.add('ad-advanced');
    details.append(lookMore);
    image.hidden = true;
    editor.append(image,el('h3',words.design),devicePane,tabs,lookPane,tilePane,panel,advanced,details,field('name',name),button('saveCopy',save(true)));
    name.oninput = ()=>{heroTitle.textContent=name.value;showSaveState();};
    const top = el('div',null,{className:'ad-top'}), brand = el('div','Aura ',{className:'ad-brand'});
    brand.append(el('span','Designer'));
    const keep = button('save',save(false));
    keep.classList.add('ad-save');
    const leaveView = button('back',()=>{ if (!hold(run(list))) run(list)(); });
    for (const [node,icon] of [[leaveView,'‹'],[undo,'↶'],[redo,'↷'],[compare,'◐']]) {
      node.classList.add('ad-icon');
      node.dataset.icon = icon;
    }
    top.append(brand,leaveView,undo,redo,compare,keep);
    const preview = el('div',null,{className:'ad-preview'});
    preview.append(devices,saveState,status,error,frame,warning);
    const main = el('div',null,{className:'ad-main'});
    main.append(preview,editor);
    summary.className = 'ad-hidden';
    const shell = el('div',null,{className:'ad'});
    shell.append(el('style',studioCSS+kitCSS),top,main,summary);
    show(shell);
    pick = id=>session.inputs.picker(Number(id),label('select'),'[data-template-input="'+Number(id)+'"]',rebuild);
    function measure() {
      if (closed || !valid()) return;
      const kit = shown?.theme?.kit || source.theme?.kit;
      const n = kit ? (board.clientWidth<620 ? 2 : 3) : columnsFor(board.clientWidth-24), next = profileFor(device,view.innerWidth);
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
    tab('looks');
    prepareLooks();
    baseline = snapshot();
    if (picture !== undefined && session.inputs && source.layout?.inputs.some(i=>session.inputs.selected(i.id))) status.textContent = words.picked;
    observer.observe(board);
  }
  return {
    open:()=>run(()=>list(section))(),
    // straight into the editor, with the landscape as a colourful start
    start:()=>run(()=>use(templateDesign(templates[1]),label('room')))(),
    hold:next=>holdBack?.(next) ?? false,
    pickerOptions:id=>pick?.(id) ?? null,
    close(){closed=true;remote?.close();leave();local.close();}
  };
}
