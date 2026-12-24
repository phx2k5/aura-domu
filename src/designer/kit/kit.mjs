// The look of a page: a fixed set of names, numbers and colours. It never carries code, markup or images.
import {check, fields} from '../foundation/schema.mjs';
import {panelTile} from './panel.mjs';

export const options = Object.freeze({
  form:['panel','glass'],
  flow:['wide','aside'],
  pattern:['none','dusk','aurora'],
  head:['none','lead','clock'],
  title:['aura','manrope','dmsans'],
  text:['aura','manrope','dmsans']
});
const ranges = {gap:[0,28],radius:[0,40]};
const hex = v => typeof v === 'string' && /^#[a-f0-9]{6}$/i.test(v);

export function validateKit(kit) {
  fields(kit,['form','flow','base'],['pattern','head','title','text','tones',...Object.keys(ranges)]);
  for (const [key,list] of Object.entries(options)) if (key in kit) check(list.includes(kit[key]),'kit');
  for (const [key,[min,max]] of Object.entries(ranges)) if (key in kit) check(Number.isInteger(kit[key]) && kit[key] >= min && kit[key] <= max,'range');
  check(hex(kit.base),'color');
  if ('tones' in kit) check(Array.isArray(kit.tones) && kit.tones.length > 0 && kit.tones.length <= 7 && kit.tones.every(hex),'color');
  return kit;
}

const rgb = h => [1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const light = h => rgb(h).reduce((s,c,i)=>s + (c <= .04045 ? c/12.92 : ((c+.055)/1.055)**2.4)*[.2126,.7152,.0722][i],0);
export const contrast = (a,b) => { const [x,y] = [light(a),light(b)]; return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); };
// The wanted colour if it can be read there, otherwise black or white.
export const inkOn = (ground,wanted,min = 4.5) => wanted && contrast(wanted,ground) >= min ? wanted
  : contrast('#ffffff',ground) >= contrast('#111111',ground) ? '#ffffff' : '#111111';

export const fontNames = {aura:"'Inter Tight'",manrope:"'Kit Manrope'",dmsans:"'Kit DM Sans'"};
const latin = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215';
const latinExt = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1E00-1E9F,U+1EF2-1EFF,U+20A0-20AB,U+20AD-20C4';
const cyrillic = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const files = {manrope:['manrope','200 800',3],dmsans:['dm-sans','100 1000',2]};
// Every font file lies beside the module, so nothing is fetched from another server.
export function fontFaces(keys,url) {
  return [...new Set(keys)].filter(k=>files[k]).flatMap(k=>{
    const [name,weights,sets] = files[k];
    return [['latin',latin],['latin-ext',latinExt],['cyrillic',cyrillic]].slice(0,sets).map(([set,range])=>
      `@font-face{font-family:${fontNames[k]};font-weight:${weights};font-display:swap;src:url(${JSON.stringify(url(`kit-${name}-${set}.woff2`))}) format('woff2');unicode-range:${range}}`);
  }).join('');
}

const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

export const kitTile = (theme,data,own) => panelTile(theme,data,own);

export function kitHead({kit},{title,time,date}) {
  if (!kit.head || kit.head === 'none') return '';
  return `<header class="kit-head" data-head="${kit.head}"><div class="kit-say"><h2 class="kit-title">${esc(title)}</h2><span class="kit-date">${esc(date)}</span></div><time data-kit-clock>${esc(time)}</time></header>`;
}
// Everything the style sheet needs to know, as custom properties.
export function kitVars({kit,tokens}) {
  const font = key=>fontNames[kit[key] || 'aura']+",'Inter Tight',system-ui,sans-serif";
  const vars = {base:kit.base,ink:inkOn(kit.base,tokens.text),box:tokens.surface,accent:tokens.accent,gap:(kit.gap ?? 14)+'px',radius:(kit.radius ?? 20)+'px',title:font('title'),font:font('text')};
  (kit.tones || []).forEach((t,i)=>{ vars['tone'+i] = t; });
  return vars;
}
export function kitOpen(theme,{lang} = {}) {
  const {kit} = theme, vars = kitVars(theme);
  return `<div class="kit"${lang ? ` lang="${esc(lang)}"` : ''} data-flow="${kit.flow}" data-pattern="${kit.pattern || 'none'}" data-form="${kit.form}" style="${esc(Object.entries(vars).map(([k,v])=>`--k-${k}:${v}`).join(';'))}">`;
}
// `sections` and `scenes` are markup made by Aura. With a side bar the first section stands beside the clock.
export function kitPage(theme,words,sections) {
  const aside = theme.kit.flow === 'aside', rest = [...sections], first = aside && rest.length > 1 ? rest.shift() : '';
  const scenes = aside && words.scenes ? `<section class="kit-scenes"><h3 class="kit-sep">${esc(words.scenesName)}</h3><div>${words.scenes}</div></section>` : '';
  const head = kitHead(theme,words);
  return kitOpen(theme,words)+(aside ? `<div class="kit-cols"><aside class="kit-aside">${head}${first}${scenes}</aside><div class="kit-in"><div class="kit-body">${rest.join('')}</div></div></div>`
    : `<div class="kit-in">${head}<div class="kit-body">${rest.join('')}</div></div>`)+'</div>';
}
export const kitTheme = theme => theme?.kit ? {tokens:{surface:'#1f232c',text:'#ffffff',accent:'#f0a080',...theme.tokens},kit:theme.kit} : null;
