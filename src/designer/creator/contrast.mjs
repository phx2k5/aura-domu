// Compare resolved colours with every layer the preview can know. An image or an unknown
// backdrop counts with its least favourable value instead of being reported as safe.
const channel = n => n <= .04045 ? n/12.92 : ((n+.055)/1.055)**2.4;
const luminance = ([r,g,b]) => .2126*channel(r/255)+.7152*channel(g/255)+.0722*channel(b/255);
const ratio = (a,b) => (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
const mix = (top,alpha,below) => top.map((n,i)=>n*alpha+below[i]*(1-alpha));

export function parseColor(value) {
  const hex = /^#([0-9a-f]{6})$/i.exec(value);
  if (hex) return [0,2,4].map(i=>parseInt(hex[1].slice(i,i+2),16));
  const rgb = /^rgba?\(([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:[,/ ]+([\d.]+))?\)$/.exec(value);
  if (rgb) return rgb[4] === undefined || Number(rgb[4]) === 1 ? rgb.slice(1,4).map(Number) : null;
  const srgb = /^color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)\)$/.exec(value);
  return srgb && srgb.slice(1).map(n=>n*255);
}

// Styles run from the board to the tile. The result spans the darkest and lightest backdrop.
export function backdrops(styles, base) {
  let range = base ? [base,base] : [[0,0,0],[255,255,255]];
  for (const {surface,opacity = 100} of styles) {
    const color = surface && parseColor(surface);
    if (color) range = range.map(below=>mix(color,opacity/100,below));
  }
  return range;
}
export function contrast(color, range) {
  const own = luminance(color), [dark,light] = range.map(luminance).sort((a,b)=>a-b);
  return own >= dark && own <= light ? 1 : Math.min(ratio(own,dark),ratio(own,light));
}

// Null means readable. Otherwise return the smallest set of tokens that reaches both limits.
export function readable({text,accent}, range) {
  const weakText = text && contrast(text,range) < 4.5, weakAccent = accent && contrast(accent,range) < 3;
  if (!weakText && !weakAccent) return null;
  const best = r => ['#ffffff','#000000'].map(ink=>[contrast(parseColor(ink),r),ink]).sort((a,b)=>b[0]-a[0])[0];
  let [value,ink] = best(range);
  const solid = value < 4.5;
  if (solid) ink = null;
  return {ink,solid,text:!!weakText || solid,accent:!!weakAccent || solid};
}
export const bestInk = surface => {
  const range = [surface,surface];
  return contrast([255,255,255],range) >= contrast([0,0,0],range) ? '#ffffff' : '#000000';
};
