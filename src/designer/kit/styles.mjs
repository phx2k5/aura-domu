// Page styles that ship with Aura. A style is data only: names, numbers and colours.
const roles = {light:['mainLight','light'],lamp:['light','light'],plug:['switch','switch'],cover:['cover','cover'],heat:['climate','climate'],
  temp:['temperature','sensor','temperature'],humid:['humidity','sensor','humidity'],player:['player','media_player'],motion:['motion','binary_sensor','motion']};
// Groups are separated by "/". A word with a colon at the end names the group.
const style = (key,name,tokens,kit,tiles) => ({key,name,surface:tokens[0],text:tokens[1],accent:tokens[2],kit,groups:tiles.split(' / ').map(g=>{
  const [first,...rest] = g.split(' ');
  return first.endsWith(':') ? {role:first.slice(0,-1),tiles:rest} : {tiles:[first,...rest]};
})});

export const kitStyles = Object.freeze([
  style('night','Nacht',['#171d29','#f6f8ff','#ffbf69'],
    {form:'panel',flow:'wide',base:'#0a0e16',pattern:'dusk',head:'lead',title:'manrope',text:'manrope',radius:24,gap:14,tones:['#62e8c1','#ffbf69','#8ebeff','#ff9968']},
    'temp humid heat cover light lamp player plug plug motion'),
  style('aurora','Aurora',['#211b4c','#ffffff','#ff993b'],
    {form:'glass',flow:'aside',base:'#472456',pattern:'aurora',head:'clock',title:'dmsans',text:'dmsans',radius:16,gap:14,tones:['#682787','#b7299c','#4a318f','#f42089','#fd626d','#ffb465','#34c1e8']},
    'temp humid / lighting: light lamp cover / media: player heat / comfort: plug plug motion')
]);

export function kitDesign({surface,text,accent,kit,groups}) {
  const roleList = groups.flatMap(g=>g.tiles);
  const inputs = roleList.map((key,i)=>{ const [role,domain,deviceClass] = roles[key]; return {id:i+1,role,domain,...(deviceClass && {deviceClass}),required:false}; });
  let n = 0;
  return {kind:'aura-domu-design',v:3,type:'complete',theme:{v:1,tokens:{surface,accent,text,opacity:100},kit:structuredClone(kit)},
    layout:{v:1,tab:{role:'room',icon:'spark',hero:'none'},inputs,tiles:inputs.map(i=>({id:'t'+i.id,type:'entity',input:i.id})),
      groups:groups.map((g,i)=>({id:'g'+(i+1),...(g.role && {role:g.role}),placements:g.tiles.map(()=>({id:'p'+(++n),tile:'t'+n}))}))}};
}

const texts = {
  de:{night:'Nacht|Dunkel, mit Klimakurven, leuchtenden Lampen und Musikplayer.',aurora:'Aurora|Kräftige Farbverläufe, Glas-Kacheln und eine Seitenleiste mit Szenen.'},
  pl:{night:'Noc|Ciemny, z wykresami klimatu, świecącymi lampami i odtwarzaczem.',aurora:'Aurora|Żywe gradienty, szklane kafelki i pasek boczny ze scenami.'},
  en:{night:'Night|Dark, with climate curves, glowing lamps and a music player.',aurora:'Aurora|Bold gradients, glass tiles and a side bar with scenes.'}
};
export const kitText = (key,language) => (texts[language] || texts.en)[key].split('|');
