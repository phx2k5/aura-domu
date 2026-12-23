import {themeCSS} from '../foundation/ui.mjs'
import * as api from '../foundation/index.mjs'
import {controls} from '../creator/controls.mjs'
import {categories,compatible,prepare,search,maxFile} from './catalog.mjs'
import {library} from './client.mjs'
import {translations} from './words.mjs'
import {artURL,looks} from '../creator/art.mjs'

// Line icons per device type, drawn on a 24px grid.
const glyph = {light:'M9 18h6M10 21h4M12 3a6 6 0 0 0-3 11c.6.5 1 1.3 1 2h4c0-.7.4-1.5 1-2a6 6 0 0 0-3-11z',
  sensor:'M3 12h4l3-7 4 14 3-7h4',media_player:'M9 17V5l10-2v12M9 17a3 2 0 1 1-6 0 3 2 0 0 1 6 0M19 15a3 2 0 1 1-6 0 3 2 0 0 1 6 0',
  switch:'M12 3v9M7 6a8 8 0 1 0 10 0',binary_sensor:'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14',
  climate:'M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0z',cover:'M5 4h14v16H5zM5 9h14M5 14h14',fan:'M12 12c0-5 1-9 4-8s0 6-4 8c5 0 9 1 8 4s-6 0-8-4c0 5-1 9-4 8s0-6 4-8c-5 0-9-1-8-4s6 0 8 4z'}
const scenes = {living:1,bedroom:4,kitchen:2,office:3,room:0}
// A small picture of the page. It shows which controls the template brings, never made-up values.
function drawing(el,types,t,category) {
  const box = el('div',null,{className:'community-preview'})
  box.setAttribute('role','img')
  box.setAttribute('aria-label',t(category)+' · '+types.map(t).join(', '))
  const look = looks[scenes[category] ?? 0]
  box.style.setProperty('--surface',look.surface)
  box.style.setProperty('--tone',look.accent)
  const hero = el('div',null,{className:'community-hero'})
  hero.append(el('img',null,{alt:'',src:artURL(look)}))
  hero.append(el('strong',t(category)))
  const grid = el('div',null,{className:'community-tiles'})
  const total = types.filter(type=>type!=='section').length
  box.dataset.count = String(total)
  box.dataset.room = category
  let shown = 0
  for(const type of types) {
    if(type === 'section') continue
    if(shown === 6) {
      grid.append(el('b','+'+(total-shown),{className:'community-extra'}))
      break
    }
    shown++
    const tile = el('div',null,{className:'community-tile'}), icon = el('span',null,{className:'community-icon'})
    tile.dataset.type = type
    // Fixed paths from the table above, never catalog text.
    icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+(glyph[type] || glyph.sensor)+'"/></svg>'
    tile.append(icon,el('span',t(type)),el('em'))
    grid.append(tile)
  }
  box.append(hero,grid)
  for(const node of box.children) node.setAttribute('aria-hidden','true')
  return box
}

export function mountLibrary({root,context,storage,base,aura,openImport,fetcher,language,translate,
  submissionURL,exampleCatalog=false,canApply=()=>true}) {
  const t = translations(language,translate)
  const client = library({api,base,aura,context,storage,openImport,fetcher})
  const store = api.createTemplateStore({context,storage})
  const {element:el,button,field,select,saveFile} = controls(root,t)
  const scope = JSON.stringify(context())
  const active = () => !closed && scope === JSON.stringify(context())
  let closed = false, busy = false, view = 'browse', snapshot, page = 0
  const filter = {query:'',category:'',domain:'',aura,onlyCompatible:false}
  const status = el('p','',{role:'status'})
  const panel = el('div')
  const heading = el('h2',t('community'))
  const nav = el('div',null,{className:'device-actions community-nav'})
  const panelDialog = 'dialog.template-modal:has(>.community)'
  const style = el('style',`${themeCSS(panelDialog)}
    ${panelDialog} {width:min(1120px,100vw)!important;max-width:100vw!important;height:100dvh;max-height:100dvh!important;margin:auto!important;padding:16px!important;border-radius:0!important;
      background:var(--ui-back)!important;color:var(--primary-text-color)!important;font-size:14px;line-height:1.45}
    ${panelDialog}>button {position:absolute;top:14px;right:14px;z-index:2;background:var(--soft);color:var(--primary-text-color);border:1px solid var(--line);border-radius:11px}
    .community {overflow-wrap:anywhere;text-align:start}
    .community h2 {margin:6px 0 14px;font-size:22px;letter-spacing:-.5px;padding-inline-end:110px}
    .community h3 {margin:0;font-size:19px}
    .community button {min-height:44px;margin:0;padding:8px 15px;border:1px solid var(--line);border-radius:12px;background:var(--soft);color:var(--primary-text-color);font-weight:600;font-size:14px;white-space:normal}
    .community button:disabled {opacity:.45}
    .community [aria-pressed=true] {background:var(--ui-pressed);color:var(--ink);border-color:var(--ui-focus)}
    .community .community-primary {background:var(--ui-main);color:var(--ui-on-main);border-color:transparent;flex:1;min-height:48px;font-size:15px}
    .community .device-actions {display:flex;flex-wrap:wrap;gap:8px;align-items:center}
    .community .community-nav {background:var(--card-background-color);border-radius:15px;padding:4px;gap:4px}
    .community .community-nav button {flex:1;border:0;background:none;color:var(--secondary-text-color);padding:6px 8px;font-size:13px}
    .community .community-nav button[aria-pressed=true] {background:var(--ui-pressed);color:var(--ink)}
    .community label {display:block;min-width:0;margin:8px 0;font-size:13px;font-weight:600}
    .community .ed-input {display:block;width:100%;min-width:0;max-width:100%;box-sizing:border-box;min-height:44px;margin-top:4px;padding:8px 12px;border:1px solid var(--line);border-radius:12px;background:var(--card-background-color);color:var(--primary-text-color);font-size:15px}
    .community summary {cursor:pointer;color:var(--secondary-text-color);padding:8px 0;font-weight:600;font-size:13px}
    .community .community-cards {display:grid;grid-template-columns:repeat(auto-fill,minmax(min(300px,100%),1fr));gap:26px;margin-top:14px}
    .community .community-item {display:flex;flex-direction:column;gap:8px;min-width:0;background:none!important;border:0!important;padding:0!important}
    .community small {color:var(--secondary-text-color)}
    .community-preview {border:1px solid var(--line);border-radius:20px;overflow:hidden;background:var(--surface)}
    .community .community-filters {display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;margin:14px 0 6px}
    .community .community-filters input {margin:0}
    .community .community-filters summary {padding:12px 15px;border-radius:12px;background:var(--soft);color:var(--primary-text-color)}
    .community .community-filters details[open] {grid-column:1/-1}
    .community .community-filters:has(details[open]) input {grid-column:1/-1}
    .community .community-info {display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:auto}
    .community .community-info details[open] {flex:1}
    .community .community-info summary {text-align:end}
    .community .community-info small {color:var(--secondary-text-color);opacity:1}
    .community .community-item .community-primary {justify-content:center;text-align:center;display:flex;align-items:center}
    .community-hero {position:relative;height:112px;background:#152039}
    .community-hero img {position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 36%}
    .community-hero strong {position:absolute;inset:0;display:flex;align-items:end;padding:14px 16px;font-size:23px;letter-spacing:-.6px;color:white;background:linear-gradient(0deg,#060d20d9,transparent 82%)}
    .community-tiles {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;padding:9px}
    .community-tile {display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px;align-items:center;padding:11px;background:#ffffff0b;border:1px solid #ffffff20;border-radius:14px;font-size:13px;font-weight:600;color:white}
    .community-icon {color:var(--tone);line-height:0}
    .community-icon svg {width:20px;height:20px}
    .community-tile em {display:none}
    .community-tile:nth-child(odd):last-child,.community-extra {grid-column:1/-1}
    .community-extra {text-align:center;color:var(--tone)}
    .community-tile:is([data-type=light],[data-type=cover],[data-type=fan]) em {display:block;grid-column:1/-1;height:4px;border-radius:5px;background:linear-gradient(90deg,var(--tone) 62%,#ffffff24 0)}
    .community-tile[data-type=switch] em {display:block;width:34px;height:18px;border-radius:14px;background:radial-gradient(circle at 74% 50%,#fff 6px,var(--tone) 7px)}
    .community-tile:is([data-type=switch],[data-type=media_player]):only-child,
    .community-tile[data-type=media_player]:nth-child(odd):last-child {grid-template-columns:auto minmax(0,1fr) auto}
    .community-tile[data-type=media_player]:nth-child(odd):last-child em {display:block;height:16px;width:48px;background:repeating-linear-gradient(90deg,var(--tone) 0 3px,transparent 3px 7px);clip-path:polygon(0 35%,22% 5%,48% 32%,70% 0,100% 35%,100% 65%,70% 100%,48% 68%,22% 95%,0 65%)}
    .community-preview[data-count="1"] .community-tile {padding:16px}
    .community-preview[data-count="1"] svg {width:26px;height:26px}
    @media(min-width:950px){
      ${panelDialog} .community-cards {grid-template-columns:repeat(2,minmax(0,1fr));gap:22px}
      .community-hero {height:135px}
    }
    @media(max-width:480px){
      ${panelDialog} {padding:12px!important}
      ${panelDialog}>button {top:8px;right:9px}
      .community .community-nav button {font-size:12px;padding:5px 3px}
      .community .community-nav {gap:0}
      .community .community-cards {gap:20px}
    }
    .community-preview[data-count="1"] {position:relative}
    .community-preview[data-count="1"] .community-hero {height:238px}
    .community-preview[data-count="1"] .community-hero strong {padding-bottom:94px}
    .community-preview[data-count="1"] .community-tiles {position:absolute;inset:auto 0 0;padding:14px}
    .community-preview[data-count="1"] .community-tile {background:#0b2128df;grid-template-columns:auto minmax(0,1fr) auto}
    .community-preview[data-count="1"] .community-tile em {grid-column:auto}
    .community-preview[data-room=bedroom] {background:#f5f0ff;--tone:#684797}
    .community-preview[data-room=bedroom] .community-hero {height:88px}
    .community-preview[data-room=bedroom] .community-tile {background:white;color:#392d50;box-shadow:0 1px 3px #24143716}
    .community-preview[data-room=bedroom] em {display:none}
    .community-preview[data-room=kitchen][data-count="3"] .community-tiles {grid-template-columns:repeat(3,minmax(0,1fr));padding:16px 6px}
    .community-preview[data-room=kitchen][data-count="3"] .community-tile {display:flex;flex-direction:column;grid-column:auto;padding:0;border:none;background:none;text-align:center}
    .community-preview[data-room=kitchen][data-count="3"] .community-icon {background:#ffb17a22;border:1px solid #ffb17a66;border-radius:50%;padding:14px}
    .community-preview[data-room=kitchen] em {display:none}
    @media(min-width:950px){
      .community-preview[data-count="1"] .community-hero {height:260px}
      .community-preview[data-room=bedroom] .community-hero {height:94px}
    }
    .community .community-filters input::placeholder {color:var(--secondary-text-color)}
    .community pre {white-space:pre-wrap;overflow-wrap:anywhere;max-height:12rem;overflow:auto}
    .community p {margin:10px 0}
    .community .community-foot {margin-top:26px;color:var(--secondary-text-color);font-size:12px}
    .community [role=status] {font-weight:600}
  `)
  root.classList.add('community')
  root.replaceChildren(style,heading,nav,status,panel)
  async function run(fn) {
    if (!active() || busy) return
    busy = panel.inert = nav.inert = true
    status.textContent = ''
    try {
      await fn()
    } catch (e) {
      if(active()) status.textContent = t(['full','conflict','checksum','network','mapping','rollback'].includes(e.message) ?
        e.message : 'failure')
    } finally { busy = panel.inert = nav.inert = false }
  }
  const action = (name,fn,disabled) => button(name,()=>run(fn),disabled)
  const actions = (...nodes) => {
    const group = el('div',null,{className:'device-actions'})
    group.append(...nodes)
    return group
  }
  function confirmAction(host,fn) {
    const backup = [...host.childNodes]
    host.replaceChildren(action('confirm',fn),button('cancel',()=>host.replaceChildren(...backup)))
    host.firstChild.focus()
  }
  function renderCards(container) {
    const installed = view === 'installed'
    const labels = Object.fromEntries([...categories,...Object.keys(glyph)].map(k=>[k,t(k)]))
    const results = search(installed ? snapshot.installed.map(r=>r.entry) : snapshot.entries,{...filter,labels})
    const grid = el('div',null,{className:'community-cards'})
    container.replaceChildren(grid)
    if (!results.length) grid.append(el('p',t('empty')))
    for(const entry of results.slice(0,(page+1)*12)) {
      const row = el('article',null,{className:'community-item'})
      const local = snapshot.installed.find(r=>r.entry.id===entry.id)
      const supported = compatible(entry,aura)
      const details = el('details')
      details.append(el('summary',t('more')),el('small',entry.id+' · '+entry.license+' · v'+entry.revision+' · Aura ≥ '+entry.minAura+' · '+entry.bytes+' B'))
      const info = el('div',null,{className:'community-info'})
      info.append(el('small',t('author')+' #'+entry.author),details)
      row.setAttribute('aria-label',t(entry.category)+' · '+entry.id)
      row.append(drawing(el,entry.preview,t,entry.category),info)
      const group = actions()
      if (!supported) row.append(el('strong',t('incompatible')))
      if (installed || (exampleCatalog && local && !local.update)) {
        if (local.revoked) row.append(el('strong',t('revoked')))
        group.append(action('apply',()=>client.apply(entry),
          !supported || local.revoked || !canApply() || !openImport),
          action('remove',()=>confirmAction(group,async()=>{await client.remove(entry);await redraw()})))
      }
      const target = snapshot.entries.find(e=>e.id===entry.id)
      if(local?.update || !local) {
        const install = async()=>{await client.install(target);await redraw();status.textContent=t('installed')}
        group.append(action(local?'update':'install',()=>local?confirmAction(group,install):install(),
          !target || !compatible(target,aura)))
        if (local) row.append(el('strong',t('update')+' → v'+target.revision+' · Aura ≥ '+target.minAura))
      } else if(!installed) row.append(el('small',t('installed')))
      group.firstElementChild?.classList.add('community-primary')
      row.append(group)
      grid.append(row)
    }
    if(results.length>(page+1)*12) container.append(action('more',()=>{page++;renderCards(container)}))
  }
  function browse() {
    const output = el('div')
    const change = () => {page=0;renderCards(output)}
    const input = el('input',null,{type:'search',value:filter.query,className:'ed-input',maxLength:100})
    input.oninput = () => {filter.query=input.value;change()}
    const toggle = el('input',null,{type:'checkbox',checked:filter.onlyCompatible})
    toggle.onchange = () => {filter.onlyCompatible=toggle.checked;change()}
    const choose = (label,key,values) => select(label,['all',...values],filter[key]||'all',
      v=>{filter[key]=v==='all'?'':v;change()})
    const more = el('details')
    more.open = !!filter.domain || filter.onlyCompatible
    more.append(el('summary',t('type')),choose('type','domain',Object.keys(glyph)),field('compatible',toggle))
    const foot = el('div',null,{className:'community-foot'})
    if(!exampleCatalog) foot.append(el('p',t('privacy')+' '+new URL(base).host),
      actions(action('refresh',async()=>{await client.refresh();await redraw()}),
        el('small',snapshot.at ? new Date(snapshot.at).toLocaleString(language) : '—')))
    // Before the first download there is nothing to browse, so the download comes first.
    input.placeholder = t('search')
    input.setAttribute('aria-label',t('search'))
    const filters = el('div',null,{className:'community-filters'})
    filters.append(input,more)
    const parts = [filters,output]
    panel.replaceChildren(...(snapshot.at ? [...parts,foot] : [foot,...parts]))
    renderCards(output)
  }
  function review(text) {
    const {body,preview,category} = prepare(api,text)
    const consent = el('input',null,{type:'checkbox'})
    const download = action('save',()=>{
      if (!consent.checked) return
      saveFile(body,'aura-template.json')
    },true)
    const group = actions(download,action('cancel',submit))
    // Optional future handoff, never post file contents or account data.
    const handoff = action('submit',()=>{
      if(consent.checked) window.open(submissionURL,'_blank','noopener,noreferrer')
    },true)
    if(submissionURL && /^https:\/\/github\.com\/[\w-]+\/[\w-]+\/upload\/[\w-]+\/incoming$/.test(submissionURL))
      group.append(handoff)
    consent.onchange = ()=>{download.disabled=handoff.disabled=!consent.checked}
    panel.replaceChildren(el('h3',t(category)),drawing(el,preview,t,category),el('pre',body),
      el('p',t('localOnly')),field('rights',consent),group)
  }
  function submit() {
    const file = el('input',null,{type:'file',accept:'.json,application/json',className:'ed-input'})
    file.onchange = ()=>run(async()=>{
      const selected = file.files[0]
      if (!selected) return
      if(selected.size>maxFile) throw Error('size')
      const text = new TextDecoder('utf-8',{fatal:true}).decode(await selected.arrayBuffer())
      if(active()) review(text)
    })
    panel.replaceChildren(el('p',t('localOnly')),field('file',file))
    for (const {name,document} of store.list()) panel.append(actions(el('strong',name),
      action('preview',()=>review(api.serializeTemplate(document)))))
  }
  async function redraw() {
    snapshot = await client.snapshot()
    if (!active()) return
    nav.replaceChildren(...['browse','installed','share'].map(k=>{
      const b = action(k,()=>{view=k;page=0;return redraw()})
      b.setAttribute('aria-pressed',String(view===k))
      return b
    }))
    if (view==='share') submit()
    else browse()
  }
  const ready = run(async()=>{
    await redraw()
    if (exampleCatalog && active() && !snapshot.at) {
      await client.refresh()
      await redraw()
    }
  })
  return {ready,close(){closed=true;client.close();root.replaceChildren()}}
}
