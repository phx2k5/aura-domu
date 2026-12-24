// Tiles with drawn pictures: lamps that glow, a window with a blind, a thermostat dial, curves and a night skyline.
// The markup in icon, toggle, extra, dim, chips and more.* comes from Aura itself. Everything else is escaped here.
import {inkOn} from './kit.mjs';

const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const many = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
const num = v => Number(v).toFixed(1).replace(/\.0$/,'');
const svgURL = svg => 'data:image/svg+xml,'+encodeURIComponent(svg);
const ramp = (id,colors,axis = 'x2="0" y2="1"') => `<linearGradient id="${id}" ${axis}>${colors.map((c,i)=>`<stop offset="${num(i/(colors.length-1)*100)}%" stop-color="${c}"/>`).join('')}</linearGradient>`;

// A lamp counts as standing when its icon says so. Otherwise ceiling and standing lamps take turns.
export const standing = (row,index = 0) => /lamp/.test(row.attrs?.icon || '') ? /floor|desk|table|standing|lamp$/.test(row.attrs.icon) && !/ceiling/.test(row.attrs.icon) : index % 2 === 1;

function fixture(id,stand,on) {
  const metal = ramp(id+'m',['#191c24','#575358','#35343a','#14131a'],'x2="1" y2=".15"');
  const halo = `<radialGradient id="${id}h"><stop stop-color="#ffe4a8" stop-opacity=".85"/><stop offset="1" stop-color="#ffab49" stop-opacity="0"/></radialGradient>`;
  const shade = ramp(id+'s',on ? ['#bc7539','#ffdb95','#fff1bb','#e59648'] : ['#353539','#66636a','#44464b','#222229'],'x2="1" y2=".05"');
  const rim = on ? '#ffde91' : '#70747b';
  return `<svg class="p-lamp" viewBox="0 0 150 215" preserveAspectRatio="xMidYMin meet"><defs>${metal}${halo}${stand ? shade : ''}</defs>`+(stand
    ? `<ellipse cx="83" cy="192" rx="37" ry="6" fill="url(#${id}m)" stroke="#a5977f" stroke-opacity=".35"/><path stroke="#18181c" stroke-width="7" d="M83 96V190"/><path stroke="#ad895d" stroke-width="2" d="M81 96V190"/>
      <ellipse class="p-halo" cx="83" cy="103" rx="76" ry="56" fill="url(#${id}h)"/><path d="M48 43Q83 39 118 43L131 106Q83 114 35 106Z" fill="url(#${id}s)"/>
      <path stroke="#42281a" opacity=".18" d="${many(34,i=>`M${49+2*i} 43L${num(36+i*2.8)} 106`)}"/><ellipse cx="83" cy="106" rx="48" ry="4" fill="${rim}"/>`
    : `<path d="M76 0v60" stroke="#13131a" stroke-width="4"/><rect x="67" y="46" width="18" height="25" rx="4" fill="url(#${id}m)"/>
      <path fill="url(#${id}m)" stroke="#d3b88a" stroke-opacity=".27" d="M19 111Q24 77 63 63L66 59H86L89 63Q130 78 133 111Z"/><ellipse cx="76" cy="111" rx="57" ry="10" fill="${rim}"/>
      <ellipse cx="76" cy="110" rx="49" ry="6" fill="${on ? '#fffbd9' : '#333333'}"/><ellipse class="p-halo" cx="76" cy="134" rx="90" ry="74" fill="url(#${id}h)"/>`)+'</svg>';
}

const hills = svgURL(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 150" preserveAspectRatio="none">${ramp('s',['#284477','#779adc','#ffca9b','#ac8aa2'])}<path fill="url(#s)" d="M0 0h100v150H0Z"/><circle cx="69" cy="80" r="11" fill="#fff3c8"/>
<path fill="#667197" d="M0 86 31 73 66 101 100 83V150H0Z"/><path fill="#394972" d="M0 119 27 96 53 110 86 90 100 94V150H0Z"/><path fill="#1e2b45" d="M0 108 43 122 67 120 100 103V150H0Z"/></svg>`);

// Drawn from a fixed seed, so the city always looks the same.
function skyline() {
  let seed = 448;
  const rand = () => (seed = seed*16807%2147483647)/2147483647;
  const row = (base,color,min,max) => {
    let walls = '', lit = ['','',''];
    for (let i = 0; i < 46; i++) {
      const x = i*18, y = base-rand()*max, w = min+rand()*18;
      walls += `M${x} ${num(y)}h${num(w)}v200h-${num(w)}zm4 0v-5h7v5zm2 0h1v-${num(rand()*23)}h-1z`;
      for (let j = 0; j < 20; j++) if (rand() > .64) lit[Math.floor(rand()*3)] += `M${x+4+j%3*4} ${num(y+5+Math.floor(j/3)*6)}h2.5v2h-2.5z`;
    }
    return `<path fill="${color}" d="${walls}"/>`+lit.map((d,i)=>`<path fill="#ffb881" opacity="${[.2,.5,.85][i]}" d="${d}"/>`).join('');
  };
  return svgURL(`<svg xmlns="http://www.w3.org/2000/svg" width="820" height="340" viewBox="0 0 820 340">${ramp('d',['#282365','#a8569b','#ff977b','#813969'])}<rect width="820" height="340" fill="url(#d)"/>
<g fill="#ffdbcf">${many(110,()=>`<circle cx="${num(rand()*820)}" cy="${num(rand()*126)}" r="${num(rand()*1.25)}" opacity="${num(rand())}"/>`)}</g><circle cx="595" cy="142" r="63" fill="#ffdaac"/><circle cx="595" cy="142" r="61" fill="#fff0c8"/>
<g stroke="#ffb8a1" opacity=".5">${many(29,()=>`<path d="M${num(rand()*820)} ${num(92+rand()*90)}h${num(rand()*116)}" stroke-width="${num(rand()*3)}"/>`)}</g>
<path fill="#98537c" d="M0 196L310 171 375 185 468 157 530 177 657 157 733 121 820 172V340H0Z"/><path fill="#744574" d="M0 213L354 165 508 194 572 175 621 189 766 142 820 128V340H0Z"/>
${row(228,'#623c6a',13,45)}<g stroke="#452959" fill="none"><path stroke-width="4" d="M660 239Q680 205 681 102Q685 204 705 239M681 116V65M666 190H698M674 127H690"/><path d="m670 201 22-18-15-20 9-14-6-12m17 66-24-20 14-20-9-14 6-12"/></g>
${row(273,'#372852',21,67)}${row(324,'#201e39',26,82)}<g fill="none" stroke="#1b172f"><path stroke-width="8" d="m762 340-12-280"/><path stroke-width="5" d="M722 75h56m-50 13h49m-36 32h32"/>
<path stroke-width="1.7" d="M722 75Q575 220 296-20M775 75Q564 190 326-20M750 89Q580 232 290-30M751 86q48 36 130 45M744 120q88 45 172 32M754 128Q617 255 395 198M748 144Q567 274 387 204"/></g></svg>`);
}
let city;

const arc = 'M30.3 145a92 92 0 1 1 159.4 0';
function dial(id,part) {
  const angle = (150+240*part)*Math.PI/180;
  return `<svg viewBox="0 0 220 150">${ramp(id+'a',['#ffbd73','#ff835b'],'x2="1" y2="0"')}<g stroke-width="1.5">${many(41,i=>`<path transform="rotate(${i*6-120} 110 99)" d="M110 19v${i%5 ? 4 : 8}" stroke="${i <= part*40 && part ? '#ffb67e' : '#647086'}"/>`)}</g>
    <g stroke-width="8" stroke-linecap="round" fill="none"><path d="${arc}" stroke="#353d4c"/>${part ? `<path d="${arc}" pathLength="100" stroke="url(#${id}a)" stroke-dasharray="${num(part*100)} 101"/>` : ''}</g>
    ${part ? `<circle cx="${num(110+92*Math.cos(angle))}" cy="${num(99+92*Math.sin(angle))}" r="6.5" stroke="#ff9764" stroke-width="3" fill="#fff"/>` : ''}</svg>`;
}

// Real readings of the last hours as a soft line in a 550 x 80 box. Fewer than three readings give no line.
// A band is the part of the height it may use, so two curves stay apart.
export function curvePath(points,hours,now = Date.now(),[top,bottom] = [10,72]) {
  const from = now-hours*36e5, seen = (points || []).filter(p=>Number.isFinite(p.v) && p.t >= from && p.t <= now+3e5);
  if (seen.length < 3) return null;
  const step = Math.ceil(seen.length/48), line = seen.filter((_,i)=>i % step === 0 || i === seen.length-1);
  const low = Math.min(...line.map(p=>p.v)), high = Math.max(...line.map(p=>p.v)), span = Math.max(high-low,1), rest = (span-(high-low))/2;
  const at = line.map(p=>[Math.min(1,(p.t-from)/(hours*36e5))*550,bottom-(p.v-low+rest)/span*(bottom-top)]);
  const d = at.reduce((path,[x,y],i)=>{ if (!i) return `M${num(x)} ${num(y)}`; const [a,b] = at[i-1], half = (a+x)/2; return path+`C${num(half)} ${num(b)} ${num(half)} ${num(y)} ${num(x)} ${num(y)}`; },'');
  return {d,start:at[0][0],end:at.at(-1)};
}
const line = (curve,color) => `<g style="color:${color}"><path class="p-line" d="${curve.d}"/><circle cx="${num(curve.end[0])}" cy="${num(curve.end[1])}" r="4" fill="currentColor"/></g>`;

// "23,8 °C" becomes a value and its unit, "On · 35%" a word and a detail.
export function splitState(text) {
  const [head,...rest] = String(text ?? '').split(' · ');
  const m = /^([-−+]?\d[\d.,\u00a0\u202f' ]*)\s?(.{0,12})$/u.exec(head.trim());
  return m ? {number:m[1].trim(),unit:m[2].trim(),rest:rest.join(' · ')} : {word:head.trim(),rest:rest.join(' · ')};
}
const read = (state,live) => {
  const {number,unit,word,rest} = splitState(state);
  return `<span class="p-number${number ? '' : ' p-word'}"${live ? ' data-live' : ''}>${esc(number || word)}${number && unit ? `<small>${esc(unit)}</small>` : ''}</span>${rest ? `<span class="p-note">${esc(rest)}</span>` : ''}`;
};
const percent = lv => `<span class="p-number"><span data-live>${lv}</span><small>%</small></span>`;

export function levelOf({id = '',state,attrs = {},kind}) {
  const n = v => v == null || v === '' || !Number.isFinite(Number(v)) ? null : Math.max(0,Math.min(100,Math.round(Number(v))));
  if (id.startsWith('light.') || kind === 'light') return state === 'on' ? n((attrs.brightness ?? 255)/2.55) : 0;
  if (id.startsWith('cover.') || id.startsWith('valve.')) return n(attrs.current_position) ?? ({open:100,closed:0})[state] ?? null;
  return null;
}
export function pictureOf(row,more = {}) {
  const domain = row.id.split('.')[0];
  return domain === 'light' || row.kind === 'light' || more.lamp ? 'light' : domain === 'climate' ? 'climate' : domain === 'media_player' ? 'media' : domain === 'cover' && more.shade ? 'shade'
    : domain === 'sensor' && ['temperature','humidity'].includes(row.attrs?.device_class) ? 'curve' : 'unit';
}
const toneIndex = {curve:0,light:1,shade:2,climate:3};

export function panelTile({kit,tokens},{row,name,state,icon = '',toggle = '',extra = '',dim = '',chips = '',open,on = false,off = false,warn = false,more = {}},own = {}) {
  const glass = kit.form === 'glass', kind = pictureOf(row,more), lv = off ? null : levelOf(kind === 'light' ? {...row,kind} : row), tones = kit.tones || [];
  const ground = own.surface || tokens.surface, text = inkOn(ground,own.text || tokens.text);
  const fresh = row.id.startsWith('lock.') ? row.state === 'locked' : row.attrs?.device_class ? !warn : null;
  const tone = own.accent || (glass ? tokens.text : kind === 'media' ? text : kind !== 'unit' ? tones[toneIndex[kind]] : fresh ? tones[0] : fresh === false ? tones[3] : on ? tones[2] : null) || text;
  const id = esc(row.id), uid = 'p'+String(more.uid || '')+row.id.replace(/\W/g,'_')+(on ? '1' : '0'), badge = `<span class="p-badge">${icon}</span>`, label = `<span class="entity-name">${esc(name)}</span>`;
  const head = `<span class="p-head">${badge}${label}</span>`, details = (inside,target = open || row.id) => `<button class="entity-main" data-act="details" data-id="${esc(target)}" title="${esc(target)}">${inside}</button>`;
  const pic = inside => `<span class="p-pic" aria-hidden="true">${inside}</span>`;
  let body;
  if (kind === 'light') {
    const value = !off && on && row.attrs?.brightness != null ? percent(lv) : read(state), slide = dim || '<i class="p-track" aria-hidden="true"></i>';
    body = details((glass ? badge : pic(fixture(uid,standing(row,more.turn),on && !off)))+`<span class="p-text">${label}${value}${chips}</span>`)+toggle+extra+slide;
  } else if (kind === 'shade') {
    const {word} = splitState(state);
    body = details(head+(glass ? '' : pic(`<span class="p-window"><img src="${hills}" alt=""><i class="p-slats"></i></span>`))+`<span class="p-text">${!off && lv != null ? percent(lv)+`<span class="p-note">${esc(word)}</span>` : read(state)}${chips}</span>`)
      +(extra || more.slider ? `<span class="p-meter">${extra}${more.slider || ''}</span>` : '');
  } else if (kind === 'climate') {
    const part = off || more.target == null ? 0 : Math.max(.02,Math.min(1,(more.target-more.low)/((more.high-more.low) || 1)));
    body = details(head+`<span class="p-dial">${glass ? '' : pic(dial(uid,part))}<span class="p-text">${more.target != null && !off ? `<span class="p-number">${esc(more.shown)}</span><span class="p-note">${esc(more.aim)}</span>` : read(state)}</span></span>${chips}`)
      +`<span class="p-gauge">${extra}${more.target != null && more.status ? `<span class="p-status">${more.status.map(x=>`<span>${esc(x)}</span>`).join('')}</span>` : ''}</span>`;
  } else if (kind === 'media') {
    city ||= skyline();
    const title = row.attrs?.media_title, art = `<img src="${esc(glass && more.art || city)}" alt="">`;
    body = (glass ? '' : pic(art))+details(head+`<span class="p-now">${glass ? `<span class="p-sleeve" aria-hidden="true">${art}</span>` : ''}<span class="p-text"><span class="p-song">${esc(title || state)}</span><span class="p-note">${esc(title ? row.attrs.media_artist || splitState(state).word : '')}</span>${chips}</span></span>`)
      +`<span class="p-eq" aria-hidden="true" data-play="${row.state === 'playing'}"><i></i><i></i><i></i><i></i><i></i></span>`+(more.transport || extra ? `<span class="p-play"><span class="p-transport">${more.transport || extra}</span>${more.volume ? `<span class="p-volume">${more.volume}</span>` : ''}</span>` : '');
  } else if (kind === 'curve') {
    const hours = more.hours || 24, pair = more.pair, main = curvePath(more.curve,hours,more.now,pair ? [6,48] : undefined), second = pair && curvePath(pair.curve,hours,more.now,[36,74]);
    const colors = row.attrs.device_class === 'humidity' ? [tones[2],tones[0]] : [tones[0],tones[2]], [a,b] = colors.map(c=>glass ? 'currentColor' : own.accent || c || tokens.accent);
    const stat = (d,word,color) => details(`<span class="p-label" style="--tone:${color}">${d.icon}${esc(word)}</span>${read(d.state)}`,d.row.id);
    const graph = !main && !second ? '' : `<span class="p-graph" aria-hidden="true"><svg viewBox="${glass ? '0 0 550 80' : '-14 0 578 80'}" preserveAspectRatio="none">${glass ? '' : `<defs><linearGradient id="${uid}f" x2="0" y2="1"><stop stop-color="${a}" stop-opacity=".3"/><stop offset="1" stop-color="${a}" stop-opacity="0"/></linearGradient></defs><path stroke="currentColor" opacity=".14" stroke-dasharray="3 4" d="${many(7,i=>`M${num(i*550/6)} 0v80`)}"/>`}
      ${main && !glass ? `<path d="${main.d}V80H${num(main.start)}Z" fill="url(#${uid}f)"/>` : ''}${main ? line(main,a) : ''}${second ? line(second,b) : ''}</svg>${glass || !more.times ? '' : `<span class="p-times">${more.times.map(t=>`<i>${esc(t)}</i>`).join('')}</span>`}</span>`;
    body = pair ? `<div class="p-top"><span class="p-head">${more.badge ? `<span class="p-badge">${more.badge}</span>` : badge}<span class="entity-name">${esc(more.room)}</span></span>${more.period || ''}</div><div class="p-stats">${stat({row,state,icon},more.word,a)}${stat(pair,pair.word,b)}</div>${graph}`
      : details((glass ? `<span class="p-label">${icon}${label}<span class="p-short">${esc(more.word || name)}</span></span>` : head)+`<span class="p-text">${read(state)}${chips}</span>${graph}`);
  } else {
    const {number,unit,word,rest} = splitState(state);
    body = details(badge+`<span class="p-text">${label}<span class="p-note">${esc([number ? [number,unit].filter(Boolean).join(' ') : word,rest].filter(Boolean).join(' · '))}</span>${chips}</span>`)+(extra || toggle ? `<span class="p-side">${extra}${toggle}</span>` : '')+dim;
  }
  const glassOn = glass && kind === 'light' && on && !off && !own.surface;
  return `<article class="entity kt" data-pic="${kind}" data-on="${on}" data-off="${off}" data-warn="${warn && !off}"${more.pair ? ' data-pair' : ''}${glassOn ? ' data-bright' : ''}${own.surface ? ' data-solid' : ''}${own.span > 1 && !(kind === 'media' && own.span === 2) ? ` data-span="${Math.min(3,own.span)}"` : ''}${own.rows > 1 ? ' data-rows="2"' : ''} style="--ground:${ground};--text:${text};--tone:${glass && !own.surface ? tone : inkOn(ground,tone,3)};--lv:${lv ?? (on ? 100 : 0)}">${body}</article>`;
}

// Drawings for Aura's own tiles, so that every page shows the pictures of the look. The tiles keep their buttons.
export function pageArt({kit},kind,data) {
  const glass = kit.form === 'glass', pic = inside => `<span class="p-pic" aria-hidden="true">${inside}</span>`;
  const window = level => `<span class="p-window" style="--lv:${Math.round(level)}"><img src="${hills}" alt=""><i class="p-slats"></i></span>`;
  if (kind === 'dial') return dial('d'+data.page+String(data.id).replace(/\W/g,'_'),data.part && Math.max(.02,data.part));
  if (kind === 'lamp') {
    const id = String(data.id), stand = [...id].reduce((n,c)=>n + c.charCodeAt(0),0) % 2 === 1;
    return glass ? '' : pic(fixture('r'+data.page+id.replace(/\W/g,'_')+(data.on ? 1 : 0),stand,data.on));
  }
  if (kind === 'window') return glass ? '' : pic(window(data.level));
  if (kind === 'blind') {
    const {word,rest} = splitState(data.state);
    return `${glass ? '' : pic(window(data.off ? 0 : data.level))}<span class="p-text">${data.exact ? percent(Math.round(data.level))+`<span class="p-note">${esc(word || rest)}</span>` : read(data.state)}</span>`;
  }
  if (kind === 'player') {
    city ||= skyline();
    const img = `<img src="${esc(glass && data.art || city)}" alt="">`, song = data.title ? `<span class="p-text"><span class="p-song">${esc(data.title)}</span>${data.artist ? `<span class="p-note">${esc(data.artist)}</span>` : ''}</span>` : '';
    return `${glass ? '' : pic(img)}<span class="p-now">${glass ? `<span class="p-sleeve" aria-hidden="true">${img}</span>` : ''}${song}</span><span class="p-eq" aria-hidden="true" data-play="${data.playing}"><i></i><i></i><i></i><i></i><i></i></span>`;
  }
  return '';
}
