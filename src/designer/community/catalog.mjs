// Shared by the offline catalog builder and the browser. No ambient network or HA access.
export const categories = ['living','bedroom','kitchen','office','room']
export const maxIndex = 524288, maxFile = 32768
export const utf8 = new TextEncoder()
export const size = text => utf8.encode(text).length
export function check(value, code = 'invalid') {
  if (!value) throw new Error(code)
}
export function fields(value, keys) {
  check(value && Object.getPrototypeOf(value) === Object.prototype &&
    Object.keys(value).length === keys.length && keys.every(k => Object.hasOwn(value,k)))
}
const positive = n => Number.isSafeInteger(n) && n > 0
const version = s => typeof s === 'string' && /^(0|[1-9]\d{0,4})(\.(0|[1-9]\d{0,4})){2}$/.test(s)
const identifier = id => typeof id === 'string' && /^tpl-[0-9]{6}$/.test(id)
export function compatible(entry, aura) {
  if (entry.format !== 1 || !version(aura)) return false
  const rank = v => v.split('.').reduce((n,i) => n*100000 + Number(i),0)
  return rank(aura) >= rank(entry.minAura)
}
export const key = e => e.id + '/' + e.revision
export const pathFor = e => 'templates/' + key(e) + '.json'
export function inspect(entry) {
  fields(entry,['id','revision','author','license','minAura','format','category','preview','bytes','sha256'])
  check(identifier(entry.id) && positive(entry.revision) && version(entry.minAura))
  // Moderators allocate opaque contributor numbers. Never accept names, links or avatars.
  check(positive(entry.author) && entry.author <= 999999 && entry.license === 'CC0-1.0')
  check(positive(entry.format) && categories.includes(entry.category))
  check(positive(entry.bytes) && entry.bytes <= maxFile && typeof entry.sha256 === 'string' &&
    /^[a-f0-9]{64}$/.test(entry.sha256))
  check(Array.isArray(entry.preview) && entry.preview.length > 0 && entry.preview.length <= 50 &&
    entry.preview.some(x => x !== 'section') && entry.preview.every(x =>
      ['section','light','switch','sensor','binary_sensor','cover','media_player','climate','fan'].includes(x)))
  return entry
}
export function canonical(text, limit = maxIndex) {
  check(typeof text === 'string' && text.length <= limit && size(text) <= limit)
  const data = JSON.parse(text)
  check(JSON.stringify(data) === text) // reject duplicate keys, alternate escapes and extra bytes
  return data
}
export function parseIndex(text, previous) {
  const index = canonical(text)
  fields(index,['indexVersion','generation','entries','revoked'])
  check(index.indexVersion === 1 && positive(index.generation))
  check(Array.isArray(index.entries) && index.entries.length <= 1000 &&
    Array.isArray(index.revoked) && index.revoked.length <= 4000)
  const seen = new Set()
  for (const id of index.revoked) {
    check(typeof id === 'string' && /^tpl-\d{6}\/[1-9]\d{0,14}$/.test(id) && !seen.has(id))
    seen.add(id)
  }
  for (const e of index.entries) {
    inspect(e)
    check(!seen.has(e.id) && !seen.has(key(e)))
    seen.add(e.id)
  }
  if (previous) {
    check(index.generation >= previous.generation && (index.generation !== previous.generation ||
      text === JSON.stringify(previous)), 'rollback')
    check(previous.revoked.every(k => seen.has(k)), 'rollback')
    for (const old of previous.entries) {
      const current = index.entries.find(e => old.id === e.id)
      check(current ? current.author === old.author && (current.revision > old.revision ||
        JSON.stringify(old) === JSON.stringify(current)) : seen.has(key(old)), 'rollback')
    }
  }
  return index
}
export async function digest(text) {
  const bytes = await crypto.subtle.digest('SHA-256',utf8.encode(text))
  return Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2,'0')).join('')
}
export function describe(doc) {
  const inputs = new Map(doc.inputs.map(i => [i.id,i.domain]))
  return {format:doc.v,category:doc.tab.role,preview:doc.layout.items.map(item =>
    item.type === 'section' ? 'section' : inputs.get(item.input))}
}
export function prepare(api, text) {
  check(typeof text === 'string' && text.length <= maxFile && size(text) <= maxFile)
  const doc = api.parseTemplate(text)
  const body = api.serializeTemplate(doc)
  check(size(body) <= maxFile)
  return {body, ...describe(doc)}
}
export async function verify(api, entry, text, aura) {
  inspect(entry)
  check(compatible(entry,aura),'incompatible')
  check(typeof text === 'string' && text.length <= maxFile && size(text) === entry.bytes &&
    await digest(text) === entry.sha256,'checksum')
  const {body,category,preview,format} = prepare(api,text)
  check(body === text && category === entry.category && format === entry.format &&
    JSON.stringify(preview) === JSON.stringify(entry.preview))
  return text
}
export function search(entries, {query='',category='',domain='',aura,labels={},onlyCompatible=false} = {}) {
  const words = query.toLowerCase().trim().split(/\s+/)
  return entries.filter(e => (!category || category === e.category) &&
    (!domain || e.preview.includes(domain)) && (!onlyCompatible || compatible(e,aura)) &&
    words.every(w => [e.id,String(e.author),e.category,...e.preview].some(x =>
      x.includes(w) || String(labels[x] || '').toLowerCase().includes(w))))
}
