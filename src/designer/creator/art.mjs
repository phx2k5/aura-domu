// Built-in landscapes, shared by the Designer and the community list.
export const looks = Object.freeze([
  {name:'Aura Pur', surface:'#1b2a41', accent:'#79e4d1', art:4},
  {name:'Nordlicht', surface:'#182c49', accent:'#67e8d0', art:0, colors:['#101f34','#40579c','#ffaaa2','#475781','#213d61','#101e35','#6efce1']},
  {name:'Abendrot', surface:'#3d2539', accent:'#ffb17a', art:1, colors:['#311e2e','#914c76','#ffc381','#c77674','#78405b','#351f35','#ffb987']},
  {name:'Waldsee', surface:'#14383b', accent:'#bce688', art:2, colors:['#0d2b2c','#246373','#efd690','#4a9786','#23645d','#102f36','#86f9c4']},
  {name:'Lavendel', surface:'#30264d', accent:'#cfafff', art:3, colors:['#211938','#8458ab','#f4bdde','#926cae','#543c80','#251d46','#e7a5ff']}
]);
// Drawn from a fixed seed, so a look always shows the same landscape.
export function artSVG(look) {
  const open = '<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="460" viewBox="0 0 1000 460" preserveAspectRatio="xMidYMin slice">';
  const many = (n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const gradient = (id,a,b,c)=>`<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".63" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
  if (!look.colors) return open+`<defs><linearGradient id="p" x1="1" x2="0" y2="1"><stop stop-color="#285366"/><stop offset=".5" stop-color="#173049"/><stop offset="1" stop-color="#122339"/></linearGradient></defs>
    <rect width="1000" height="460" fill="url(#p)"/><g fill="none" stroke="#9fd8dc">
    <ellipse cx="780" cy="-20" rx="330" ry="270" stroke-width="44" opacity=".12"/><ellipse cx="780" cy="-20" rx="430" ry="360" stroke-width="3" opacity=".14"/></g></svg>`;
  const [base,sky,horizon,far,mid,near,glow] = look.colors;
  let seed = 1209+look.art*88;
  const rand = ()=>(seed = seed*16807%2147483647)/2147483647;
  const ridge = (y,h,color,phase,trees)=>{
    const at = x=>y+h*(Math.sin(x/107+phase)*.28+Math.sin(x/53+phase)*.18+Math.cos(x/31+phase)*.08-Math.abs(x-670)/540);
    const line = many(201,i=>'L'+i*5+' '+(at(i*5)-rand()*6).toFixed(1));
    return `<path fill="${color}" d="M0 460 ${line}V460Z"/>`+(trees ? many(235,i=>{
      const x = i*4.3, size = (7+rand()*24)*(1+Math.abs(x-620)/350);
      return `<path fill="${color}" transform="translate(${Math.round(x)} ${Math.round(at(x)+4)}) scale(${(size/40).toFixed(2)})" d="M0-40l-5 15 3-1-6 13 4-2L-11 0h22L4-15l4 2-6-13 3 1Z"/>`;
    }) : '');
  };
  return open+`<defs>${gradient('s',base,sky,horizon)}${gradient('l',horizon,mid,near)}
    <radialGradient id="h"><stop stop-color="${horizon}" stop-opacity=".85"/><stop offset="1" stop-color="${horizon}" stop-opacity="0"/></radialGradient>
    <linearGradient id="a" x2=".2" y2="1"><stop stop-color="${glow}" stop-opacity="0"/><stop offset=".55" stop-color="${glow}" stop-opacity=".44"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></linearGradient></defs>
    <path fill="url(#s)" d="M0 0h1000v255H0Z"/><ellipse cx="695" cy="208" rx="340" ry="152" fill="url(#h)"/>
    <path fill="url(#a)" d="M0 60Q390 200 560 28T1000-44V34Q810-36 627 64T0 142Z"/>
    ${many(125,()=>`<circle cx="${Math.floor(rand()*1000)}" cy="${Math.floor(rand()*155)}" r="${(.3+rand()).toFixed(1)}" fill="white" opacity="${(.25+rand()*.65).toFixed(2)}"/>`)}
    <circle cx="699" cy="106" r="65" fill="url(#h)"/><circle cx="699" cy="106" r="24" fill="#fff3d8"/>
    ${ridge(193,61,far,1)}${ridge(222,74,mid,4)}<rect y="236" width="1000" height="224" fill="url(#l)"/>
    ${many(80,()=>`<rect x="${638+rand()*101}" y="${238+rand()*79}" width="${5+rand()*28}" height="1" fill="#fff3da" opacity=".4"/>`)}
    ${ridge(344,130,near,2,true)}</svg>`;
}
export const artURL = look=>'data:image/svg+xml,'+encodeURIComponent(artSVG(look));
