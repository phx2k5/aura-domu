// The studio surface of the Designer: built-in looks, their landscapes and the page layout.
import {artURL, looks} from './art.mjs';
import {panel} from '../foundation/ui.mjs';
export {artSVG, artURL, looks} from './art.mjs';
export const accents = Object.freeze(['#73ead1','#8fbaff','#c0a3ff','#ff9eb9','#ffb76e','#f6df78']);

export const fills = Object.freeze(['#1f232c','#182c49','#3d2539','#14383b','#f5f3ee','#f4c95d']);

// The local image store takes photos only, so a chosen landscape is rendered once.
export async function artFile(doc,look) {
  const image = doc.createElement('img');
  image.src = artURL(look);
  await image.decode();
  const canvas = doc.createElement('canvas');
  Object.assign(canvas,{width:1600,height:736});
  canvas.getContext('2d').drawImage(image,0,0,1600,736);
  const blob = await new Promise(done=>canvas.toBlob(done,'image/jpeg',.9));
  return new File([blob],look.name+'.jpg',{type:'image/jpeg'});
}

// The finished templates. Each is a whole page style with its own colours.
export const templates = Object.freeze([
  {variant:'aura', name:'Aura', surface:'#1f232c', accent:'#f0a080', text:'#ffffff'},
  {variant:'landscape', name:'Landschaft', surface:'#182c49', accent:'#67e8d0', text:'#ffffff', look:1},
  {variant:'clear', name:'Klar', surface:'#f5f3ee', accent:'#2f6f5e', text:'#1d1d1b'},
  {variant:'wall', name:'Wandpanel', surface:'#141414', accent:'#c8ff3d', text:'#ffffff'}
]);
// All inputs are optional, so a home without one of these devices still gets the page.
const inputs = [['mainLight','light'],['cover','cover'],['temperature','sensor','temperature'],['player','media_player'],['sensor','sensor']]
  .map(([role,domain,deviceClass],i)=>({id:i+1,role,domain,...(deviceClass && {deviceClass}),required:false}));
export function templateDesign({variant,surface,accent,text}) {
  return {kind:'aura-domu-design',v:2,type:'complete',
    theme:{v:1,variant,tokens:{surface,accent,text,opacity:100}},
    layout:{v:1,tab:{role:'room',icon:'spark',hero:'rooms'},inputs,
      tiles:inputs.map(i=>({id:'t'+i.id,type:i.role==='player' ? 'media' : 'entity',input:i.id})),
      groups:[{id:'g1',placements:inputs.map(i=>({id:'p'+i.id,tile:'t'+i.id}))}]}};
}
// Landscapes stay out of the file. The colours tell which built-in one belongs to a design.
export function lookOf({theme}) {
  if (!theme || (theme.variant || 'landscape') !== 'landscape') return null;
  return looks.find(l=>l.surface === theme.tokens.surface && l.accent === theme.tokens.accent) || null;
}

const words = {
  de:{choose:'Wähle eine Vorlage',take:'nehmen',mine:'Meine Designs',ownFile:'Eigene Datei öffnen',
    texts:{aura:'Wie Aura domu: warm, dunkel, mit Orb.',landscape:'Großes Bild oben, Kacheln darunter.',clear:'Hell und ruhig. Eine Liste statt Kacheln.',wall:'Riesige Uhr und runde Knöpfe für die Wand.'},
    morning:'Guten Morgen',day:'Guten Tag',evening:'Guten Abend',style:'Stil',colour:'Farbe wählen',tap:'Tippe oben auf eine Kachel.',
    other:'Anderes Gerät',hide:'Ausblenden',unhide:'Ausgeblendete wieder zeigen',small:'Klein',wide:'Breit',big:'Groß',
    all:'Alle Geräte',more:'Mehr Einstellungen',tools:'Weitere Werkzeuge',room:'Wohnzimmer',symbol:'Farbe',fill:'Hintergrund der Kachel',plain:'Standardfarben',picked:'Geräte sind vorausgewählt. Unter „Kacheln“ kannst du sie ändern.',design:'Gestaltung',looks:'Looks',tiles:'Kacheln',ready:'Fertige Looks',preview:'Vorschau',own:'Eigenes Bild'},
  en:{choose:'Choose a template',take:'use',mine:'My designs',ownFile:'Open your own file',
    texts:{aura:'Like Aura domu: warm, dark, with the orb.',landscape:'Large picture on top, tiles below.',clear:'Light and calm. A list instead of tiles.',wall:'Huge clock and round buttons for the wall.'},
    morning:'Good morning',day:'Good afternoon',evening:'Good evening',style:'Style',colour:'Choose a colour',tap:'Tap a tile above.',
    other:'Other device',hide:'Hide',unhide:'Show hidden again',small:'Small',wide:'Wide',big:'Large',
    all:'All devices',more:'More settings',tools:'More tools',room:'Living room',symbol:'Colour',fill:'Tile background',plain:'Default colours',picked:'Devices are preselected. Change them under “Tiles”.',design:'Design',looks:'Looks',tiles:'Tiles',ready:'Ready looks',preview:'Preview',own:'Own image'}
};
export const lookWords = language=>words[language] || words.en;

export const studioCSS = `
dialog .kit .kt :disabled{opacity:1}
  .ad {height:100%;display:flex;flex-direction:column}
  .ad>[role=alertdialog] {position:fixed;z-index:5;inset:auto 16px 16px;padding:16px;border-radius:16px;background:var(--ui-raised);box-shadow:0 12px 40px #0008}
  .ad-top {display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:12px 130px 12px 20px;background:var(--card-background-color);border-bottom:1px solid var(--line)}
  .ad-brand {margin-inline-end:auto;font-size:20px;letter-spacing:-.6px;font-weight:700}
  .ad-brand span {font-weight:400;color:var(--secondary-text-color)}
  ${panel} .ad .ad-save {background:var(--ui-main);color:var(--ui-on-main);border-color:transparent}
  .ad-main {flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) 350px}
  .ad-preview {min-height:0;overflow:auto;padding:10px clamp(10px,3vw,48px) 32px;background:radial-gradient(var(--line) .8px,transparent 1px) 0 0/18px 18px}
  .ad-preview>.device-actions {justify-content:center;margin-bottom:10px}
  .ad-preview>p {margin:4px 0;text-align:center}
  .ad-frame {max-width:760px;margin:0 auto;border:1px solid var(--line);border-radius:22px;overflow:hidden;background:var(--preview-base)}
  .ad-hero {position:relative;min-height:140px;display:flex;flex-direction:column;justify-content:flex-end;padding:18px 24px 14px;color:#fff;text-shadow:0 1px 8px #0009;isolation:isolate}
  .ad-hero>img {position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center top;z-index:-2}
  .ad-hero::after {content:'';position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,#061522b0,transparent 65%)}
  .ad-hero small {font-weight:700;letter-spacing:.13em;text-transform:uppercase;font-size:11px}
  .ad-hero strong {font-size:clamp(26px,4vw,36px);letter-spacing:-1px;line-height:1.15;overflow-wrap:anywhere}
  .ad-frame:not(.kit) .design-tile>article {border:1px solid #ffffff24;border-radius:18px;box-shadow:0 8px 22px #0003}
  .ad-panel {min-height:0;overflow:auto;padding:18px;background:var(--card-background-color);border-inline-start:1px solid var(--line)}
  ${panel} .ad-panel .ad-advanced {width:100%;margin:16px 0 0;display:flex;align-items:center;justify-content:space-between}
  .ad-advanced::after {content:'＋' / ""}
  .ad-advanced[aria-expanded=true]::after {content:'−' / ""}
  .ad-panel h3 {margin:0 0 10px;font-size:19px;letter-spacing:-.4px}
  .ad-panel h4 {margin:18px 0 10px;font-size:14px}
  .ad-panel .device-actions {margin:8px 0}
  .ad-panel label {display:block;margin:10px 0;font-weight:600;font-size:13px}
  ${panel} .ad .ad-tabs {display:grid;grid-template-columns:repeat(3,1fr);margin:14px 0;border-bottom:1px solid var(--line)}
  ${panel} .ad .ad-tabs button {border:0;border-bottom:2px solid transparent;border-radius:0;background:none;color:var(--secondary-text-color);font-size:14px;min-height:46px}
  ${panel} .ad .ad-tabs button[aria-pressed=true] {color:var(--ink);border-bottom-color:var(--ink);background-color:transparent}
  .ad-looks {display:grid;grid-template-columns:1fr 1fr;gap:9px}
  ${panel} .ad .ad-looks button {height:84px;display:flex;align-items:flex-end;padding:9px 11px;background-size:cover!important;background-position:center 40%!important;color:#fff;text-shadow:0 1px 5px #000;border:2px solid #ffffff22}
  ${panel} .ad .ad-looks button:first-child {grid-column:1/-1;height:56px}
  ${panel} .ad .ad-looks button[aria-pressed=true] {border-color:var(--ink);color:#fff}
  ${panel} .ad .ad-accents {display:flex;flex-wrap:wrap;gap:10px}
  ${panel} .ad .ad-accents button {width:40px;height:40px;border-radius:50%;padding:0;border:3px solid var(--card-background-color)}
  ${panel} .ad .ad-accents button[aria-pressed=true] {outline:2px solid var(--primary-text-color)}
  .ad-hero :is(time,.ad-greet,.ad-orb,.ad-chips) {display:none}
  [data-variant=aura]>.ad-hero {min-height:178px;justify-content:center;text-shadow:none;margin:10px 10px 0;border-radius:18px;background:linear-gradient(120deg,#20242d,#2c2224);padding:16px 130px 16px 18px}
  [data-variant=aura]>.ad-hero :is(img,small,strong),[data-variant=clear]>.ad-hero :is(img,small,strong),[data-variant=wall]>.ad-hero :is(img,strong) {display:none}
  [data-variant=aura]>.ad-hero::after,[data-variant=clear]>.ad-hero::after,[data-variant=wall]>.ad-hero::after {display:none}
  [data-variant=aura]>.ad-hero time {display:block;font-size:44px;font-weight:300;letter-spacing:-2px;line-height:1.05}
  [data-variant=aura]>.ad-hero .ad-greet {display:block;font-size:15px}
  [data-variant=aura]>.ad-hero .ad-chips {display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
  [data-variant=aura] {background:var(--hero-fill,#1f232c)}
  .design-tile .entity-icon {background:color-mix(in srgb,currentColor 12%,transparent)}
  .ad-chips span {padding:4px 10px;border-radius:99px;background:#ffffff14;font-size:12px}
  [data-variant=aura]>.ad-hero .ad-orb {display:block;position:absolute;right:22px;top:50%;translate:0 -50%;width:62px;height:62px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,var(--orb,#f0a080) 45%,#3a2a2c);box-shadow:0 0 0 20px color-mix(in srgb,var(--orb,#f0a080) 28%,transparent)}
  [data-variant=clear] {border-color:#d8d5cc}
  [data-variant=clear]>.ad-hero {min-height:0;text-shadow:none;color:var(--hero-text,#1d1d1b);background:var(--hero-fill,#f5f3ee);padding:26px 22px 6px;font-family:Georgia,'Times New Roman',serif}
  [data-variant=clear]>.ad-hero .ad-greet {display:block;font-size:34px;letter-spacing:-1px}
  [data-variant=clear]>.ad-hero .ad-chips {display:flex;flex-wrap:wrap;gap:14px;opacity:.75}
  [data-variant=clear] .ad-chips span {padding:0;background:none;font-size:14px}
  [data-variant=clear] .design-grid {grid-template-columns:minmax(0,1fr)!important;gap:0}
  [data-variant=clear] .design-tile {grid-column:auto!important;grid-row:auto!important;min-height:0}
  ${panel} [data-variant=clear] .design-tile>article,[data-variant=clear] .design-tile>article {border:0;border-bottom:1px solid #00000022;border-radius:0;box-shadow:none;font-family:Georgia,'Times New Roman',serif}
  [data-variant=wall] {background:#000}
  [data-variant=wall]>.ad-hero {min-height:0;align-items:center;text-shadow:none;background:#000;padding:22px 12px 6px}
  [data-variant=wall]>.ad-hero time {display:block;order:-1;font-size:clamp(68px,16vw,112px);font-weight:200;letter-spacing:-4px;line-height:1}
  [data-variant=wall] .design-group>.design-grid {grid-template-columns:repeat(var(--design-columns,2),minmax(0,1fr))}
  .ad-frame[data-variant=wall]:not(.kit) .design-tile>article {aspect-ratio:1;width:100%;max-width:240px;margin:auto;border-radius:50%;border:2px solid color-mix(in srgb,var(--accent,#c8ff3d) 70%,transparent);justify-content:center;text-align:center;box-shadow:none}
  ${panel} .ad-frame[data-variant=wall]:not(.kit) .design-tile>.entity {flex-flow:column nowrap;gap:10px;padding:12px}
  ${panel} .ad-frame[data-variant=wall]:not(.kit) .design-tile>.entity .entity-main {flex:none!important;flex-direction:column;width:100%;padding:0!important;text-align:center}
  .ad-frame[data-variant=wall]:not(.kit) .design-tile>.entity .dim {flex:none;width:62%;margin:0}
  .ad-gallery {box-sizing:border-box;height:100%;overflow:auto;padding:16px;display:grid;gap:18px;align-content:start;justify-content:center;grid-template-columns:repeat(auto-fit,minmax(min(100%,310px),390px))}
  .ad-gallery>:is(h2,p,details,.ad-mine) {grid-column:1/-1;margin:0}
  .ad-gallery>.ad-off {grid-column:1/-1;border:1px solid var(--line);background:var(--card-background-color);border-radius:16px;padding:8px 14px}
  .ad-gallery>.ad-online {grid-column:1/-1;display:grid;gap:10px;justify-items:start;border-top:1px solid var(--line);padding-top:18px}
  .ad-online>* {margin:0}
  .ad-online>input {width:100%;max-width:390px;box-sizing:border-box;min-height:46px;background:var(--soft);color:inherit;border:1px solid var(--line);border-radius:10px;padding:8px}
  .ad-online p {color:var(--secondary-text-color);max-width:760px}
  .ad-gallery .ad-wait {height:330px;border:1px solid var(--line);border-radius:20px;background:var(--soft)}
  .ad-gallery .ad-mine {display:grid;gap:12px;min-width:0}
  .ad-gallery .ad-mine>.device-actions {border:1px solid var(--line);background:var(--card-background-color);border-radius:16px;padding:12px}
  .ad-gallery .ad-mine strong {width:100%;font-size:16px}
  .ad-gallery .ad-mine .device-actions button {flex:1 0 auto;max-width:100%;text-align:center}
  .ad-gallery .ad-mine .device-actions>span {width:100%;color:var(--secondary-text-color)}
  .ad-gallery .ad-mine p {margin:0;color:var(--secondary-text-color)}
  .ad-library-nav {display:flex;gap:6px;grid-column:1/-1}
  ${panel} .ad .ad-library-nav button {flex:1;min-height:48px;overflow-wrap:anywhere;padding:7px}
  .ad-gallery input {max-width:100%;min-width:0}
  .ad-gallery .ad-card>details:only-of-type {margin-top:0}
  .ad-card>p+details {margin-top:auto!important}
  .ad-card>div:first-child {cursor:pointer}
  .ad-gallery .ad-card details details summary {background:transparent;color:var(--ink)}
  .ad-gallery .ad-card .device-actions button:first-child {flex-basis:100%}
  .ad-gallery .ad-mine>details .device-actions {margin:10px 0}
  .ad-gallery .ad-mine {max-width:760px;width:100%;margin-inline:auto}
  .ad-gallery .ad-mine summary {color:var(--secondary-text-color)}
  .ad-gallery .ad-card select {border-radius:8px;padding:8px;background:var(--soft);color:inherit}
  .ad-gallery .ad-card details[open] {scroll-margin:12px}
  .ad-gallery .ad-card summary {background:var(--soft);color:var(--ink);text-align:center;border-radius:12px}
  .ad-gallery .ad-card details[open] summary {margin-bottom:10px}
  .ad-gallery .ad-card .device-actions button {flex:1;min-height:46px}
  .ad-gallery .ad-card label {display:block}
  .ad-gallery .ad-card input {background:var(--soft);color:inherit;border:1px solid var(--line);border-radius:10px;padding:8px}
  .ad-gallery .ad-card {min-width:0}
  .ad-card .ad-thumb {cursor:pointer;pointer-events:auto}
  .ad-gallery h2 {padding-inline-end:100px;outline:none}
  .ad-gallery .ad-card>details>summary {list-style:none}
  .ad-gallery .ad-card>details>summary::after {content:' ＋' / ""}
  .ad-gallery .ad-card>details[open]>summary::after {content:' −' / ""}
  .ad-gallery .ad-card .device-actions button {text-align:center;justify-content:center}
  .ad-gallery .ad-card summary {overflow-wrap:anywhere}
  .ad-gallery .ad-card details[open]>summary {background:var(--ui-pressed);color:var(--ink)}
  .ad-gallery .ad-mine:only-of-type {min-width:0}
  .ad-card {display:flex;flex-direction:column;gap:6px}
  .ad-thumb {height:330px;overflow:hidden;border:1px solid var(--line);border-radius:20px;background:var(--thumb);color:var(--thumb-text);pointer-events:none}
  .ad-thumb>.ad-frame {max-width:none;zoom:.75;border:0;border-radius:0;background:var(--thumb)}
  .ad-thumb .design-grid {padding:0}
  .ad-thumb .ad-board {padding:12px}
  .ad-thumb.ad-kit {container-type:inline-size}
  .ad-thumb.ad-kit>.kit {zoom:.6;min-height:560px}
  .ad-frame.kit {padding:18px}
  .ad-frame.kit>div {border-radius:0!important;overflow:visible!important}
  .ad-frame.kit .ad-board,.ad-frame.kit>div>div {background:none!important;color:inherit!important;padding:0!important}
  .ad-frame.kit .design-tile>article {flex:1 0 auto;border-radius:var(--k-radius)}
  .ad-frame.kit[data-flow] .kit-grid.design-grid {grid-template-columns:repeat(var(--design-columns),minmax(0,1fr))}
  .ad-frame.kit[data-flow] .kit-grid>.design-tile.design-tile:has(>.kt) {grid-column:auto}
  .ad-frame.kit[data-flow] .kit-grid>.design-tile.design-tile:is(:has(>[data-pic=media]),:has(>[data-span='2'])) {grid-column:span 2}
  .ad-frame.kit[data-flow] .kit-grid>.design-tile.design-tile:has(>[data-span='3']) {grid-column:1/-1}
  .ad-frame.kit .design-group+.design-group {margin-top:22px}
  .ad-card h3 {margin:4px 0 0;font-size:18px}
  .ad-card p {margin:0;color:var(--secondary-text-color)}
  ${panel} .ad .ad-card>.ad-take {margin-top:auto;text-align:center;justify-content:center;border-radius:12px;background:var(--ui-main);color:var(--ui-on-main);border:0;min-height:48px;font-size:15px}
  ${panel} .ad .ad-quick~* .ad-accents button,${panel} .ad .ad-accents button {box-shadow:0 0 0 1px var(--line)}
  .ad-styles {display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:12px}
  .ad-quick {display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}
  ${panel} .ad .ad-quick button {flex:1;min-height:48px;font-size:14px;white-space:nowrap}
  .ad-quick strong {flex-basis:100%;text-align:center;font-size:15px}
  .ad-hint {text-align:center;color:var(--secondary-text-color)}
  .ad-panel summary,.ad-gallery summary {cursor:pointer;padding:12px 0;color:var(--secondary-text-color);font-weight:600}
  .ad-frame .ad-board>.design-group {min-width:0}
  [data-variant=clear]>div {border-radius:0!important}
  [data-variant=clear] .entity-icon {background:#0000000d}
  ${panel} .ad .ad-styles button {padding:8px 2px;font-size:12px;overflow-wrap:normal;white-space:nowrap}
  ${panel} .ad .ad-quick [data-move] {flex-basis:45%}
  .ad-hidden {position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  .ad [hidden] {display:none!important}
  @media(max-width:800px){
    .ad-top {padding:8px 56px 8px 8px;gap:4px;flex-wrap:nowrap}
    .ad-brand {display:none}
    ${panel} .ad .ad-top button {min-width:40px;min-height:44px;padding:6px 7px;font-size:12px;overflow-wrap:anywhere}
    ${panel} .ad .ad-top button:is(.ad-icon) {font-size:0;display:grid;place-items:center}
    .ad-icon::before {content:attr(data-icon) / "";font-size:19px}
    .ad-top .ad-save {margin-inline-start:auto}
    .ad-main {display:flex;flex-direction:column}
    .ad-preview {flex:1 1 0;padding:8px 10px}
    .ad-panel {flex:0 0 auto;max-height:46%;display:flex;flex-direction:column;border-inline-start:0;border-top:1px solid var(--line);border-radius:20px 20px 0 0;padding:10px 14px 0}
    .ad-panel>* {flex-shrink:0}
    .ad-panel>h3,.ad-preview>.device-actions,.ad-panel h4 {display:none}
    ${panel} .ad .ad-tabs {order:9;position:sticky;bottom:0;z-index:2;background:var(--card-background-color);margin:8px -14px 0;padding:6px 8px;border-top:1px solid var(--line);border-bottom:0}
    ${panel} .ad .ad-tabs button {border-radius:12px;border:0;min-height:48px}
    ${panel} .ad .ad-tabs button[aria-pressed=true] {background-color:var(--ui-pressed)}
    ${panel} .ad .ad-accents {justify-content:space-between;flex-wrap:nowrap}
    ${panel} .ad .ad-looks {display:flex}
    ${panel} .ad .ad-looks button,${panel} .ad .ad-looks button:first-child {flex:1;min-width:0;height:54px;font-size:0;padding:0;background-position:68% 40%!important}
    .ad .design-tile:not([data-selected]) .design-bar {display:none!important}
    .ad-hero {min-height:118px;padding:12px 16px 10px}
    .ad:has([data-arranging]) .ad-hero {display:none}
  }
`;
