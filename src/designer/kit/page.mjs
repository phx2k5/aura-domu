// The look of a template for every page. The drawn tiles keep their rules, only the scope changes from one
// framed page to the whole dashboard. Aura's own cards follow through their colours, see styleCSS in aura-domu.js.
import {kitCSS} from './css.mjs';
import {kitVars} from './kit.mjs';

const scope = '.aura[data-form]';
// One rule per line. Rules about the frame, its heads and its columns stay with the frame.
const tiles = kitCSS.replace(/@container kit [^{]*\{[^]*?\n\}/g,'').split('\n')
  .filter(line=>/\.kt|\.p-|data-(?:pic|bright|solid)|@keyframes/.test(line) && !/kit-(?:aside|grid|body|in|scenes)\b(?![^{]*,\.kt)/.test(line.replace(/:is\(\.kt,\.kit-scenes\)/g,'.kt')))
  .join('\n').replace(/\.kit(?![-\w])/g,scope);
const at = (selector,css) => selector.split('|').map(s=>`${scope} ${s}`).join(',')+`{${css}}`;

const sizes = [
  `${scope}{font-family:var(--k-font)}`,
  at('.kt','--pad:16px;gap:10px;font-family:var(--k-font);letter-spacing:-.02em;line-height:1.2'),
  at('.kt .p-badge','width:40px;height:40px;border-radius:14px'),
  at('.kt .entity-name','font-size:15px'),
  at('.kt[data-pic=media]','grid-column:span 2'),
  at('.kt[data-pic=unit]|.kt[data-pic=curve]|.kt[data-pic=climate]|.kt[data-pic=shade]','grid-column:auto'),
  at('.tile-edit-item>.kt','flex:1;width:100%'),
  at('.kt[data-pic=light]','min-height:196px'),
  at('.kt .p-lamp','height:78%'),
  // a colour the user gave to a single tile wins over the look
  at('.kt[data-tint]','--ground:var(--high)!important;--text:var(--ink)!important;--tone:var(--accent)!important'),
  // a page of its own is part of the same look, so its frame disappears
  at('.kit','background:none;border-radius:0;overflow:visible'),
  at('.kit>.kit-in|.kit>.kit-cols>.kit-in','padding-inline:0;padding-top:0'),
  at('.kit .kit-aside','border-radius:var(--k-radius)'),
  `@media(max-width:950px){${at('.entity-grid>.kt[data-pic=unit]|.entity-grid>.kt[data-pic=curve]','grid-column:span 2')}}`,
  `@media(max-width:600px){${at('.entity-grid:has(>.kt)','grid-template-columns:repeat(2,minmax(0,1fr));gap:12px')}${at('.kt','--pad:14px')}}`
].join('\n');

export const pageCSS = theme => `${scope}{${Object.entries(kitVars(theme)).map(([k,v])=>`--k-${k}:${v};`).join('')}}\n${tiles}\n${sizes}`;
