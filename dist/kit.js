var R=class extends Error{constructor(i){super(i),this.code=i}};function j(t,i="shape"){if(!t)throw new R(i)}function it(t,i,a=[]){j(t&&Object.getPrototypeOf(t)===Object.prototype),j(i.every(e=>Object.hasOwn(t,e)));for(let e of Reflect.ownKeys(t)){let n=Object.getOwnPropertyDescriptor(t,e);j((i.includes(e)||a.includes(e))&&n.enumerable&&"value"in n,"field")}}var c=t=>String(t??"").replace(/[&<>"']/g,i=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[i]),N=(t,i)=>Array.from({length:t},(a,e)=>i(e)).join(""),r=t=>Number(t).toFixed(1).replace(/\.0$/,""),ot=t=>"data:image/svg+xml,"+encodeURIComponent(t),V=(t,i,a='x2="0" y2="1"')=>`<linearGradient id="${t}" ${a}>${i.map((e,n)=>`<stop offset="${r(n/(i.length-1)*100)}%" stop-color="${e}"/>`).join("")}</linearGradient>`,ut=(t,i=0)=>/lamp/.test(t.attrs?.icon||"")?/floor|desk|table|standing|lamp$/.test(t.attrs.icon)&&!/ceiling/.test(t.attrs.icon):i%2===1;function bt(t,i,a){let e=V(t+"m",["#191c24","#575358","#35343a","#14131a"],'x2="1" y2=".15"'),n=`<radialGradient id="${t}h"><stop stop-color="#ffe4a8" stop-opacity=".85"/><stop offset="1" stop-color="#ffab49" stop-opacity="0"/></radialGradient>`,o=V(t+"s",a?["#bc7539","#ffdb95","#fff1bb","#e59648"]:["#353539","#66636a","#44464b","#222229"],'x2="1" y2=".05"'),f=a?"#ffde91":"#70747b";return`<svg class="p-lamp" viewBox="0 0 150 215" preserveAspectRatio="xMidYMin meet"><defs>${e}${n}${i?o:""}</defs>`+(i?`<ellipse cx="83" cy="192" rx="37" ry="6" fill="url(#${t}m)" stroke="#a5977f" stroke-opacity=".35"/><path stroke="#18181c" stroke-width="7" d="M83 96V190"/><path stroke="#ad895d" stroke-width="2" d="M81 96V190"/>
      <ellipse class="p-halo" cx="83" cy="103" rx="76" ry="56" fill="url(#${t}h)"/><path d="M48 43Q83 39 118 43L131 106Q83 114 35 106Z" fill="url(#${t}s)"/>
      <path stroke="#42281a" opacity=".18" d="${N(34,l=>`M${49+2*l} 43L${r(36+l*2.8)} 106`)}"/><ellipse cx="83" cy="106" rx="48" ry="4" fill="${f}"/>`:`<path d="M76 0v60" stroke="#13131a" stroke-width="4"/><rect x="67" y="46" width="18" height="25" rx="4" fill="url(#${t}m)"/>
      <path fill="url(#${t}m)" stroke="#d3b88a" stroke-opacity=".27" d="M19 111Q24 77 63 63L66 59H86L89 63Q130 78 133 111Z"/><ellipse cx="76" cy="111" rx="57" ry="10" fill="${f}"/>
      <ellipse cx="76" cy="110" rx="49" ry="6" fill="${a?"#fffbd9":"#333333"}"/><ellipse class="p-halo" cx="76" cy="134" rx="90" ry="74" fill="url(#${t}h)"/>`)+"</svg>"}var vt=ot(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 150" preserveAspectRatio="none">${V("s",["#284477","#779adc","#ffca9b","#ac8aa2"])}<path fill="url(#s)" d="M0 0h100v150H0Z"/><circle cx="69" cy="80" r="11" fill="#fff3c8"/>
<path fill="#667197" d="M0 86 31 73 66 101 100 83V150H0Z"/><path fill="#394972" d="M0 119 27 96 53 110 86 90 100 94V150H0Z"/><path fill="#1e2b45" d="M0 108 43 122 67 120 100 103V150H0Z"/></svg>`);function wt(){let t=448,i=()=>(t=t*16807%2147483647)/2147483647,a=(e,n,o,f)=>{let l="",y=["","",""];for(let h=0;h<46;h++){let $=h*18,b=e-i()*f,u=o+i()*18;l+=`M${$} ${r(b)}h${r(u)}v200h-${r(u)}zm4 0v-5h7v5zm2 0h1v-${r(i()*23)}h-1z`;for(let v=0;v<20;v++)i()>.64&&(y[Math.floor(i()*3)]+=`M${$+4+v%3*4} ${r(b+5+Math.floor(v/3)*6)}h2.5v2h-2.5z`)}return`<path fill="${n}" d="${l}"/>`+y.map((h,$)=>`<path fill="#ffb881" opacity="${[.2,.5,.85][$]}" d="${h}"/>`).join("")};return ot(`<svg xmlns="http://www.w3.org/2000/svg" width="820" height="340" viewBox="0 0 820 340">${V("d",["#282365","#a8569b","#ff977b","#813969"])}<rect width="820" height="340" fill="url(#d)"/>
<g fill="#ffdbcf">${N(110,()=>`<circle cx="${r(i()*820)}" cy="${r(i()*126)}" r="${r(i()*1.25)}" opacity="${r(i())}"/>`)}</g><circle cx="595" cy="142" r="63" fill="#ffdaac"/><circle cx="595" cy="142" r="61" fill="#fff0c8"/>
<g stroke="#ffb8a1" opacity=".5">${N(29,()=>`<path d="M${r(i()*820)} ${r(92+i()*90)}h${r(i()*116)}" stroke-width="${r(i()*3)}"/>`)}</g>
<path fill="#98537c" d="M0 196L310 171 375 185 468 157 530 177 657 157 733 121 820 172V340H0Z"/><path fill="#744574" d="M0 213L354 165 508 194 572 175 621 189 766 142 820 128V340H0Z"/>
${a(228,"#623c6a",13,45)}<g stroke="#452959" fill="none"><path stroke-width="4" d="M660 239Q680 205 681 102Q685 204 705 239M681 116V65M666 190H698M674 127H690"/><path d="m670 201 22-18-15-20 9-14-6-12m17 66-24-20 14-20-9-14 6-12"/></g>
${a(273,"#372852",21,67)}${a(324,"#201e39",26,82)}<g fill="none" stroke="#1b172f"><path stroke-width="8" d="m762 340-12-280"/><path stroke-width="5" d="M722 75h56m-50 13h49m-36 32h32"/>
<path stroke-width="1.7" d="M722 75Q575 220 296-20M775 75Q564 190 326-20M750 89Q580 232 290-30M751 86q48 36 130 45M744 120q88 45 172 32M754 128Q617 255 395 198M748 144Q567 274 387 204"/></g></svg>`)}var at,et="M30.3 145a92 92 0 1 1 159.4 0";function yt(t,i){let a=(150+240*i)*Math.PI/180;return`<svg viewBox="0 0 220 150">${V(t+"a",["#ffbd73","#ff835b"],'x2="1" y2="0"')}<g stroke-width="1.5">${N(41,e=>`<path transform="rotate(${e*6-120} 110 99)" d="M110 19v${e%5?4:8}" stroke="${e<=i*40&&i?"#ffb67e":"#647086"}"/>`)}</g>
    <g stroke-width="8" stroke-linecap="round" fill="none"><path d="${et}" stroke="#353d4c"/>${i?`<path d="${et}" pathLength="100" stroke="url(#${t}a)" stroke-dasharray="${r(i*100)} 101"/>`:""}</g>
    ${i?`<circle cx="${r(110+92*Math.cos(a))}" cy="${r(99+92*Math.sin(a))}" r="6.5" stroke="#ff9764" stroke-width="3" fill="#fff"/>`:""}</svg>`}function nt(t,i,a=Date.now(),[e,n]=[10,72]){let o=a-i*36e5,f=(t||[]).filter(p=>Number.isFinite(p.v)&&p.t>=o&&p.t<=a+3e5);if(f.length<3)return null;let l=Math.ceil(f.length/48),y=f.filter((p,d)=>d%l===0||d===f.length-1),h=Math.min(...y.map(p=>p.v)),$=Math.max(...y.map(p=>p.v)),b=Math.max($-h,1),u=(b-($-h))/2,v=y.map(p=>[Math.min(1,(p.t-o)/(i*36e5))*550,n-(p.v-h+u)/b*(n-e)]);return{d:v.reduce((p,[d,m],U)=>{if(!U)return`M${r(d)} ${r(m)}`;let[w,A]=v[U-1],O=(w+d)/2;return p+`C${r(O)} ${r(A)} ${r(O)} ${r(m)} ${r(d)} ${r(m)}`},""),start:v[0][0],end:v.at(-1)}}var st=(t,i)=>`<g style="color:${i}"><path class="p-line" d="${t.d}"/><circle cx="${r(t.end[0])}" cy="${r(t.end[1])}" r="4" fill="currentColor"/></g>`;function L(t){let[i,...a]=String(t??"").split(" · "),e=/^([-−+]?\d[\d.,\u00a0\u202f' ]*)\s?(.{0,12})$/u.exec(i.trim());return e?{number:e[1].trim(),unit:e[2].trim(),rest:a.join(" · ")}:{word:i.trim(),rest:a.join(" · ")}}var F=(t,i)=>{let{number:a,unit:e,word:n,rest:o}=L(t);return`<span class="p-number${a?"":" p-word"}"${i?" data-live":""}>${c(a||n)}${a&&e?`<small>${c(e)}</small>`:""}</span>${o?`<span class="p-note">${c(o)}</span>`:""}`},rt=t=>`<span class="p-number"><span data-live>${t}</span><small>%</small></span>`;function $t({id:t="",state:i,attrs:a={},kind:e}){let n=o=>o==null||o===""||!Number.isFinite(Number(o))?null:Math.max(0,Math.min(100,Math.round(Number(o))));return t.startsWith("light.")||e==="light"?i==="on"?n((a.brightness??255)/2.55):0:t.startsWith("cover.")||t.startsWith("valve.")?n(a.current_position)??{open:100,closed:0}[i]??null:null}function zt(t,i={}){let a=t.id.split(".")[0];return a==="light"||t.kind==="light"?"light":a==="climate"?"climate":a==="media_player"?"media":a==="cover"&&i.shade?"shade":a==="sensor"&&["temperature","humidity"].includes(t.attrs?.device_class)?"curve":"unit"}var Mt={curve:0,light:1,shade:2,climate:3};function pt({kit:t,tokens:i},{row:a,name:e,state:n,icon:o="",toggle:f="",extra:l="",dim:y="",chips:h="",open:$,on:b=!1,off:u=!1,warn:v=!1,more:s={}},p={}){let d=t.form==="glass",m=zt(a,s),U=u?null:$t(a),w=t.tones||[],A=p.surface||i.surface,O=Z(A,p.text||i.text),K=a.id.startsWith("lock.")?a.state==="locked":a.attrs?.device_class?!v:null,W=p.accent||(d?i.text:m==="media"?O:m!=="unit"?w[Mt[m]]:K?w[0]:K===!1?w[3]:b?w[2]:null)||O,Ht=c(a.id),T="p"+String(s.uid||"")+a.id.replace(/\W/g,"_")+(b?"1":"0"),_=`<span class="p-badge">${o}</span>`,D=`<span class="entity-name">${c(e)}</span>`,H=`<span class="p-head">${_}${D}</span>`,S=(g,k=$||a.id)=>`<button class="entity-main" data-act="details" data-id="${c(k)}" title="${c(k)}">${g}</button>`,Q=g=>`<span class="p-pic" aria-hidden="true">${g}</span>`,C;if(m==="light"){let g=!u&&b&&a.attrs?.brightness!=null?rt(U):F(n),k=y||'<i class="p-track" aria-hidden="true"></i>';C=S((d?_:Q(bt(T,ut(a,s.turn),b&&!u)))+`<span class="p-text">${D}${g}${h}</span>`)+f+l+k}else if(m==="shade"){let{word:g}=L(n);C=S(H+(d?"":Q(`<span class="p-window"><img src="${vt}" alt=""><i class="p-slats"></i></span>`))+`<span class="p-text">${!u&&U!=null?rt(U)+`<span class="p-note">${c(g)}</span>`:F(n)}${h}</span>`)+(l||s.slider?`<span class="p-meter">${l}${s.slider||""}</span>`:"")}else if(m==="climate"){let g=u||s.target==null?0:Math.max(.02,Math.min(1,(s.target-s.low)/(s.high-s.low||1)));C=S(H+`<span class="p-dial">${d?"":Q(yt(T,g))}<span class="p-text">${s.target!=null&&!u?`<span class="p-number">${c(s.shown)}</span><span class="p-note">${c(s.aim)}</span>`:F(n)}</span></span>${h}`)+`<span class="p-gauge">${l}${s.target!=null&&s.status?`<span class="p-status">${s.status.map(k=>`<span>${c(k)}</span>`).join("")}</span>`:""}</span>`}else if(m==="media"){at||=wt();let g=a.attrs?.media_title,k=`<img src="${c(d&&s.art||at)}" alt="">`;C=(d?"":Q(k))+S(H+`<span class="p-now">${d?`<span class="p-sleeve" aria-hidden="true">${k}</span>`:""}<span class="p-text"><span class="p-song">${c(g||n)}</span><span class="p-note">${c(g?a.attrs.media_artist||L(n).word:"")}</span>${h}</span></span>`)+`<span class="p-eq" aria-hidden="true" data-play="${a.state==="playing"}"><i></i><i></i><i></i><i></i><i></i></span>`+(s.transport||l?`<span class="p-play"><span class="p-transport">${s.transport||l}</span>${s.volume?`<span class="p-volume">${s.volume}</span>`:""}</span>`:"")}else if(m==="curve"){let g=s.hours||24,k=s.pair,M=nt(s.curve,g,s.now,k?[6,48]:void 0),B=k&&nt(k.curve,g,s.now,[36,74]),ht=a.attrs.device_class==="humidity"?[w[2],w[0]]:[w[0],w[2]],[I,Y]=ht.map(z=>d?"currentColor":p.accent||z||i.accent),X=(z,mt,xt)=>S(`<span class="p-label" style="--tone:${xt}">${z.icon}${c(mt)}</span>${F(z.state)}`,z.row.id),tt=!M&&!B?"":`<span class="p-graph" aria-hidden="true"><svg viewBox="${d?"0 0 550 80":"-14 0 578 80"}" preserveAspectRatio="none">${d?"":`<defs><linearGradient id="${T}f" x2="0" y2="1"><stop stop-color="${I}" stop-opacity=".3"/><stop offset="1" stop-color="${I}" stop-opacity="0"/></linearGradient></defs><path stroke="currentColor" opacity=".14" stroke-dasharray="3 4" d="${N(7,z=>`M${r(z*550/6)} 0v80`)}"/>`}
      ${M&&!d?`<path d="${M.d}V80H${r(M.start)}Z" fill="url(#${T}f)"/>`:""}${M?st(M,I):""}${B?st(B,Y):""}</svg>${d||!s.times?"":`<span class="p-times">${s.times.map(z=>`<i>${c(z)}</i>`).join("")}</span>`}</span>`;C=k?`<div class="p-top"><span class="p-head">${s.badge?`<span class="p-badge">${s.badge}</span>`:_}<span class="entity-name">${c(s.room)}</span></span>${s.period||""}</div><div class="p-stats">${X({row:a,state:n,icon:o},s.word,I)}${X(k,k.word,Y)}</div>${tt}`:S((d?`<span class="p-label">${o}${D}<span class="p-short">${c(s.word||e)}</span></span>`:H)+`<span class="p-text">${F(n)}${h}</span>${tt}`)}else{let{number:g,unit:k,word:M,rest:B}=L(n);C=S(_+`<span class="p-text">${D}<span class="p-note">${c([g?[g,k].filter(Boolean).join(" "):M,B].filter(Boolean).join(" · "))}</span>${h}</span>`)+(l||f?`<span class="p-side">${l}${f}</span>`:"")+y}let ft=d&&m==="light"&&b&&!u&&!p.surface;return`<article class="entity kt" data-pic="${m}" data-on="${b}" data-off="${u}" data-warn="${v&&!u}"${s.pair?" data-pair":""}${ft?" data-bright":""}${p.surface?" data-solid":""}${p.span>1&&!(m==="media"&&p.span===2)?` data-span="${Math.min(3,p.span)}"`:""}${p.rows>1?' data-rows="2"':""} style="--ground:${A};--text:${O};--tone:${d&&!p.surface?W:Z(A,W,3)};--lv:${U??(b?100:0)}">${C}</article>`}var jt=Object.freeze({form:["panel","glass"],flow:["wide","aside"],pattern:["none","dusk","aurora"],head:["none","lead","clock"],title:["aura","manrope","dmsans"],text:["aura","manrope","dmsans"]}),dt={gap:[0,28],radius:[0,40]},lt=t=>typeof t=="string"&&/^#[a-f0-9]{6}$/i.test(t);function Ut(t){it(t,["form","flow","base"],["pattern","head","title","text","tones",...Object.keys(dt)]);for(let[i,a]of Object.entries(jt))i in t&&j(a.includes(t[i]),"kit");for(let[i,[a,e]]of Object.entries(dt))i in t&&j(Number.isInteger(t[i])&&t[i]>=a&&t[i]<=e,"range");return j(lt(t.base),"color"),"tones"in t&&j(Array.isArray(t.tones)&&t.tones.length>0&&t.tones.length<=7&&t.tones.every(lt),"color"),t}var St=t=>[1,3,5].map(i=>parseInt(t.slice(i,i+2),16)/255),ct=t=>St(t).reduce((i,a,e)=>i+(a<=.04045?a/12.92:((a+.055)/1.055)**2.4)*[.2126,.7152,.0722][e],0),G=(t,i)=>{let[a,e]=[ct(t),ct(i)];return(Math.max(a,e)+.05)/(Math.min(a,e)+.05)},Z=(t,i,a=4.5)=>i&&G(i,t)>=a?i:G("#ffffff",t)>=G("#111111",t)?"#ffffff":"#111111",kt={aura:"'Inter Tight'",manrope:"'Kit Manrope'",dmsans:"'Kit DM Sans'"},Ct="U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215",Ot="U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1E00-1E9F,U+1EF2-1EFF,U+20A0-20AB,U+20AD-20C4",qt="U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116",gt={manrope:["manrope","200 800",3],dmsans:["dm-sans","100 1000",2]};function At(t,i){return[...new Set(t)].filter(a=>gt[a]).flatMap(a=>{let[e,n,o]=gt[a];return[["latin",Ct],["latin-ext",Ot],["cyrillic",qt]].slice(0,o).map(([f,l])=>`@font-face{font-family:${kt[a]};font-weight:${n};font-display:swap;src:url(${JSON.stringify(i(`kit-${e}-${f}.woff2`))}) format('woff2');unicode-range:${l}}`)}).join("")}var q=t=>String(t??"").replace(/[&<>"']/g,i=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[i]),Bt=(t,i,a)=>pt(t,i,a);function Ft({kit:t},{title:i,time:a,date:e}){return!t.head||t.head==="none"?"":`<header class="kit-head" data-head="${t.head}"><div class="kit-say"><h2 class="kit-title">${q(i)}</h2><span class="kit-date">${q(e)}</span></div><time data-kit-clock>${q(a)}</time></header>`}function P({kit:t,tokens:i}){let a=n=>kt[t[n]||"aura"]+",'Inter Tight',system-ui,sans-serif",e={base:t.base,ink:Z(t.base,i.text),box:i.surface,accent:i.accent,gap:(t.gap??14)+"px",radius:(t.radius??20)+"px",title:a("title"),font:a("text")};return(t.tones||[]).forEach((n,o)=>{e["tone"+o]=n}),e}function Nt(t,{lang:i}={}){let{kit:a}=t,e=P(t);return`<div class="kit"${i?` lang="${q(i)}"`:""} data-flow="${a.flow}" data-pattern="${a.pattern||"none"}" data-form="${a.form}" style="${q(Object.entries(e).map(([n,o])=>`--k-${n}:${o}`).join(";"))}">`}function Vt(t,i,a){let e=t.kit.flow==="aside",n=[...a],o=e&&n.length>1?n.shift():"",f=e&&i.scenes?`<section class="kit-scenes"><h3 class="kit-sep">${q(i.scenesName)}</h3><div>${i.scenes}</div></section>`:"",l=Ft(t,i);return Nt(t,i)+(e?`<div class="kit-cols"><aside class="kit-aside">${l}${o}${f}</aside><div class="kit-in"><div class="kit-body">${n.join("")}</div></div></div>`:`<div class="kit-in">${l}<div class="kit-body">${n.join("")}</div></div>`)+"</div>"}var J=`
.kit{container:kit/inline-size;position:relative;isolation:isolate;box-sizing:border-box;overflow:clip;border-radius:28px;color:var(--k-ink);font-family:var(--k-font);background:var(--k-base);line-height:1.2;letter-spacing:-.02em;-webkit-font-smoothing:antialiased;text-align:start;--pad:14px;--muted:color-mix(in srgb,var(--k-ink) 68%,var(--k-base))}
.kit *{box-sizing:border-box;min-width:0}
.kit[data-pattern=dusk]{background:radial-gradient(ellipse at 68% 0%,color-mix(in srgb,var(--k-base) 72%,#4a6a9c),transparent 58%),var(--k-base)}
.kit[data-pattern=aurora]{--muted:color-mix(in srgb,var(--k-ink) 90%,transparent);background:radial-gradient(ellipse at 108% 2%,var(--k-tone5,var(--k-base)) 0%,var(--k-tone4,var(--k-base)) 23%,transparent 55%),radial-gradient(ellipse at 67% 20%,var(--k-tone3,var(--k-base)) 0%,transparent 58%),radial-gradient(ellipse at 25% 110%,var(--k-tone6,var(--k-base)) 0%,color-mix(in srgb,var(--k-tone6,var(--k-base)) 30%,var(--k-tone2,var(--k-base))) 33%,transparent 68%),linear-gradient(130deg,var(--k-tone0,var(--k-base)),var(--k-tone1,var(--k-base)) 43%,var(--k-tone2,var(--k-base)))}
.kit-in{padding:22px 4% 24px}
.kit-body{display:grid;gap:22px}
.kit .kit-grid{display:grid;gap:var(--k-gap);grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-flow:dense}
.kit :is(.kit-group,.block){margin:0;padding:0}
.kit :is(.kit-sep,.own-sep-head h2){display:block;margin:0;font:600 20px/1.2 var(--k-title);letter-spacing:-.035em;color:var(--k-ink);text-transform:none}
.kit .kit-group>.kit-sep,.kit .kit-scenes>.kit-sep,.kit .own-sep-head{margin:0 0 12px}

/* heads */
.kit .kit-head{display:flex;justify-content:space-between;align-items:center;gap:12px 20px;margin:0 0 22px;color:var(--k-ink)}
.kit .kit-title{margin:0;font:700 26px/1.15 var(--k-title);letter-spacing:-.055em;color:inherit;overflow-wrap:anywhere}
.kit .kit-date{display:block;margin-top:7px;font-size:14px;color:var(--muted);letter-spacing:0}
.kit .kit-head time{flex:none;font:300 37px/1 var(--k-title);letter-spacing:-.06em;font-variant-numeric:tabular-nums}
.kit [data-head=clock] .kit-title{display:none}
.kit [data-head=clock]{flex-direction:column-reverse;align-items:flex-start;justify-content:flex-end;gap:6px}
.kit [data-head=clock] time{font-weight:350;font-size:43px}

/* tiles: the resets undo what the dashboard gives its own tiles and buttons */
.kit .kt{container:tile/inline-size;position:relative;isolation:isolate;display:flex;flex-direction:column;align-items:stretch;justify-content:space-between;gap:10px;flex-wrap:nowrap;min-height:0;margin:0;padding:var(--pad);overflow:hidden;color:var(--text);background:linear-gradient(115deg,#ffffff08,transparent),var(--ground);border:0;border-radius:var(--k-radius);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--text) 5%,transparent);font-family:inherit;letter-spacing:inherit;text-align:start;transition:none}
.kit .kt .entity-main{all:unset;position:static;box-sizing:border-box;flex:1 1 auto;display:flex;flex-direction:column;gap:10px;width:100%;min-height:44px;cursor:pointer;color:inherit;font:inherit;letter-spacing:inherit;-webkit-tap-highlight-color:transparent}
.kit .kt .entity-main::after{content:'';position:absolute;inset:0;border-radius:var(--k-radius)}
.kit .kt .entity-main:focus-visible{outline:none}
.kit .kt .entity-main:focus-visible::after{outline:3px solid var(--text);outline-offset:-4px}
.kit .kt.kt :is(button,input){position:relative;z-index:1}
.kit .kt.kt .entity-main{position:static;z-index:auto}
.kit :is(.kt,.kit-scenes) :is(button,input):not(.entity-main):focus-visible{outline:3px solid currentColor;outline-offset:1px}
.kit .kt .entity-name{display:block;font:inherit;font-size:14px;font-weight:700;line-height:1.2;letter-spacing:-.025em;color:inherit;white-space:normal;overflow-wrap:anywhere;hyphens:auto}
.kit .p-head{display:flex;align-items:center;gap:8px}
.kit .p-badge{display:grid;place-items:center;flex:none;width:36px;height:36px;border-radius:12px;color:var(--tone);background:color-mix(in srgb,var(--tone) 13%,transparent)}
.kit .p-badge svg{width:21px;height:21px;stroke-width:1.7}
.kit .p-text{display:flex;flex-direction:column;gap:3px}
.kit .p-number{display:block;font-size:25px;font-weight:500;line-height:1.1;letter-spacing:-.05em;font-variant-numeric:tabular-nums;white-space:nowrap}
.kit .p-number small{margin-inline-start:4px;font-size:.63em;font-weight:400;letter-spacing:-.03em}
.kit .p-word{font-size:17px;letter-spacing:-.02em;white-space:normal;overflow-wrap:anywhere}
.kit .p-note{font-size:13px;font-weight:500;letter-spacing:0;color:color-mix(in srgb,var(--text) 68%,var(--ground))}
.kit .p-pic{position:absolute;inset:0;z-index:-1;overflow:hidden;border-radius:inherit;pointer-events:none}
.kit .kt[data-off=true] :is(.p-pic,.p-badge){opacity:.5}
.kit .kt[data-warn=true] .entity-name::after{content:'!';display:inline-grid;place-items:center;width:18px;height:18px;margin-inline-start:6px;border-radius:50%;background:var(--text);color:var(--ground);font:700 13px/1 system-ui,sans-serif}
.kit .kt :is(.toggle,.round){all:unset;box-sizing:border-box;flex:none;display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:color-mix(in srgb,var(--text) 6%,transparent);color:var(--text);font:600 15px/1 system-ui,sans-serif;cursor:pointer;-webkit-tap-highlight-color:transparent}
.kit .kt :is(.toggle,.round) svg{width:21px;height:21px;color:inherit}
.kit .kt .entity-extra{display:flex;align-items:center;gap:4px;margin:0;padding:0;flex:none}
.kit .kt .tile-chips{position:relative;z-index:1;margin-top:6px}
.kit .kt .light-levels{position:relative;z-index:1;margin:0}
.kit .kt :disabled{opacity:.42;cursor:default}

/* sliders */
.kit .kt :is(.dim,.cover-pos,.vol){-webkit-appearance:none;appearance:none;display:block;flex:none;width:100%;min-width:0;height:44px;margin:0;padding:0;border:0;background:none;box-shadow:none;cursor:pointer;touch-action:pan-y;--thick:10px;--fill:linear-gradient(to right,var(--tone) calc(var(--now,var(--lv))*1%),color-mix(in srgb,var(--text) 15%,transparent) calc(var(--now,var(--lv))*1%))}
.kit[dir=rtl] .kt :is(.dim,.cover-pos,.vol){--fill:linear-gradient(to left,var(--tone) calc(var(--now,var(--lv))*1%),color-mix(in srgb,var(--text) 15%,transparent) calc(var(--now,var(--lv))*1%))}
.kit .kt :is(.dim,.cover-pos,.vol)::-webkit-slider-runnable-track{height:var(--thick);border:0;border-radius:16px;background:var(--fill);box-shadow:none}
.kit .kt :is(.dim,.cover-pos,.vol)::-moz-range-track{height:var(--thick);border:0;border-radius:16px;background:var(--fill);box-shadow:none}
.kit .kt :is(.dim,.cover-pos,.vol)::-moz-range-progress{background:none}
.kit .kt :is(.dim,.cover-pos,.vol)::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:18px;height:18px;margin-top:calc(var(--thick)/2 - 9px);border:0;border-radius:50%;background:var(--knob,#fff);box-shadow:0 1px 5px #10122066}
.kit .kt :is(.dim,.cover-pos,.vol)::-moz-range-thumb{width:18px;height:18px;border:0;border-radius:50%;background:var(--knob,#fff);box-shadow:0 1px 5px #10122066}
.kit .kt .p-track{display:block;height:10px;margin:17px 0;border-radius:16px;background:color-mix(in srgb,var(--text) 12%,transparent)}
.kit .kt .cover-pos{--thick:7px;flex:1 1 60px;width:auto}
.kit .kt .vol{--thick:5px;flex:1}

/* light */
.kit [data-pic=light]{min-height:190px;padding-bottom:4px;gap:0}
.kit [data-pic=light] .p-pic::before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 81% 17%,#f8a6424d,transparent 61%)}
.kit [data-pic=light] :is(.p-halo,.p-pic::before){opacity:calc(.38 + var(--lv)*.006)}
.kit [data-pic=light]:not([data-on=true]) :is(.p-halo,.p-pic::before){opacity:0}
.kit .p-lamp{position:absolute;inset-block-start:0;inset-inline-end:0;width:48%;height:62%}
.kit [data-pic=light] .entity-main{justify-content:flex-end;padding-top:62px}
.kit [data-pic=light].kt .toggle{position:absolute;inset-block-start:var(--pad);inset-inline-start:var(--pad)}
.kit [data-pic=light] .toggle[aria-pressed=true]{background:var(--tone);color:#322312}

.kit[data-form=panel] [data-pic=light] .entity-name{max-width:58%}

/* window with a blind */
.kit [data-pic=shade] .entity-main{justify-content:space-between}
.kit [data-pic=shade]{min-height:222px}
.kit [data-pic=shade] .p-text{margin-block:auto;max-width:58%}
.kit .p-window{position:absolute;inset-block:32%;inset-block-end:33%;inset-inline-end:calc(var(--pad) + 5px);width:27%;border-radius:7px;background:#262a41;box-shadow:0 0 0 5px #30394c,0 0 0 6px #ffffff1a;overflow:hidden}
.kit .p-window img{display:block;width:100%;height:100%;object-fit:fill}
.kit .p-slats{position:absolute;inset:0 0 auto;height:calc(100% - var(--lv)*1%);background:repeating-linear-gradient(#a6b2c7,#7a879f 5px,#3c4861 6px,#34425b 7px);border-bottom:5px solid #b2bfd2;box-shadow:0 5px 10px #04081460}
.kit .p-meter{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0 8px}
.kit [data-pic=shade] .entity-extra .round{width:36px;background:none}

/* thermostat */
.kit [data-pic=climate]{min-height:222px}
.kit .p-dial{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;align-self:center;width:min(100%,196px);aspect-ratio:220/150;padding-bottom:7%;text-align:center}
.kit .p-dial .p-pic{border-radius:0;overflow:visible}
.kit .p-dial svg{width:100%;height:100%;overflow:visible}
.kit .p-gauge{display:flex;align-items:center;justify-content:space-between;gap:4px}
.kit .p-gauge .entity-extra{display:contents}
.kit .p-gauge .round{font-size:22px;font-weight:300}
.kit .p-gauge .entity-extra>:last-child:not(:first-child){order:2}
.kit .p-status span{white-space:nowrap}
.kit .p-status{order:1;flex:1;display:flex;flex-wrap:wrap;justify-content:center;gap:0 8px;text-align:center;color:var(--tone);font-size:13px;font-weight:650;letter-spacing:0}

/* player */
.kit [data-pic=media]{grid-column:span 2;min-height:216px;color:#fff;--text:#fff;--tone:#fff;background:#20192e}
.kit [data-pic=media]>.p-pic img{width:100%;height:100%;object-fit:cover}
.kit [data-pic=media]>.p-pic::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#181629e8,transparent 90%),linear-gradient(transparent 35%,#110f22d9)}
.kit [data-pic=media] .entity-main{justify-content:space-between}
.kit [data-pic=media] .p-badge{background:#ffffff24}
.kit [data-pic=media] .entity-name{padding-inline-end:40px}
.kit .p-now{display:flex;align-items:center;gap:20px;margin-block:auto}
.kit .p-song{font-size:23px;font-weight:700;line-height:1.15;letter-spacing:-.04em;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;padding-bottom:.12em}
.kit [data-pic=media] .p-note{color:#e4e0ed;font-size:14px}
.kit .p-play{display:flex;align-items:center;justify-content:space-between;gap:10px}
.kit .p-transport,.kit .p-volume{display:flex;align-items:center;gap:4px}
.kit .p-volume{width:44%;gap:8px}
.kit .p-volume>svg{flex:none;width:21px;height:21px}
.kit [data-pic=media] .round{background:none}
.kit [data-pic=media] .p-main svg{fill:currentColor}
.kit [data-pic=media] .p-main{width:50px;height:50px;background:#fff;color:#0e1420}
.kit .p-eq{position:absolute;inset-block-start:calc(var(--pad) + 7px);inset-inline-end:var(--pad);display:flex;align-items:center;gap:3px;height:22px}
.kit .p-eq i{width:3px;height:4px;border-radius:6px;background:#fff}
.kit .p-eq[data-play=true] i{height:19px;animation:kit-beat .74s infinite alternate ease-in-out}
.kit .p-eq i:nth-child(2){animation-delay:-.4s!important}.kit .p-eq i:nth-child(3){animation-delay:-.7s!important}.kit .p-eq i:nth-child(4){animation-delay:-.2s!important}
@keyframes kit-beat{from{transform:scaleY(.2)}to{transform:scaleY(1)}}
@media(prefers-reduced-motion:reduce){.kit .p-eq[data-play=true] i{animation:none;height:11px}}

/* curves */
.kit [data-pic=curve]{grid-column:span 2;--tone:var(--k-tone0)}
.kit [data-pic=curve] .entity-main{justify-content:space-between}
.kit .p-top{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px}
.kit .p-hours{all:unset;flex:none;display:flex;align-items:center;gap:6px;min-height:44px;padding-inline:8px;font-size:13px;font-weight:600;cursor:pointer;color:color-mix(in srgb,var(--text) 80%,var(--ground))}
.kit .p-hours svg{width:16px;height:16px}
.kit .p-stats{display:flex;gap:12%}
.kit .kt .p-stats .entity-main{position:relative;flex:0 1 auto;width:auto;gap:4px}
.kit .p-label{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:600;color:color-mix(in srgb,var(--text) 68%,var(--ground))}
.kit .p-short{display:none;hyphens:auto;overflow-wrap:anywhere}
.kit-aside .p-text{margin-top:auto}
.kit-aside .kit-grid:not(:has(>:nth-child(3))) .p-short{display:block}
.kit .kit-aside .kit-grid:not(:has(>:nth-child(3))) .kt .entity-name{display:none}
.kit .p-label svg{flex:none;width:17px;height:17px;color:var(--tone)}
.kit .p-stats .p-number,.kit [data-pic=curve] .p-number{font-size:clamp(31px,9cqi,40px)}
.kit .p-graph{display:block;margin:0 calc(-1*var(--pad)) -6px}
.kit .p-graph svg{display:block;width:100%;height:clamp(66px,9cqh,96px);height:78px;overflow:visible}
.kit .p-line{fill:none;stroke:currentColor;stroke-width:2.3;vector-effect:non-scaling-stroke}
.kit .p-times{display:flex;justify-content:space-between;padding:4px var(--pad) 0;font-size:10px;letter-spacing:0;color:color-mix(in srgb,var(--text) 68%,var(--ground))}
.kit .p-times i{font-style:normal}

/* everything else is one line */
.kit [data-pic=unit]{grid-column:1/-1;flex-direction:row;flex-wrap:wrap;align-items:center;gap:12px;min-height:72px}
.kit [data-pic=unit] .entity-main{flex:1 1 120px;width:auto;flex-direction:row;align-items:center;gap:12px}
.kit [data-pic=unit] .p-badge{width:42px;height:42px;border-radius:15px}
.kit [data-pic=unit] .p-text{flex:1}
.kit [data-pic=unit] .p-note{font-size:14px}
.kit .p-side{display:flex;align-items:center;gap:4px;margin-inline-start:auto}
.kit [data-pic=unit] .toggle[aria-pressed=true]{color:var(--tone)}

/* scenes */
.kit .kit-scenes>div{display:flex;flex-wrap:wrap;gap:8px}
.kit .kit-scenes>div:has(>:nth-child(4)) .preset{flex-basis:40%}
.kit .kit-scenes .preset{all:unset;box-sizing:border-box;flex:1 1 90px;display:flex;align-items:center;justify-content:center;gap:6px;min-height:46px;padding:0 10px;border-radius:20px;background:color-mix(in srgb,var(--k-ink) 9%,transparent);font-size:14px;font-weight:550;cursor:pointer;-webkit-tap-highlight-color:transparent}
.kit .kit-scenes .preset svg{flex:none;width:21px;height:21px;color:inherit}
.kit .kit-scenes .preset[aria-pressed=true]{background:var(--k-ink);color:var(--k-base)}

/* glass: the ground shines through, a burning light is white */
.kit[data-form=glass] .kt:not([data-solid],[data-bright]){--ground:var(--k-box);background:color-mix(in srgb,var(--k-box) 42%,transparent);box-shadow:inset 0 1px 0 #ffffff25}
.kit[data-form=glass] .kt:not([data-solid],[data-bright]) :is(.p-note,.p-label,.p-times){color:var(--text)}
.kit[data-form=glass] .p-badge{border-radius:50%;background:#00000028;color:var(--text)}
.kit[data-form=glass] [data-pic=light]{min-height:168px}
.kit[data-form=glass] [data-pic=light] .entity-main{justify-content:flex-start;padding-top:0}
.kit[data-form=glass] [data-pic=light].kt .toggle{inset-inline:auto var(--pad);width:44px;background:none;color:inherit}
.kit[data-form=glass] [data-pic=light] .toggle svg{display:none}
.kit[data-form=glass] [data-pic=light] .toggle::before{content:'';width:40px;height:24px;border-radius:24px;background:radial-gradient(circle at 12px 12px,#fff 8.5px,transparent 9.5px),#251c4166}
.kit[data-form=glass] [data-pic=light] .toggle[aria-pressed=true]::before{background:radial-gradient(circle at 28px 12px,#fff 8.5px,transparent 9.5px),var(--k-accent)}
.kit[data-form=glass] [data-bright]{--ground:#fff!important;--text:#301e3f!important;--tone:#eb8731!important;--knob:#de7520;background:#fff;box-shadow:none}
.kit[data-form=glass] [data-bright] .p-badge{background:#ffedd6;color:#b95a12}
.kit[data-form=glass] :is([data-pic=light],[data-pic=shade]) .p-number{font-size:18px;font-weight:550;letter-spacing:0}
.kit[data-form=glass] [data-pic=shade]{grid-column:span 2;min-height:0}
.kit[data-form=glass] [data-pic=shade] .p-text{max-width:none;margin:0}
.kit[data-form=glass] :is(.dim,.p-track){--thick:7px}
.kit[data-form=glass] .p-track{height:7px;margin-block:18px 19px}
.kit[data-form=glass] [data-pic=climate]{grid-column:span 2;min-height:0}
.kit[data-form=glass] .p-dial{aspect-ratio:auto;padding:0;margin-block:auto}
.kit[data-form=glass] .p-dial .p-number{font-size:44px;font-weight:450}
.kit[data-form=glass] .p-status{color:color-mix(in srgb,var(--k-accent) 45%,#fff)}
.kit[data-form=glass] [data-pic=media]:not([data-solid]){background:linear-gradient(112deg,#271934cc,#29163b88)}
.kit .p-sleeve{position:relative;flex:none;width:72px;height:72px;margin-inline-end:20px}
.kit .p-sleeve::before{content:'';position:absolute;inset:2px -24px 2px 28px;border-radius:50%;background:repeating-radial-gradient(circle,#171323,#171323 2px,#352e3c 3px)}
.kit .p-sleeve img{position:relative;display:block;width:100%;height:100%;border-radius:7px;object-fit:cover;object-position:72% 50%}
.kit[data-form=glass] [data-pic=curve]{grid-column:auto}
.kit[data-form=glass] [data-pic=curve] .p-number{font-size:30px;font-weight:450}
.kit[data-form=glass] .p-graph{margin:0}
.kit[data-form=glass] .p-graph svg{height:34px}
.kit[data-form=glass] .p-line{stroke-width:1.6}
.kit[data-form=glass] .p-graph circle{display:none}
.kit[data-form=glass] [data-pic=unit]:not([data-solid]):has(.toggle[aria-pressed=true]) .p-badge{background:#ffdfb4;color:#8a3f0a}

/* the bar beside the page; above it on small screens */
.kit-aside{padding:22px 4% 16px;background:#21143b42}
.kit-aside .kit-grid{gap:0 14px}
.kit-aside .kt[data-pic=curve]:not([data-solid]){padding:0;background:none;box-shadow:none;border-radius:8px}
.kit-aside .kit-scenes{margin-top:14px}
.kit-aside .kit-scenes .kit-sep{display:none}
@container kit (max-width:619px){.kit-aside{display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 16px;align-items:start}.kit .kit-aside .kit-head{margin:0}.kit-aside .kit-scenes{grid-column:1/-1}.kit-aside .kit-scenes .preset{font-size:13px;padding:0 6px}
.kit[data-form=glass] .kit-aside [data-pic=curve] .p-number{font-size:22px}.kit-aside .p-label{font-size:12px}.kit-aside .p-label svg,.kit-aside .p-graph{display:none}
.kit-aside:has(.own-editing){display:block}}
@container tile (max-width:175px){.kit .p-status{font-size:11px;gap:0 6px}.kit .p-head .p-badge{width:26px;height:26px;background:none}.kit .p-meter .entity-extra{width:100%;justify-content:space-between}.kit .p-window{inset-block:27% 44%}.kit [data-pic=shade]{min-height:232px}.kit .p-number{font-size:22px}}

/* sizes chosen in the Designer or while editing */
.kit .kit-grid>[data-span='2'],.kit .kit-grid>:has(>[data-span='2']),.kit .kit-grid>[data-span='3'],.kit .kit-grid>:has(>[data-span='3']){grid-column:span 2}
.kit .kit-grid>:is([data-rows='2'],:has(>[data-rows='2'])){grid-row:span 2}
.kit .kit-grid>:is(.tile-edit-item,.design-tile):has(>:is([data-pic=media],[data-pic=curve],[data-pic=unit])){grid-column:span 2}
.kit[data-form=glass] .kit-grid>:is(.tile-edit-item,.design-tile):has(>:is([data-pic=shade],[data-pic=climate])){grid-column:span 2}
.kit .kit-grid>.tile-edit-item>.kt{flex:1;width:100%}
.kit .kit-grid>:is(.media-card,.cam-box,.tile){grid-column:1/-1;color:var(--ink);font-family:'Inter Tight',sans-serif;line-height:1.45}

@container kit (min-width:620px){
.kit .kit-scenes>div:has(>:nth-child(4)) .preset{flex-basis:90px}
.kit-in{padding:30px 3% 32px}
.kit .kit-head{margin-bottom:28px}
.kit .kit-title{font-size:clamp(30px,3.6cqi,46px)}
.kit .kit-head time{font-size:clamp(46px,5.4cqi,74px)}
.kit .kit-date{font-size:16px}
.kit .kt{--pad:16px}
.kit .p-badge{width:42px;height:42px;border-radius:14px}
.kit .kt .entity-name{font-size:16px}
.kit .p-number{font-size:30px}
.kit[data-flow=wide] .kit-grid{grid-template-columns:repeat(12,minmax(0,1fr))}
.kit[data-flow=wide] .kit-grid>*,.kit[data-flow=wide] .kit-grid>:where(.tile-edit-item,.design-tile):has(>.kt),.kit[data-flow=wide] .kit-grid>[data-pic]{grid-column:span 4}
.kit[data-flow=wide] .kit-grid>[data-pair]{grid-column:span 8}
.kit[data-flow=wide] .kit-grid>:is([data-pic=media],:has(>[data-pic=media])){grid-column:span 12}
.kit[data-flow=wide] .kit-grid>:is([data-span='2'],:has(>[data-span='2'])){grid-column:span 8}
.kit[data-flow=wide] .kit-grid>:is([data-span='3'],:has(>[data-span='3']),.media-card,.cam-box,.tile){grid-column:1/-1}
.kit[data-flow=aside] .kit-body .kit-grid{grid-template-columns:repeat(3,minmax(0,1fr))}
.kit[data-flow=aside] .kit-body .kit-grid>*,.kit[data-flow=aside] .kit-body .kit-grid>:where(.tile-edit-item,.design-tile):has(>.kt),.kit[data-flow=aside] .kit-body .kit-grid>[data-pic]{grid-column:auto}
.kit[data-flow=aside] .kit-body .kit-grid>:is([data-pic=media],:has(>[data-pic=media]),[data-span='2'],:has(>[data-span='2'])){grid-column:span 2}
.kit[data-flow=aside] .kit-body .kit-grid>:is([data-span='3'],:has(>[data-span='3']),.media-card,.cam-box,.tile){grid-column:1/-1}
.kit-aside{display:grid;grid-template-columns:auto minmax(0,1fr);gap:16px 40px;align-items:start;padding:28px 3% 18px}
.kit .kit-aside .kit-head{margin:0}.kit .kit-aside time{font-size:58px}.kit-aside .kit-scenes{grid-column:1/-1;margin:0}
.kit .p-song{font-size:clamp(23px,2.5cqi,32px)}
.kit .p-sleeve{width:100px;height:100px;margin-inline-end:28px}.kit .p-sleeve::before{inset:3px -32px 3px 38px}
.kit .p-lamp{height:82%}
.kit .p-times{font-size:11px}
.kit[data-form=glass] .kit-body :is([data-pic=climate],[data-pic=media]){min-height:236px}
.kit[data-form=glass] [data-pic=light] .p-number{margin-top:2px}
}
@container kit (min-width:1000px){
.kit-in{padding:38px 4.5% 40px}
.kit .kt{--pad:20px}
.kit .kt .entity-name{font-size:17px}
.kit .p-number{font-size:clamp(30px,2.7cqi,40px)}
.kit [data-pic=light]{min-height:226px;padding-bottom:10px}
.kit .p-window{width:32%;inset-block:29% 27%}
.kit[data-flow=wide] .kit-grid>*,.kit[data-flow=wide] .kit-grid>:where(.tile-edit-item,.design-tile):has(>.kt),.kit[data-flow=wide] .kit-grid>[data-pic]{grid-column:span 3}
.kit[data-flow=wide] .kit-grid>:is([data-pic=unit],:has(>[data-pic=unit])){grid-column:span 4}
.kit[data-flow=wide] .kit-grid>:is([data-pair],[data-pic=media],:has(>[data-pic=media]),[data-span='2'],:has(>[data-span='2'])){grid-column:span 6}
.kit[data-flow=wide] .kit-grid>:is([data-span='3'],:has(>[data-span='3']),.media-card,.cam-box,.tile){grid-column:1/-1}
.kit [data-pic=unit]{min-height:104px}
.kit [data-pic=unit] .p-badge{width:50px;height:50px;border-radius:17px}
.kit .p-graph svg{height:92px}
.kit-cols{display:grid;grid-template-columns:clamp(270px,25%,390px) minmax(0,1fr)}
.kit[data-flow=aside] .kit-in{padding:34px clamp(24px,3.8%,70px) 44px}
.kit-aside{display:block;padding:42px clamp(24px,3cqi,54px);border-inline-end:1px solid #ffffff24}
.kit .kit-aside .kit-head{margin-bottom:34px}
.kit .kit-aside time{font-size:clamp(64px,6.1cqi,98px)}.kit .kit-aside .kit-date{font-size:18px}
.kit-aside .kit-grid{gap:22px 10%;padding:28px 0;border-block:1px solid #ffffff33}
.kit-aside .kit-scenes{margin-top:34px}
.kit-aside .kit-scenes .kit-sep{display:block;font-size:22px}
.kit-aside .kit-scenes>div{display:grid;gap:4px}
.kit .kit-aside .preset{justify-content:flex-start;gap:16px;min-height:60px;padding:0;border-radius:30px;background:none;font-size:17px}
.kit .kit-aside .preset svg{width:44px;height:44px;padding:11px;border-radius:50%;background:#ffffff20}
.kit .kit-aside .preset[aria-pressed=true]{background:none;color:inherit}
.kit .kit-aside .preset[aria-pressed=true] svg{background:#fff;color:#482976}
.kit[data-form=glass] .kt .entity-name{font-size:16px}
.kit[data-form=glass] [data-pic=light]{min-height:168px}
.kit[data-form=glass] [data-pic=unit]{min-height:92px;--pad:14px;gap:8px}
.kit[data-form=glass] [data-pic=unit] .p-badge{width:40px;height:40px;border-radius:50%}
.kit[data-form=glass] [data-pic=unit] :is(.toggle,.round){background:none}
.kit[data-form=glass] [data-pic=light] .p-badge{margin-bottom:2px}
.kit :is(.kit-sep,.own-sep-head h2){font-size:22px}
.kit-body{gap:28px}
}
`;var E=".aura[data-form]",Tt=J.replace(/@container kit [^{]*\{[^]*?\n\}/g,"").split(`
`).filter(t=>/\.kt|\.p-|data-(?:pic|bright|solid)|@keyframes/.test(t)&&!/kit-(?:aside|grid|body|in|scenes)\b(?![^{]*,\.kt)/.test(t.replace(/:is\(\.kt,\.kit-scenes\)/g,".kt"))).join(`
`).replace(/\.kit(?![-\w])/g,E),x=(t,i)=>t.split("|").map(a=>`${E} ${a}`).join(",")+`{${i}}`,_t=[`${E}{font-family:var(--k-font)}`,x(".kt","--pad:16px;gap:10px;font-family:var(--k-font);letter-spacing:-.02em;line-height:1.2"),x(".kt .p-badge","width:40px;height:40px;border-radius:14px"),x(".kt .entity-name","font-size:15px"),x(".kt[data-pic=media]","grid-column:span 2"),x(".kt[data-pic=unit]|.kt[data-pic=curve]|.kt[data-pic=climate]|.kt[data-pic=shade]","grid-column:auto"),x(".tile-edit-item>.kt","flex:1;width:100%"),x(".kt[data-pic=light]","min-height:196px"),x(".kt .p-lamp","height:78%"),x(".kt[data-tint]","--ground:var(--high)!important;--text:var(--ink)!important;--tone:var(--accent)!important"),x(".kit","background:none;border-radius:0;overflow:visible"),x(".kit>.kit-in|.kit>.kit-cols>.kit-in","padding-inline:0;padding-top:0"),x(".kit .kit-aside","border-radius:var(--k-radius)"),`@media(max-width:950px){${x(".entity-grid>.kt[data-pic=unit]|.entity-grid>.kt[data-pic=curve]","grid-column:span 2")}}`,`@media(max-width:600px){${x(".entity-grid:has(>.kt)","grid-template-columns:repeat(2,minmax(0,1fr));gap:12px")}${x(".kt","--pad:14px")}}`].join(`
`),Dt=t=>`${E}{${Object.entries(P(t)).map(([i,a])=>`--k-${i}:${a};`).join("")}}
${Tt}
${_t}`;export{At as fontFaces,J as kitCSS,Vt as kitPage,Bt as kitTile,Dt as pageCSS,Ut as validateKit};
