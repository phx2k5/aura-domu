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
  at('.kt .p-lamp','height:70%'),
  at('.kt[data-pic=unit]','align-content:flex-start'),
  // a colour the user gave to a single tile wins over the look
  at('.kt[data-tint]','--ground:var(--high)!important;--text:var(--ink)!important;--tone:var(--accent)!important'),
  // a page of its own is part of the same look, so its frame disappears
  at('.kit','background:none;border-radius:0;overflow:visible'),
  at('.kit>.kit-in|.kit>.kit-cols>.kit-in','padding-inline:0;padding-top:0'),
  at('.kit .kit-aside','border-radius:var(--k-radius)'),
  `@media(max-width:950px){${at('.entity-grid>.kt[data-pic=unit]|.entity-grid>.kt[data-pic=curve]','grid-column:span 2')}}`,
  `@media(max-width:600px){${at('.entity-grid:has(>.kt)','grid-template-columns:repeat(2,minmax(0,1fr));gap:12px')}${at('.kt','--pad:14px')}${at('.entity-grid>.kt[data-pic=shade]','grid-column:span 2;min-height:190px')}${at('.kt[data-pic=light] .entity-name','max-width:none')}${at('.kt[data-pic=light] .p-lamp','height:52%')}${at('.top','margin-bottom:20px')}${at('.f1-grid','grid-template-columns:minmax(0,1fr)!important')}${at('#energy .tile','min-height:0')}}`,
  `@media(min-width:1100px){${at('.heat-grid','grid-template-columns:calc((100% - 51px)/4) minmax(0,1fr)')}${at('.heat-foot:not(.custom,.no-gas,.rooms-foot)','grid-template-columns:calc((100% - 51px)/4) minmax(0,1fr) calc((100% - 51px)/4)')}}`
].join('\n');

// Aura's own tiles, heads and headings in the shape of the look. '|' separates selectors, '#' marks the panel form, '~' the glass form.
const rule = line => {
  const cut = line.indexOf('{'), form = {'#':'[data-form=panel]','~':'[data-form=glass]'}[line[0]];
  return line.slice(form ? 1 : 0,cut).split('|').map(s=>`${scope}${form || ''} ${s.replace(/^~/,'')}`).join(',')+line.slice(cut);
};
const own = `
.page-title|.stage[data-awake=false] .headline{font:700 clamp(28px,3.4vw,42px)/1.12 var(--k-title);letter-spacing:-.055em}
.section-head h2|.block-head h2{font:600 22px/1.2 var(--k-title);letter-spacing:-.035em}
.block-head h2 svg{display:none}
.brand{font-weight:700}
.nav button|.mini|.preset|.quiet{font-weight:600;letter-spacing:-.01em}
.nav button[aria-current]{font-weight:700}
.state-chip{font-weight:550}
.big-value{font-size:26px}
.p-number small{display:inline;margin:0 0 0 4px;font-size:.63em;color:inherit}
.value|.big-value|.energy-main|.wx-temp|.f1-name{font-weight:500;letter-spacing:-.05em}
.tile small|.note|.note-line{font-size:13px;letter-spacing:0}
.device-rows b|.entity-state b{font-weight:650}
.top{margin-bottom:30px}

.tile{--pad:18px;--tone:var(--k-tone2,var(--ink));padding:18px;gap:12px;transform:none}
.tile .label{gap:10px;font-size:16px;font-weight:700;letter-spacing:-.025em;line-height:1.2;max-width:100%}
.tile .label>svg:first-child|.media-card .entity-icon{box-sizing:border-box;flex:none;width:42px;height:42px;padding:10px;border:0;border-radius:14px;color:var(--tone);background:color-mix(in srgb,var(--tone) 13%,transparent);box-shadow:none}
~.tile .label>svg:first-child|~.media-card .entity-icon{border-radius:50%;color:var(--ink);background:#00000028}
.tile .tile-art|.tile .drawing{display:none}
.tile .arrow{opacity:0}
.tile .arrow:focus-visible{opacity:1}
.tile.active|.tile.room.active{border-color:var(--edge);background:var(--convex)}
.tile::before|.tile::after{display:none}
.tile:not(.cam)|.tile .card-body{justify-content:flex-start}
.tile.cam{padding:0}
.cam-off{padding-bottom:36px}
.person-ava{display:grid;place-items:center;padding:0;line-height:1}
.air{align-items:center}
.fb-meta|.fb-fix small{white-space:nowrap}
.fb-fix{grid-template-columns:58px 28px minmax(0,1fr) 20px}

[data-card=lights]|.room .bulb{--tone:var(--k-tone1)}
[data-card=climate]|.heat-room|.boiler|.ac-tile|#climate .tile.room.active{--tone:var(--k-tone3)}
[data-card=energy]|[data-card=security]|#energy .tile{--tone:var(--k-tone0)}
~.tile|~.media-card{--tone:var(--ink)!important}
.overview .tile{min-height:236px}
.overview .value{font-size:30px}
.overview .tile .p-lamp{inset-block-start:58px;inset-inline-end:4px;width:38%;height:92px}
#.overview .tile:has(.p-lamp,.p-window) small{max-width:56%}
.overview .tile .p-window{inset-block:76px auto;height:78px;width:30%}
.overview .tile:has(.p-pic) .label{max-width:calc(100% - 20px)}
.overview .spark{--accent:var(--k-tone0);--hot:var(--k-tone0);color:var(--k-tone0)}

~.overview .spark{--accent:#fff;--hot:#fff;color:#fff}
.dial{width:min(100%,190px);height:auto;aspect-ratio:220/150;margin:0}
.dial .mid{inset:auto 0 10%}
.dial .mid b{font-size:32px;font-weight:500;letter-spacing:-.05em}
.dial .mid span{font-size:13px}
.climate-row{display:grid;grid-template-columns:44px minmax(0,1fr) 44px;gap:2px 0;width:100%}
.climate-row .dial{grid-area:1/1/2/-1;justify-self:center}
.climate-row .round{grid-row:2;width:44px;height:44px;border:0;font-size:22px;font-weight:300;background:color-mix(in srgb,var(--ink) 6%,transparent);box-shadow:none}
.climate-row .round:last-child{grid-column:3}
.climate-row+small{display:grid;place-items:center;align-self:center;height:44px;max-width:calc(100% - 96px);margin:-56px 0 0;overflow:hidden;text-align:center;font-weight:650;line-height:1.15;color:var(--tone)}
~.climate-row+small{color:color-mix(in srgb,var(--k-accent) 45%,#fff)}
.card-body:has(>.climate-row){gap:12px}
~.dial{aspect-ratio:auto;display:grid;place-items:center;min-height:104px}
~.dial svg{display:none}
~.dial .mid{position:static}
~.dial .mid b{font-size:44px;font-weight:450}
.heat-rooms{grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:17px}
.heat-rooms .heat-room{padding-left:18px}
.valve-bar|.heat-room::before{display:none}
.climate-row{max-width:340px;margin-inline:auto}
.heat-room .label{display:grid;grid-template-columns:42px minmax(0,1fr);gap:0 10px}
.heat-room .label>svg{grid-row:1/3}
.heat-room .label small{margin:2px 0 0;overflow-wrap:anywhere}
.heat-room .card-body{justify-content:flex-start}
.kt .p-track{visibility:hidden}
.heat-room .modes|.tile:not(.ac-tile) .climate-row~.modes{justify-content:center;width:100%}
.heat-room .heat-note{align-self:center;text-align:center;font-size:13px}

.tile.room|.overview>.tile|.overview>*>.tile|.wx-stats .tile{container:box/inline-size}
.tile.room{min-height:190px;width:100%}
.room .value{font-size:19px;font-weight:550;letter-spacing:-.03em}
.room .room-target{display:block;margin-top:2px;font-size:13px}
.room .room-target .sep{display:none}
.room .bulb{border:0;box-shadow:none;background:color-mix(in srgb,var(--ink) 8%,transparent);color:var(--ink)}
#.room:has(.p-lamp) .label>svg{display:none}
#.room:has(.p-lamp) .label{margin-top:52px;max-width:62%}
#.tile.room{gap:5px}
#.room:not(:has(.p-lamp)) .label{flex-direction:column;align-items:flex-start}
#.room .bulb{top:18px;inset-inline:18px auto}
#.room .bulb[aria-pressed=true]{background:var(--k-tone1);color:#322312}
.room .p-lamp{height:66%}
~.tile.room{min-height:160px}
.room .p-pic::before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 81% 17%,#f8a6424d,transparent 61%)}
.room:not(.active) .p-halo|.room:not(.active) .p-pic::before|.tile.card:not(.active) .p-halo{opacity:0}
~.room .bulb{top:14px;right:14px;background:none}
~.room .bulb svg{display:none}
~.room .bulb::before{content:'';width:40px;height:24px;border-radius:24px;background:radial-gradient(circle at 12px 12px,#fff 8.5px,transparent 9.5px),#251c4166}
~.room .bulb[aria-pressed=true]::before{background:radial-gradient(circle at 28px 12px,#fff 8.5px,transparent 9.5px),var(--k-accent)}
~.room.active:has(.bulb){--ink:#301e3f;--muted:#65546f;--accent:#a9520e;background:#fff;color:#301e3f}
~.room.active:has(.bulb) .label>svg:first-child{background:#ffedd6;color:#b95a12}

.cards.blind-cards{grid-template-columns:repeat(auto-fill,minmax(250px,1fr))}
.blind{--accent:var(--k-tone2);--hot:var(--k-tone2)}
~.blind{--accent:#fff;--hot:#fff}
.blind .p-text{flex:1;justify-content:center;min-height:128px;max-width:56%}
~.blind .p-text{min-height:64px;max-width:none}
.blind .p-number{font-size:32px}
.blind .p-pic{overflow:visible}
.blind .p-window{inset-block:4px auto;inset-inline-end:8px;width:34%;height:122px}
.blind .label small{display:block;margin-top:2px}
.blind .blind-ctl .round{border:0;box-shadow:none;background:color-mix(in srgb,var(--ink) 6%,transparent)}

.media-card{position:relative;isolation:isolate;overflow:hidden;align-content:space-between;min-height:226px;padding:18px;border:0;border-radius:var(--k-radius)}
#.media-card{--tone:#fff;--ink:#fff;--muted:#e4e0ed;color:#fff;background:#20192e}
~.media-card{background:linear-gradient(112deg,#271934cc,#29163b88)}
.media-card>.p-pic{position:absolute;inset:0;z-index:-1;overflow:hidden;border-radius:inherit}
.media-card>.p-pic img{width:100%;height:100%;object-fit:cover}
.media-card>.p-pic::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#181629e8,transparent 90%),linear-gradient(transparent 35%,#110f22d9)}
.media-card[data-on=false]>.p-pic img{opacity:.35}
.media-card .media-head{order:-1}
#.media-card .entity-icon{background:#ffffff24}
.media-card .entity-name{font-size:16px;font-weight:700;letter-spacing:-.025em}
.media-card .entity-state{font-size:13px}
.media-card .p-now{min-height:34px;margin:0}
~.media-card .p-now{min-height:104px}
.media-card>.p-eq{inset-block:auto 34px;inset-inline-end:18px;display:none}
.media-card .media-ctl{justify-content:space-between;width:100%}
.media-card .media-ctl .round{width:44px;height:44px;border:0;box-shadow:none;background:none}
.media-card .media-ctl .round svg{width:21px;height:21px}
.media-card .media-ctl [data-cmd^=media_p]:not([data-cmd*=track]){width:50px;height:50px;background:#fff;color:#0e1420}
.media-card .media-ctl [data-cmd^=media_p]:not([data-cmd*=track]) svg{fill:currentColor}
.media-grid{grid-template-columns:repeat(auto-fill,minmax(min(100%,400px),1fr))}

.page-scene|.sec-hero{display:block;min-height:0;margin:0 0 20px;border-radius:0;overflow:visible;background:none!important;box-shadow:none}
.page-scene .wx-scene|.sec-hero .wx-scene{display:none!important}
.page-scene .wx-copy|.sec-hero .wx-copy{display:flex;flex-flow:row wrap;align-items:center;gap:8px 16px;padding:2px 0 8px}
.page-scene .date|.sec-hero .date{flex-basis:100%;font-size:15px;letter-spacing:0;text-transform:none}
.page-scene .date::before|.sec-hero .date::before{display:none}
.page-scene .page-scene-value|.sec-hero .sec-big{font:500 clamp(28px,3vw,36px)/1.1 var(--k-font);letter-spacing:-.05em}
.page-scene .chips|.sec-hero .chips{margin:0}
.room-banner{min-height:0;margin-bottom:20px;padding:4px 60px 4px 0;background:none;box-shadow:none;border-radius:0}
.room-banner .tile-art{display:none}
.weather-hero:not(.page-scene,.sec-hero)|.f1-hero{border-radius:var(--k-radius);background:var(--convex);box-shadow:none}
~.f1-hero{background:linear-gradient(112deg,#3a1a57,#48205f 55%,#5c2560)}

.stage[data-awake=false]:not([data-voice]){display:flex;flex-wrap:wrap;align-items:center;gap:14px 24px;min-height:0;padding:14px 0 6px;border-radius:0;overflow:visible;background:none;box-shadow:none}
.stage[data-awake=false]:not([data-voice])::before{display:none}
.stage[data-awake=false]:not([data-voice]) .stage-copy{flex:1 1 100%;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 24px;padding:0}
.stage[data-awake=false]:not([data-voice]) .headline{grid-area:1/1;align-self:end;max-width:none;margin:0}
.stage[data-awake=false]:not([data-voice]) .date{grid-area:2/1;font-size:16px;letter-spacing:0;text-transform:none}
.stage[data-awake=false] .date::before{display:none}
.stage[data-awake=false]:not([data-voice]) .clock{grid-area:1/2/3/3;align-self:center;margin:0;font:300 clamp(48px,6vw,76px)/1 var(--k-title);letter-spacing:-.06em}
.stage[data-awake=false]:not([data-voice]) #summary{grid-column:1/-1;margin-top:10px}
.stage[data-awake=false]:not([data-voice]) .stage-notices{flex:1 1 280px;order:2;padding:0}
.stage[data-awake=false]:not([data-voice]) .stage-foot{position:static;order:1;flex:1 1 260px;min-height:44px;margin:0;border:0;font-size:14px}
.stage[data-awake=false]:not([data-voice]) .orb-zone{order:0;flex:none;min-height:0;width:52px;height:52px;margin:0}
.stage[data-awake=false]:not([data-voice]) .orb-zone>:not(.orb){display:none}
.stage[data-awake=false]:not([data-voice]) .orb{width:44px}
`.trim().split('\n').filter(Boolean).map(rule).join('\n');
// The glass look has a bar beside the home page with the clock and the scenes, like its own page.
const bar = '~#home .stage[data-awake=false]:not([data-voice])';
const aside = `@media(min-width:1100px){${`
~#home{display:flow-root;position:relative}
~#home::before{content:'';position:absolute;inset:14px auto 0 0;width:270px;border-radius:var(--k-radius);background:#21143b42}
~#home>.section{margin-left:300px}
${bar}|~#home .presets{float:left;clear:left;box-sizing:border-box;position:relative;width:270px;margin:14px 0 0;padding:26px 22px 8px}
${bar} .stage-copy{display:flex;flex-direction:column;gap:6px}
${bar} .clock{order:-2;margin:0 0 6px;font-size:72px}
${bar} .date{order:-1}
${bar} .headline{margin-top:20px;font-size:24px;line-height:1.2;letter-spacing:-.035em}
${bar} .stage-notices|${bar} .stage-foot{flex:1 1 100%}
${bar} .stage-foot{flex-wrap:wrap}
${bar} .orb-zone{order:3}
~#home .presets{display:grid;gap:6px;margin:0;padding:8px 22px 26px;overflow:visible}
~#home .presets .preset{justify-content:flex-start;gap:14px;min-height:56px;padding:0;border:0;background:none;box-shadow:none;font-size:16px}
~#home .presets .preset svg{width:44px;height:44px;padding:11px;border-radius:50%;color:#fff;background:#ffffff20}
~#home .presets .preset[aria-pressed=true] svg{background:#fff;color:#482976}
~#home .rooms{grid-template-columns:repeat(3,minmax(0,1fr))}
`.trim().split('\n').map(rule).join('\n')}${scope}[data-form=glass]:not([data-home-cols]) #home .overview[data-n]{grid-template-columns:repeat(3,minmax(0,1fr))}}`;

// Tiles that share a phone or a tablet row
const narrow = `@container box (max-width:215px){${`
.tile .label{gap:8px;font-size:14px}
.tile .label>svg:first-child{width:34px;height:34px;padding:8px;border-radius:12px}
.room-info|.room .value{overflow-wrap:anywhere}
.room .value{font-size:16px}
#.room:has(.p-lamp) .label{margin-top:64px;max-width:100%}
#.room:not(:has(.p-lamp)) .label{gap:30px}
.room .p-lamp{width:50%;height:98px}
~.room .label{flex-direction:column;align-items:flex-start}
.overview .tile .p-lamp{inset-block-start:54px;width:36%;height:92px}
.overview .tile .p-window{inset-block:66px auto;height:52px;width:28%}
.overview .value{font-size:24px}
#.overview .tile:has(.p-window) small{max-width:48%}
.climate-row .round{width:36px;height:36px}
`.trim().split('\n').map(rule).join('\n')}}`;

export const pageCSS = theme => `${scope}{${Object.entries(kitVars(theme)).map(([k,v])=>`--k-${k}:${v};`).join('')}}\n${tiles}\n${sizes}\n${own}\n${aside}\n${narrow}`;
