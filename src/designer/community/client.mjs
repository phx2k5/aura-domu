import {check,maxFile,maxIndex} from './catalog.mjs'
import {key,parseIndex,pathFor,verify} from './index-v2.mjs'

// A plain GET without cookies, referrer or own headers, so a static file server can answer it.
async function request(fetcher,url,limit,options) {
  const response = await fetcher(url,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',...options})
  check(response.status === 200 && response.body,'network')
  const reader = response.body.getReader()
  const decoder = new TextDecoder('utf-8',{fatal:true,ignoreBOM:true})
  let bytes = 0, text = ''
  try {
    while (true) {
      const chunk = await reader.read()
      if (chunk.done) return text + decoder.decode()
      bytes += chunk.value.length
      check(bytes <= limit)
      text += decoder.decode(chunk.value,{stream:true})
    }
  } finally { await reader.cancel().catch(()=>{}) }
}

// Reads the public list and its files. Nothing happens before the first call and nothing is stored.
export function library({base,fetcher = (...args)=>fetch(...args),timeout = 12000}) {
  const url = new URL(base)
  check(url.protocol === 'https:' && !url.username && !url.password && !url.search && !url.hash && url.pathname.endsWith('/'))
  const files = new Map(), active = new Set()
  let index, closed = false
  async function get(path,limit,options) {
    check(!closed,'closed')
    const controller = new AbortController(), timer = setTimeout(()=>controller.abort(),timeout)
    active.add(controller)
    let text
    try { text = await request(fetcher,new URL(path,url).href,limit,{...options,signal:controller.signal}) }
    catch (e) {
      // Offline, blocked, redirected, too slow and a wrong hash all look the same to a page.
      throw e.constructor === Error ? e : new Error('network',{cause:e})
    } finally { clearTimeout(timer); active.delete(controller) }
    check(!closed,'closed')
    return text
  }
  return {
    host:url.host,
    async list() {
      index = parseIndex(await get('index.json',maxIndex,{cache:'no-cache'}),index)
      return index.entries
    },
    // The browser compares the hash itself. That also works on dashboards without HTTPS.
    file(entry) {
      const id = key(entry)
      if (!files.has(id)) {
        const task = get(pathFor(entry),maxFile,{integrity:entry.sri}).then(text=>verify(entry,text))
        files.set(id,task)
        task.catch(()=>files.delete(id))
      }
      return files.get(id)
    },
    close() { closed = true; for (const c of active) c.abort() }
  }
}
