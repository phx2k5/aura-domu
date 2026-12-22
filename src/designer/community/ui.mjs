import * as api from '../foundation/index.mjs'
import {controls} from '../creator/controls.mjs'
import {categories,compatible,prepare,search,maxFile} from './catalog.mjs'
import {library} from './client.mjs'
import {translations} from './words.mjs'

const glyph = {light:'☼',sensor:'◉',media_player:'♫',switch:'◐',binary_sensor:'◈',climate:'℃',cover:'▤',fan:'✣'}
function drawing(el,types,t) {
  const box = el('div',null,{className:'community-preview'})
  box.setAttribute('role','img')
  box.setAttribute('aria-label',types.map(t).join(', '))
  for(const type of types) {
    const cell = el(type === 'section' ? 'hr' : 'span',glyph[type],{title:t(type)})
    cell.setAttribute('aria-hidden','true')
    box.append(cell)
  }
  return box
}

export function mountLibrary({root,context,storage,base,aura,openImport,fetcher,language,translate,
  submissionURL,exampleCatalog=false,canApply=()=>true}) {
  const t = translations(language,translate)
  const client = library({api,base,aura,context,storage,openImport,fetcher})
  const store = api.createTemplateStore({context,storage})
  const {element:el,button,field,select} = controls(root,t)
  const scope = JSON.stringify(context())
  const active = () => !closed && scope === JSON.stringify(context())
  let closed = false, busy = false, view = 'browse', snapshot, page = 0
  const filter = {query:'',category:'',domain:'',aura,onlyCompatible:false}
  const status = el('p','',{role:'status'})
  const panel = el('div')
  const heading = el('h2',t('community'))
  const nav = el('div',null,{className:'device-actions'})
  const style = el('style',`
    .community { color:inherit; overflow-wrap:anywhere; text-align:start; font:inherit }
    .community .community-cards { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(218px,100%),1fr)); gap:14px; margin-top:14px }
    .community .community-item { border:1px solid color-mix(in srgb,currentColor 18%,transparent); border-radius:20px; padding:16px; display:grid; align-content:start; gap:10px; min-width:0 }
    .community .community-preview { display:grid; grid-template-columns:repeat(4,1fr); gap:5px; background:var(--concave, #80808015); padding:12px; border-radius:14px }
    .community-preview span { background:var(--primary-color,#356f84); color:var(--text-primary-color,white); border-radius:9px; font-size:20px; text-align:center; line-height:36px }
    .community-preview hr { grid-column:1/-1; width:45%; margin:4px 0; border:2px solid currentColor; border-radius:8px; opacity:.5 }
    .community .device-actions { display:flex; flex-wrap:wrap; gap:8px; align-items:center }
    .community button.mini { white-space:normal; height:auto; min-height:40px; max-width:100% }
    .community [aria-pressed=true] { outline:2px solid currentColor }
    .community .ed-input { display:block; min-width:0; max-width:100%; box-sizing:border-box }
    .community label { min-width:0; font-size:14px }
    .community p { margin:10px 0 }
    .community pre { white-space:pre-wrap; overflow-wrap:anywhere; max-height:12rem; overflow:auto }
    .community [role=status] { font-weight:600 }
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
      row.append(drawing(el,entry.preview,t),el('strong',t(entry.category)+' · '+entry.id),
        el('small',t('author')+' #'+entry.author+' · '+entry.license),
        el('small','v'+entry.revision+' · Aura ≥ '+entry.minAura+' · '+entry.bytes+' B'))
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
    panel.replaceChildren(...(exampleCatalog ? [] : [el('p',t('privacy')+' '+new URL(base).host),
      actions(action('refresh',async()=>{await client.refresh();await redraw()}),
        el('small',snapshot.at ? new Date(snapshot.at).toLocaleString(language) : '—'))]),
      actions(field('search',input),choose('category','category',categories),choose('type','domain',Object.keys(glyph)),
        field('compatible',toggle)),output)
    renderCards(output)
  }
  function review(text) {
    const {body,preview,category} = prepare(api,text)
    const consent = el('input',null,{type:'checkbox'})
    const download = action('save',()=>{
      if (!consent.checked) return
      const link = el('a',null,{download:'template.json',href:URL.createObjectURL(new Blob([body],{type:'application/json'}))})
      link.click()
      setTimeout(()=>URL.revokeObjectURL(link.href),1000)
    },true)
    const group = actions(download,action('cancel',submit))
    // Optional future handoff, never post file contents or account data.
    const handoff = action('submit',()=>{
      if(consent.checked) window.open(submissionURL,'_blank','noopener,noreferrer')
    },true)
    if(submissionURL && /^https:\/\/github\.com\/[\w-]+\/[\w-]+\/upload\/[\w-]+\/incoming$/.test(submissionURL))
      group.append(handoff)
    consent.onchange = ()=>{download.disabled=handoff.disabled=!consent.checked}
    panel.replaceChildren(el('h3',t(category)),drawing(el,preview,t),el('pre',body),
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
