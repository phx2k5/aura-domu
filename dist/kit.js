var G=class extends Error{constructor(i){super(i),this.code=i}};function U(t,i="shape"){if(!t)throw new G(i)}function rt(t,i,e=[]){U(t&&Object.getPrototypeOf(t)===Object.prototype),U(i.every(a=>Object.hasOwn(t,a)));for(let a of Reflect.ownKeys(t)){let n=Object.getOwnPropertyDescriptor(t,a);U((i.includes(a)||e.includes(a))&&n.enumerable&&"value"in n,"field")}}var g=t=>String(t??"").replace(/[&<>"']/g,i=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[i]),T=(t,i)=>Array.from({length:t},(e,a)=>i(a)).join(""),o=t=>Number(t).toFixed(1).replace(/\.0$/,""),lt=t=>"data:image/svg+xml,"+encodeURIComponent(t),D=(t,i,e='x2="0" y2="1"')=>`<linearGradient id="${t}" ${e}>${i.map((a,n)=>`<stop offset="${o(n/(i.length-1)*100)}%" stop-color="${a}"/>`).join("")}</linearGradient>`,zt=(t,i=0)=>/lamp/.test(t.attrs?.icon||"")?/floor|desk|table|standing|lamp$/.test(t.attrs.icon)&&!/ceiling/.test(t.attrs.icon):i%2===1;function dt(t,i,e){let a=D(t+"m",["#191c24","#575358","#35343a","#14131a"],'x2="1" y2=".15"'),n=`<radialGradient id="${t}h"><stop stop-color="#ffe4a8" stop-opacity=".85"/><stop offset="1" stop-color="#ffab49" stop-opacity="0"/></radialGradient>`,s=D(t+"s",e?["#bc7539","#ffdb95","#fff1bb","#e59648"]:["#353539","#66636a","#44464b","#222229"],'x2="1" y2=".05"'),p=e?"#ffde91":"#70747b";return`<svg class="p-lamp" viewBox="0 0 150 215" preserveAspectRatio="xMidYMin meet"><defs>${a}${n}${i?s:""}</defs>`+(i?`<ellipse cx="83" cy="192" rx="37" ry="6" fill="url(#${t}m)" stroke="#a5977f" stroke-opacity=".35"/><path stroke="#18181c" stroke-width="7" d="M83 96V190"/><path stroke="#ad895d" stroke-width="2" d="M81 96V190"/>
      <ellipse class="p-halo" cx="83" cy="103" rx="76" ry="56" fill="url(#${t}h)"/><path d="M48 43Q83 39 118 43L131 106Q83 114 35 106Z" fill="url(#${t}s)"/>
      <path stroke="#42281a" opacity=".18" d="${T(34,l=>`M${49+2*l} 43L${o(36+l*2.8)} 106`)}"/><ellipse cx="83" cy="106" rx="48" ry="4" fill="${p}"/>`:`<path d="M76 0v60" stroke="#13131a" stroke-width="4"/><rect x="67" y="46" width="18" height="25" rx="4" fill="url(#${t}m)"/>
      <path fill="url(#${t}m)" stroke="#d3b88a" stroke-opacity=".27" d="M19 111Q24 77 63 63L66 59H86L89 63Q130 78 133 111Z"/><ellipse cx="76" cy="111" rx="57" ry="10" fill="${p}"/>
      <ellipse cx="76" cy="110" rx="49" ry="6" fill="${e?"#fffbd9":"#333333"}"/><ellipse class="p-halo" cx="76" cy="134" rx="90" ry="74" fill="url(#${t}h)"/>`)+"</svg>"}var ct=lt(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 150" preserveAspectRatio="none">${D("s",["#284477","#779adc","#ffca9b","#ac8aa2"])}<path fill="url(#s)" d="M0 0h100v150H0Z"/><circle cx="69" cy="80" r="11" fill="#fff3c8"/>
<path fill="#667197" d="M0 86 31 73 66 101 100 83V150H0Z"/><path fill="#394972" d="M0 119 27 96 53 110 86 90 100 94V150H0Z"/><path fill="#1e2b45" d="M0 108 43 122 67 120 100 103V150H0Z"/></svg>`);function gt(){let t=448,i=()=>(t=t*16807%2147483647)/2147483647,e=(a,n,s,p)=>{let l="",w=["","",""];for(let m=0;m<46;m++){let $=m*18,b=a-i()*p,u=s+i()*18;l+=`M${$} ${o(b)}h${o(u)}v200h-${o(u)}zm4 0v-5h7v5zm2 0h1v-${o(i()*23)}h-1z`;for(let v=0;v<20;v++)i()>.64&&(w[Math.floor(i()*3)]+=`M${$+4+v%3*4} ${o(b+5+Math.floor(v/3)*6)}h2.5v2h-2.5z`)}return`<path fill="${n}" d="${l}"/>`+w.map((m,$)=>`<path fill="#ffb881" opacity="${[.2,.5,.85][$]}" d="${m}"/>`).join("")};return lt(`<svg xmlns="http://www.w3.org/2000/svg" width="820" height="340" viewBox="0 0 820 340">${D("d",["#282365","#a8569b","#ff977b","#813969"])}<rect width="820" height="340" fill="url(#d)"/>
<g fill="#ffdbcf">${T(110,()=>`<circle cx="${o(i()*820)}" cy="${o(i()*126)}" r="${o(i()*1.25)}" opacity="${o(i())}"/>`)}</g><circle cx="595" cy="142" r="63" fill="#ffdaac"/><circle cx="595" cy="142" r="61" fill="#fff0c8"/>
<g stroke="#ffb8a1" opacity=".5">${T(29,()=>`<path d="M${o(i()*820)} ${o(92+i()*90)}h${o(i()*116)}" stroke-width="${o(i()*3)}"/>`)}</g>
<path fill="#98537c" d="M0 196L310 171 375 185 468 157 530 177 657 157 733 121 820 172V340H0Z"/><path fill="#744574" d="M0 213L354 165 508 194 572 175 621 189 766 142 820 128V340H0Z"/>
${e(228,"#623c6a",13,45)}<g stroke="#452959" fill="none"><path stroke-width="4" d="M660 239Q680 205 681 102Q685 204 705 239M681 116V65M666 190H698M674 127H690"/><path d="m670 201 22-18-15-20 9-14-6-12m17 66-24-20 14-20-9-14 6-12"/></g>
${e(273,"#372852",21,67)}${e(324,"#201e39",26,82)}<g fill="none" stroke="#1b172f"><path stroke-width="8" d="m762 340-12-280"/><path stroke-width="5" d="M722 75h56m-50 13h49m-36 32h32"/>
<path stroke-width="1.7" d="M722 75Q575 220 296-20M775 75Q564 190 326-20M750 89Q580 232 290-30M751 86q48 36 130 45M744 120q88 45 172 32M754 128Q617 255 395 198M748 144Q567 274 387 204"/></g></svg>`)}var R,ot="M30.3 145a92 92 0 1 1 159.4 0";function ft(t,i){let e=(150+240*i)*Math.PI/180;return`<svg viewBox="0 0 220 150">${D(t+"a",["#ffbd73","#ff835b"],'x2="1" y2="0"')}<g stroke-width="1.5">${T(41,a=>`<path transform="rotate(${a*6-120} 110 99)" d="M110 19v${a%5?4:8}" stroke="${a<=i*40&&i?"#ffb67e":"#647086"}"/>`)}</g>
    <g stroke-width="8" stroke-linecap="round" fill="none"><path d="${ot}" stroke="#353d4c"/>${i?`<path d="${ot}" pathLength="100" stroke="url(#${t}a)" stroke-dasharray="${o(i*100)} 101"/>`:""}</g>
    ${i?`<circle cx="${o(110+92*Math.cos(e))}" cy="${o(99+92*Math.sin(e))}" r="6.5" stroke="#ff9764" stroke-width="3" fill="#fff"/>`:""}</svg>`}function st(t,i,e=Date.now(),[a,n]=[10,72]){let s=e-i*36e5,p=(t||[]).filter(d=>Number.isFinite(d.v)&&d.t>=s&&d.t<=e+3e5);if(p.length<3)return null;let l=Math.ceil(p.length/48),w=p.filter((d,f)=>f%l===0||f===p.length-1),m=Math.min(...w.map(d=>d.v)),$=Math.max(...w.map(d=>d.v)),b=Math.max($-m,1),u=(b-($-m))/2,v=w.map(d=>[Math.min(1,(d.t-s)/(i*36e5))*550,n-(d.v-m+u)/b*(n-a)]);return{d:v.reduce((d,[f,k],S)=>{if(!S)return`M${o(f)} ${o(k)}`;let[y,F]=v[S-1],q=(y+f)/2;return d+`C${o(q)} ${o(F)} ${o(q)} ${o(k)} ${o(f)} ${o(k)}`},""),start:v[0][0],end:v.at(-1)}}var pt=(t,i)=>`<g style="color:${i}"><path class="p-line" d="${t.d}"/><circle cx="${o(t.end[0])}" cy="${o(t.end[1])}" r="4" fill="currentColor"/></g>`;function V(t){let[i,...e]=String(t??"").split(" · "),a=/^([-−+]?\d[\d.,\u00a0\u202f' ]*)\s?(.{0,12})$/u.exec(i.trim());return a?{number:a[1].trim(),unit:a[2].trim(),rest:e.join(" · ")}:{word:i.trim(),rest:e.join(" · ")}}var A=(t,i)=>{let{number:e,unit:a,word:n,rest:s}=V(t);return`<span class="p-number${e?"":" p-word"}"${i?" data-live":""}>${g(e||n)}${e&&a?`<small>${g(a)}</small>`:""}</span>${s?`<span class="p-note">${g(s)}</span>`:""}`},P=t=>`<span class="p-number"><span data-live>${t}</span><small>%</small></span>`;function jt({id:t="",state:i,attrs:e={},kind:a}){let n=s=>s==null||s===""||!Number.isFinite(Number(s))?null:Math.max(0,Math.min(100,Math.round(Number(s))));return t.startsWith("light.")||a==="light"?i==="on"?n((e.brightness??255)/2.55):0:t.startsWith("cover.")||t.startsWith("valve.")?n(e.current_position)??{open:100,closed:0}[i]??null:null}function Mt(t,i={}){let e=t.id.split(".")[0];return e==="light"||t.kind==="light"||i.lamp?"light":e==="climate"?"climate":e==="media_player"?"media":e==="cover"&&i.shade?"shade":e==="sensor"&&["temperature","humidity"].includes(t.attrs?.device_class)?"curve":"unit"}var Ut={curve:0,light:1,shade:2,climate:3};function mt({kit:t,tokens:i},{row:e,name:a,state:n,icon:s="",toggle:p="",extra:l="",dim:w="",chips:m="",open:$,on:b=!1,off:u=!1,warn:v=!1,more:r={}},d={}){let f=t.form==="glass",k=Mt(e,r),S=u?null:jt(k==="light"?{...e,kind:k}:e),y=t.tones||[],F=d.surface||i.surface,q=W(F,d.text||i.text),tt=e.id.startsWith("lock.")?e.state==="locked":e.attrs?.device_class?!v:null,it=d.accent||(f?i.text:k==="media"?q:k!=="unit"?y[Ut[k]]:tt?y[0]:tt===!1?y[3]:b?y[2]:null)||q,Rt=g(e.id),H="p"+String(r.uid||"")+e.id.replace(/\W/g,"_")+(b?"1":"0"),Q=`<span class="p-badge">${s}</span>`,I=`<span class="entity-name">${g(a)}</span>`,L=`<span class="p-head">${Q}${I}</span>`,C=(h,x=$||e.id)=>`<button class="entity-main" data-act="details" data-id="${g(x)}" title="${g(x)}">${h}</button>`,Z=h=>`<span class="p-pic" aria-hidden="true">${h}</span>`,O;if(k==="light"){let h=!u&&b&&e.attrs?.brightness!=null?P(S):A(n),x=w||'<i class="p-track" aria-hidden="true"></i>';O=C((f?Q:Z(dt(H,zt(e,r.turn),b&&!u)))+`<span class="p-text">${I}${h}${m}</span>`)+p+l+x}else if(k==="shade"){let{word:h}=V(n);O=C(L+(f?"":Z(`<span class="p-window"><img src="${ct}" alt=""><i class="p-slats"></i></span>`))+`<span class="p-text">${!u&&S!=null?P(S)+`<span class="p-note">${g(h)}</span>`:A(n)}${m}</span>`)+(l||r.slider?`<span class="p-meter">${l}${r.slider||""}</span>`:"")}else if(k==="climate"){let h=u||r.target==null?0:Math.max(.02,Math.min(1,(r.target-r.low)/(r.high-r.low||1)));O=C(L+`<span class="p-dial">${f?"":Z(ft(H,h))}<span class="p-text">${r.target!=null&&!u?`<span class="p-number">${g(r.shown)}</span><span class="p-note">${g(r.aim)}</span>`:A(n)}</span></span>${m}`)+`<span class="p-gauge">${l}${r.target!=null&&r.status?`<span class="p-status">${r.status.map(x=>`<span>${g(x)}</span>`).join("")}</span>`:""}</span>`}else if(k==="media"){R||=gt();let h=e.attrs?.media_title,x=`<img src="${g(f&&r.art||R)}" alt="">`;O=(f?"":Z(x))+C(L+`<span class="p-now">${f?`<span class="p-sleeve" aria-hidden="true">${x}</span>`:""}<span class="p-text"><span class="p-song">${g(h||n)}</span><span class="p-note">${g(h?e.attrs.media_artist||V(n).word:"")}</span>${m}</span></span>`)+`<span class="p-eq" aria-hidden="true" data-play="${e.state==="playing"}"><i></i><i></i><i></i><i></i><i></i></span>`+(r.transport||l?`<span class="p-play"><span class="p-transport">${r.transport||l}</span>${r.volume?`<span class="p-volume">${r.volume}</span>`:""}</span>`:"")}else if(k==="curve"){let h=r.hours||24,x=r.pair,M=st(r.curve,h,r.now,x?[6,48]:void 0),N=x&&st(x.curve,h,r.now,[36,74]),wt=e.attrs.device_class==="humidity"?[y[2],y[0]]:[y[0],y[2]],[E,et]=wt.map(z=>f?"currentColor":d.accent||z||i.accent),at=(z,yt,$t)=>C(`<span class="p-label" style="--tone:${$t}">${z.icon}${g(yt)}</span>${A(z.state)}`,z.row.id),nt=!M&&!N?"":`<span class="p-graph" aria-hidden="true"><svg viewBox="${f?"0 0 550 80":"-14 0 578 80"}" preserveAspectRatio="none">${f?"":`<defs><linearGradient id="${H}f" x2="0" y2="1"><stop stop-color="${E}" stop-opacity=".3"/><stop offset="1" stop-color="${E}" stop-opacity="0"/></linearGradient></defs><path stroke="currentColor" opacity=".14" stroke-dasharray="3 4" d="${T(7,z=>`M${o(z*550/6)} 0v80`)}"/>`}
      ${M&&!f?`<path d="${M.d}V80H${o(M.start)}Z" fill="url(#${H}f)"/>`:""}${M?pt(M,E):""}${N?pt(N,et):""}</svg>${f||!r.times?"":`<span class="p-times">${r.times.map(z=>`<i>${g(z)}</i>`).join("")}</span>`}</span>`;O=x?`<div class="p-top"><span class="p-head">${r.badge?`<span class="p-badge">${r.badge}</span>`:Q}<span class="entity-name">${g(r.room)}</span></span>${r.period||""}</div><div class="p-stats">${at({row:e,state:n,icon:s},r.word,E)}${at(x,x.word,et)}</div>${nt}`:C((f?`<span class="p-label">${s}${I}<span class="p-short">${g(r.word||a)}</span></span>`:L)+`<span class="p-text">${A(n)}${m}</span>${nt}`)}else{let{number:h,unit:x,word:M,rest:N}=V(n);O=C(Q+`<span class="p-text">${I}<span class="p-note">${g([h?[h,x].filter(Boolean).join(" "):M,N].filter(Boolean).join(" · "))}</span>${m}</span>`)+(l||p?`<span class="p-side">${l}${p}</span>`:"")+w}let vt=f&&k==="light"&&b&&!u&&!d.surface;return`<article class="entity kt" data-pic="${k}" data-on="${b}" data-off="${u}" data-warn="${v&&!u}"${r.pair?" data-pair":""}${vt?" data-bright":""}${d.surface?" data-solid":""}${d.span>1&&!(k==="media"&&d.span===2)?` data-span="${Math.min(3,d.span)}"`:""}${d.rows>1?' data-rows="2"':""} style="--ground:${F};--text:${q};--tone:${f&&!d.surface?it:W(F,it,3)};--lv:${S??(b?100:0)}">${O}</article>`}function St({kit:t},i,e){let a=t.form==="glass",n=p=>`<span class="p-pic" aria-hidden="true">${p}</span>`,s=p=>`<span class="p-window" style="--lv:${Math.round(p)}"><img src="${ct}" alt=""><i class="p-slats"></i></span>`;if(i==="dial")return ft("d"+e.page+String(e.id).replace(/\W/g,"_"),e.part&&Math.max(.02,e.part));if(i==="lamp"){let p=String(e.id),l=[...p].reduce((w,m)=>w+m.charCodeAt(0),0)%2===1;return a?"":n(dt("r"+e.page+p.replace(/\W/g,"_")+(e.on?1:0),l,e.on))}if(i==="window")return a?"":n(s(e.level));if(i==="blind"){let{word:p,rest:l}=V(e.state);return`${a?"":n(s(e.off?0:e.level))}<span class="p-text">${e.exact?P(Math.round(e.level))+`<span class="p-note">${g(p||l)}</span>`:A(e.state)}</span>`}if(i==="player"){R||=gt();let p=`<img src="${g(a&&e.art||R)}" alt="">`,l=e.title?`<span class="p-text"><span class="p-song">${g(e.title)}</span>${e.artist?`<span class="p-note">${g(e.artist)}</span>`:""}</span>`:"";return`${a?"":n(p)}<span class="p-now">${a?`<span class="p-sleeve" aria-hidden="true">${p}</span>`:""}${l}</span><span class="p-eq" aria-hidden="true" data-play="${e.playing}"><i></i><i></i><i></i><i></i><i></i></span>`}return""}var Ct=Object.freeze({form:["panel","glass"],flow:["wide","aside"],pattern:["none","dusk","aurora"],head:["none","lead","clock"],title:["aura","manrope","dmsans"],text:["aura","manrope","dmsans"]}),ht={gap:[0,28],radius:[0,40]},xt=t=>typeof t=="string"&&/^#[a-f0-9]{6}$/i.test(t);function Ot(t){rt(t,["form","flow","base"],["pattern","head","title","text","tones",...Object.keys(ht)]);for(let[i,e]of Object.entries(Ct))i in t&&U(e.includes(t[i]),"kit");for(let[i,[e,a]]of Object.entries(ht))i in t&&U(Number.isInteger(t[i])&&t[i]>=e&&t[i]<=a,"range");return U(xt(t.base),"color"),"tones"in t&&U(Array.isArray(t.tones)&&t.tones.length>0&&t.tones.length<=7&&t.tones.every(xt),"color"),t}var qt=t=>[1,3,5].map(i=>parseInt(t.slice(i,i+2),16)/255),kt=t=>qt(t).reduce((i,e,a)=>i+(e<=.04045?e/12.92:((e+.055)/1.055)**2.4)*[.2126,.7152,.0722][a],0),J=(t,i)=>{let[e,a]=[kt(t),kt(i)];return(Math.max(e,a)+.05)/(Math.min(e,a)+.05)},W=(t,i,e=4.5)=>i&&J(i,t)>=e?i:J("#ffffff",t)>=J("#111111",t)?"#ffffff":"#111111",bt={aura:"'Inter Tight'",manrope:"'Kit Manrope'",dmsans:"'Kit DM Sans'"},At="U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215",_t="U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1E00-1E9F,U+1EF2-1EFF,U+20A0-20AB,U+20AD-20C4",Bt="U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116",ut={manrope:["manrope","200 800",3],dmsans:["dm-sans","100 1000",2]};function Ft(t,i){return[...new Set(t)].filter(e=>ut[e]).flatMap(e=>{let[a,n,s]=ut[e];return[["latin",At],["latin-ext",_t],["cyrillic",Bt]].slice(0,s).map(([p,l])=>`@font-face{font-family:${bt[e]};font-weight:${n};font-display:swap;src:url(${JSON.stringify(i(`kit-${a}-${p}.woff2`))}) format('woff2');unicode-range:${l}}`)}).join("")}var _=t=>String(t??"").replace(/[&<>"']/g,i=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[i]),Nt=(t,i,e)=>mt(t,i,e);function Vt({kit:t},{title:i,time:e,date:a}){return!t.head||t.head==="none"?"":`<header class="kit-head" data-head="${t.head}"><div class="kit-say"><h2 class="kit-title">${_(i)}</h2><span class="kit-date">${_(a)}</span></div><time data-kit-clock>${_(e)}</time></header>`}function K({kit:t,tokens:i}){let e=n=>bt[t[n]||"aura"]+",'Inter Tight',system-ui,sans-serif",a={base:t.base,ink:W(t.base,i.text),box:i.surface,accent:i.accent,gap:(t.gap??14)+"px",radius:(t.radius??20)+"px",title:e("title"),font:e("text")};return(t.tones||[]).forEach((n,s)=>{a["tone"+s]=n}),a}function Tt(t,{lang:i}={}){let{kit:e}=t,a=K(t);return`<div class="kit"${i?` lang="${_(i)}"`:""} data-flow="${e.flow}" data-pattern="${e.pattern||"none"}" data-form="${e.form}" style="${_(Object.entries(a).map(([n,s])=>`--k-${n}:${s}`).join(";"))}">`}function Dt(t,i,e){let a=t.kit.flow==="aside",n=[...e],s=a&&n.length>1?n.shift():"",p=a&&i.scenes?`<section class="kit-scenes"><h3 class="kit-sep">${_(i.scenesName)}</h3><div>${i.scenes}</div></section>`:"",l=Vt(t,i);return Tt(t,i)+(a?`<div class="kit-cols"><aside class="kit-aside">${l}${s}${p}</aside><div class="kit-in"><div class="kit-body">${n.join("")}</div></div></div>`:`<div class="kit-in">${l}<div class="kit-body">${n.join("")}</div></div>`)+"</div>"}var Y=`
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
.kit [data-pic=light] .p-halo,.kit [data-pic=light] .p-pic::before{opacity:calc(.38 + var(--lv)*.006)}
.kit [data-pic=light]:not([data-on=true]) .p-halo,.kit [data-pic=light]:not([data-on=true]) .p-pic::before{opacity:0}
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
`;var B=".aura[data-form]",Ht=Y.replace(/@container kit [^{]*\{[^]*?\n\}/g,"").split(`
`).filter(t=>/\.kt|\.p-|data-(?:pic|bright|solid)|@keyframes/.test(t)&&!/kit-(?:aside|grid|body|in|scenes)\b(?![^{]*,\.kt)/.test(t.replace(/:is\(\.kt,\.kit-scenes\)/g,".kt"))).join(`
`).replace(/\.kit(?![-\w])/g,B),c=(t,i)=>t.split("|").map(e=>`${B} ${e}`).join(",")+`{${i}}`,Qt=[`${B}{font-family:var(--k-font)}`,c(".kt","--pad:16px;gap:10px;font-family:var(--k-font);letter-spacing:-.02em;line-height:1.2"),c(".kt .p-badge","width:40px;height:40px;border-radius:14px"),c(".kt .entity-name","font-size:15px"),c(".kt[data-pic=media]","grid-column:span 2"),c(".kt[data-pic=unit]|.kt[data-pic=curve]|.kt[data-pic=climate]|.kt[data-pic=shade]","grid-column:auto"),c(".tile-edit-item>.kt","flex:1;width:100%"),c(".kt[data-pic=light]","min-height:196px"),c(".kt .p-lamp","height:70%"),c(".kt[data-pic=unit]","align-content:flex-start"),c(".kt[data-tint]","--ground:var(--high)!important;--text:var(--ink)!important;--tone:var(--accent)!important"),c(".kit","background:none;border-radius:0;overflow:visible"),c(".kit>.kit-in|.kit>.kit-cols>.kit-in","padding-inline:0;padding-top:0"),c(".kit .kit-aside","border-radius:var(--k-radius)"),`@media(max-width:950px){${c(".entity-grid>.kt[data-pic=unit]|.entity-grid>.kt[data-pic=curve]","grid-column:span 2")}}`,`@media(max-width:600px){${c(".entity-grid:has(>.kt)","grid-template-columns:repeat(2,minmax(0,1fr));gap:12px")}${c(".kt","--pad:14px")}${c(".entity-grid>.kt[data-pic=shade]","grid-column:span 2;min-height:190px")}${c(".kt[data-pic=light] .entity-name","max-width:none")}${c(".kt[data-pic=light] .p-lamp","height:52%")}${c(".top","margin-bottom:20px")}${c(".f1-grid","grid-template-columns:minmax(0,1fr)!important")}${c("#energy .tile","min-height:0")}}`,`@media(min-width:1100px){${c(".heat-grid","grid-template-columns:calc((100% - 51px)/4) minmax(0,1fr)")}${c(".heat-foot:not(.custom,.no-gas,.rooms-foot)","grid-template-columns:calc((100% - 51px)/4) minmax(0,1fr) calc((100% - 51px)/4)")}}`].join(`
`),X=t=>{let i=t.indexOf("{"),e={"#":"[data-form=panel]","~":"[data-form=glass]"}[t[0]];return t.slice(e?1:0,i).split("|").map(a=>`${B}${e||""} ${a.replace(/^~/,"")}`).join(",")+t.slice(i)},It=`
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
`.trim().split(`
`).filter(Boolean).map(X).join(`
`),j="~#home .stage[data-awake=false]:not([data-voice])",Lt=`@media(min-width:1100px){${`
~#home{display:flow-root;position:relative}
~#home::before{content:'';position:absolute;inset:14px auto 0 0;width:270px;border-radius:var(--k-radius);background:#21143b42}
~#home>.section{margin-left:300px}
${j}|~#home .presets{float:left;clear:left;box-sizing:border-box;position:relative;width:270px;margin:14px 0 0;padding:26px 22px 8px}
${j} .stage-copy{display:flex;flex-direction:column;gap:6px}
${j} .clock{order:-2;margin:0 0 6px;font-size:72px}
${j} .date{order:-1}
${j} .headline{margin-top:20px;font-size:24px;line-height:1.2;letter-spacing:-.035em}
${j} .stage-notices|${j} .stage-foot{flex:1 1 100%}
${j} .stage-foot{flex-wrap:wrap}
${j} .orb-zone{order:3}
~#home .presets{display:grid;gap:6px;margin:0;padding:8px 22px 26px;overflow:visible}
~#home .presets .preset{justify-content:flex-start;gap:14px;min-height:56px;padding:0;border:0;background:none;box-shadow:none;font-size:16px}
~#home .presets .preset svg{width:44px;height:44px;padding:11px;border-radius:50%;color:#fff;background:#ffffff20}
~#home .presets .preset[aria-pressed=true] svg{background:#fff;color:#482976}
~#home .rooms{grid-template-columns:repeat(3,minmax(0,1fr))}
`.trim().split(`
`).map(X).join(`
`)}${B}[data-form=glass]:not([data-home-cols]) #home .overview[data-n]{grid-template-columns:repeat(3,minmax(0,1fr))}}`,Zt=`@container box (max-width:215px){${`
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
`.trim().split(`
`).map(X).join(`
`)}}`,Et=t=>`${B}{${Object.entries(K(t)).map(([i,e])=>`--k-${i}:${e};`).join("")}}
${Ht}
${Qt}
${It}
${Lt}
${Zt}`;export{Ft as fontFaces,Y as kitCSS,Dt as kitPage,Nt as kitTile,St as pageArt,Et as pageCSS,Ot as validateKit};
