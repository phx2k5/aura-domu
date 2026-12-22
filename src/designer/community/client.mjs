import {check,parseIndex,key,pathFor,verify,canonical,maxFile,maxIndex,size,fields,compatible} from './catalog.mjs'

// Only the deployment supplies a fixed origin. No URL field in catalog data or user preferences.
async function request(fetcher,url,limit,signal,etag) {
  const response = await fetcher(url,{
    credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',
    signal,headers:etag ? {'If-None-Match':etag} : {}
  })
  if (response.status === 304 && etag) return null
  check(response.status === 200 && response.body,'network')
  const reader = response.body.getReader()
  const decoder = new TextDecoder('utf-8',{fatal:true,ignoreBOM:true})
  let bytes = 0, text = ''
  try {
    check(Number(response.headers.get('content-length') || 0) <= limit)
    while (true) {
      const chunk = await reader.read()
      if (chunk.done) break
      bytes += chunk.value.length
      check(bytes <= limit)
      text += decoder.decode(chunk.value,{stream:true})
    }
    text += decoder.decode()
    return {text,etag:response.headers.get('etag')}
  } finally { await reader.cancel().catch(()=>{}) }
}

const limit = 2 * 1024 * 1024
export function library({api,base,aura,context,storage,openImport,fetcher = globalThis.fetch}) {
  const url = new URL(base)
  check(url.protocol === 'https:' && !url.username && !url.password && !url.search &&
    !url.hash && url.pathname.endsWith('/'))
  const identity = () => {
    const c = context()
    check(c && c.userId !== 'anon' && [c.installation,c.dashboard,c.userId].every(v =>
      typeof v === 'string' && v && v.trim() === v && v.length <= 512),'account')
    return JSON.stringify([c.installation,c.dashboard,c.userId,url.href])
  }
  const id = identity(), store = 'aura-domu.community.v1:' + id
  let closed = false, active
  function guard() { check(!closed && id === identity(),'account') }
  function load() {
    guard()
    const raw = storage.getItem(store)
    guard()
    if (raw === null) return {raw,index:null,installed:[],at:0,etag:null}
    const data = canonical(raw,limit)
    fields(data,['index','installed','at','etag'])
    check(Array.isArray(data.installed) && data.installed.length <= 25 &&
      Number.isSafeInteger(data.at) && data.at >= 0 &&
      (data.etag === null || (typeof data.etag === 'string' && /^"[-a-zA-Z0-9._]{1,100}"$/.test(data.etag))))
    parseIndex(JSON.stringify(data.index))
    return {raw,...data}
  }
  function save({raw,...data}) {
    guard()
    const text = JSON.stringify(data)
    check(size(text) <= limit,'full')
    check(storage.getItem(store) === raw,'conflict')
    guard()
    storage.setItem(store,text)
  }
  async function get(path,max,etag) {
    guard()
    check(!active,'busy')
    const controller = active = new AbortController()
    const timer = setTimeout(()=>controller.abort(),12000)
    try {
      const result = await request(fetcher,new URL(path,url),max,controller.signal,etag)
      guard()
      return result
    } finally { clearTimeout(timer); active = null }
  }
  async function read() {
    const state = load()
    const ids = new Set()
    for (const row of state.installed) {
      fields(row,['entry','text'])
      await verify(api,row.entry,row.text,row.entry.minAura)
      check(!ids.has(row.entry.id))
      ids.add(row.entry.id)
    }
    guard()
    return state
  }
  function allowed(index,entry) {
    check(entry && !index.revoked.includes(key(entry)),'revoked')
    check(compatible(entry,aura),'incompatible')
  }
  return {
    close() { closed = true; active?.abort() },
    async snapshot() {
      const {index,installed,at} = await read()
      const current = new Map((index?.entries || []).map(e => [e.id,e]))
      return {at,entries:index?.entries || [],installed:installed.map(({entry}) => ({
        entry,revoked:index.revoked.includes(key(entry)),
        update:(current.get(entry.id)?.revision || 0) > entry.revision
      }))}
    },
    async refresh() {
      const data = await read()
      const next = await get('index.json',maxIndex,data.etag)
      if (next) {
        data.index = parseIndex(next.text,data.index)
        data.etag = /^"[-a-zA-Z0-9._]{1,100}"$/.test(next.etag) ? next.etag : null
      }
      data.at = Date.now()
      save(data)
    },
    async install(entry) {
      const data = await read()
      const item = data.index?.entries.find(e => e.id === entry.id)
      check(item && JSON.stringify(item) === JSON.stringify(entry),'conflict')
      allowed(data.index,item)
      const prior = data.installed.find(r => r.entry.id === item.id)
      check(prior ? item.revision > prior.entry.revision : data.installed.length < 25,
        prior ? 'rollback' : 'full')
      const file = await get(pathFor(item),maxFile)
      const text = await verify(api,item,file.text,aura)
      data.installed = data.installed.filter(r => r !== prior).concat({entry:item,text})
      save(data)
    },
    async apply(entry) {
      const data = await read()
      const row = data.installed.find(r => key(r.entry) === key(entry))
      allowed(data.index,row?.entry)
      guard()
      check(storage.getItem(store) === data.raw,'conflict')
      check(typeof openImport === 'function','mapping')
      openImport(row.text)
    },
    async remove(entry) {
      const data = await read()
      data.installed = data.installed.filter(r => key(r.entry) !== key(entry))
      save(data)
    }
  }
}
