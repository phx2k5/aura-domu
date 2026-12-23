// Public library index v2. Lists v1 templates and v2 designs. The P4 index v1 stays untouched.
import {canonical,categories,check,fields,maxFile,size} from './catalog.mjs'
import {profiles,serializeDesign,parseDesign} from '../foundation/design.mjs'
import {parseTemplate,readJSON,serializeTemplate} from '../foundation/schema.mjs'

export const areas = ['standard','user']
export const features = ['variant','hidden']
export const types = ['theme','layout','complete']
export const inputKinds = ['light','switch','cover','climate','fan','media_player','sensor','temperature','humidity','motion']
const positive = n => Number.isSafeInteger(n) && n > 0
const version = s => typeof s === 'string' && /^(0|[1-9]\d{0,4})(\.(0|[1-9]\d{0,4})){2}$/.test(s)
const rank = v => v.split('.').reduce((n,i) => n*100000 + Number(i),0)
const identifier = id => typeof id === 'string' && /^tpl-(?!0{6})\d{6}$/.test(id)
const date = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) &&
  !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s)
// Ordered subset without repeats, so one design always has one description.
const subset = (rows,all) => Array.isArray(rows) &&
  JSON.stringify(rows) === JSON.stringify(all.filter(x => rows.includes(x)))
// Plain single-line text. No control, bidi override or invisible characters.
export const plain = (s,max) => typeof s === 'string' && s.length > 0 && [...s].length <= max &&
  s.isWellFormed?.() !== false && !/^\s|\s$|[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(s)

export const key = e => e.id + '/' + e.rev
export const pathFor = e => 't/' + key(e) + '.json'

export function inspect(e) {
  fields(e,['id','rev','area','type','v','needs','minAura','title','author','category','inputs','profiles','license','bytes','sri','updated'])
  check(identifier(e.id) && positive(e.rev) && areas.includes(e.area) && types.includes(e.type))
  check((e.v === 1 && e.type === 'layout') || e.v === 2)
  check(subset(e.needs,features) && subset(e.inputs,inputKinds) && subset(e.profiles,profiles))
  check(e.type === 'theme' ? !e.inputs.length && !e.profiles.length : e.inputs.length)
  check(version(e.minAura) && categories.includes(e.category) && e.license === 'CC0-1.0' && date(e.updated))
  check(e.title && Object.getPrototypeOf(e.title) === Object.prototype && Object.hasOwn(e.title,'en'))
  const titles = Object.entries(e.title)
  check(titles.length <= 30 && titles.every(([k,s]) => /^[a-z]{2,3}(-[A-Z]{2})?$/.test(k) && plain(s,60)))
  check(plain(e.author,40) && positive(e.bytes) && e.bytes <= maxFile)
  check(typeof e.sri === 'string' && /^sha256-[A-Za-z0-9+/]{43}=$/.test(e.sri))
  return e
}
export function parseIndex(text,previous) {
  const index = canonical(text)
  fields(index,['indexVersion','generation','entries','revoked'])
  check(index.indexVersion === 2 && positive(index.generation))
  check(Array.isArray(index.entries) && index.entries.length <= 1000)
  check(Array.isArray(index.revoked) && index.revoked.length <= 4000)
  const revoked = new Set(index.revoked), entries = new Map()
  check(revoked.size === index.revoked.length &&
    index.revoked.every(k => typeof k === 'string' && /^tpl-\d{6}\/[1-9]\d{0,8}$/.test(k)))
  for (const e of index.entries) {
    inspect(e)
    check(!entries.has(e.id) && !revoked.has(key(e)))
    entries.set(e.id,e)
  }
  if (previous) {
    check(index.generation > previous.generation ||
      (index.generation === previous.generation && text === JSON.stringify(previous)),'rollback')
    check(previous.revoked.every(k => revoked.has(k)),'rollback')
    for (const old of previous.entries) {
      const e = entries.get(old.id)
      // Titles may gain translations. The file behind a revision never changes.
      check(e ? e.area === old.area && (e.rev > old.rev || (e.rev === old.rev && e.sri === old.sri &&
        e.bytes === old.bytes)) : revoked.has(key(old)),'rollback')
    }
  }
  return index
}
// Everything the index says about the content comes from the file itself.
export function describe(text) {
  check(typeof text === 'string' && size(text) <= maxFile)
  const design = readJSON(text,maxFile,9)?.kind === 'aura-domu-design'
  const doc = design ? parseDesign(text) : parseTemplate(text)
  const body = design ? serializeDesign(doc) : serializeTemplate(doc)
  const layout = design ? doc.layout : doc
  const placements = design && layout ? layout.groups.flatMap(g => g.placements) : []
  const used = (layout?.inputs || []).map(i => i.deviceClass || i.domain)
  const sized = placements.flatMap(p => Object.keys(p.profiles || {}))
  return {body,type:design ? doc.type : 'layout',v:doc.v,
    needs:features.filter(f => f === 'variant' ? doc.theme?.variant : placements.some(p => p.hidden)),
    category:layout?.tab.role || 'room',
    inputs:inputKinds.filter(k => used.includes(k)),profiles:profiles.filter(k => sized.includes(k))}
}
// The hash is enforced by fetch(url,{integrity:entry.sri}), which also works on plain HTTP dashboards.
export function verify(entry,text) {
  inspect(entry)
  const {body,...facts} = describe(text)
  check(body === text && size(text) === entry.bytes,'checksum')
  for (const [k,v] of Object.entries(facts)) check(JSON.stringify(v) === JSON.stringify(entry[k]),'mismatch')
  return text
}
export function support(entry,{aura,formats = [1,2],needs = features} = {}) {
  if (!formats.includes(entry.v) || !entry.needs.every(n => needs.includes(n))) return 'feature'
  return version(aura) && rank(aura) >= rank(entry.minAura) ? 'ok' : 'version'
}
export function localTitle(entry,language = 'en') {
  return entry.title[language] || entry.title[language.split('-')[0]] || entry.title.en
}
