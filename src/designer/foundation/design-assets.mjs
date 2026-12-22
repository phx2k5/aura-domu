import {check} from './schema.mjs';

// Read dimensions before asking the browser to allocate the decoded surface.
function dimensions(data) {
  const view = new DataView(data);
  if (view.getUint32(0) === 0x89504e47 && view.getUint32(4) === 0x0d0a1a0a &&
      view.getUint32(8) === 13 && view.getUint32(12) === 0x49484452)
    return [view.getUint32(16),view.getUint32(20),'image/png'];
  check(view.getUint16(0) === 0xffd8,'image');
  let i = 2;
  while (i+9 < data.byteLength) {
    check(view.getUint8(i++) === 255,'image');
    const marker = view.getUint8(i++), length = view.getUint16(i);
    check(length >= 2 && i+length <= data.byteLength,'image');
    if ([0xc0,0xc1,0xc2].includes(marker))
      return [view.getUint16(i+5),view.getUint16(i+3),'image/jpeg'];
    check(marker !== 0xda && marker !== 0xd9,'image');
    i += length;
  }
  check(false,'image');
}
async function decode(blob,stored) {
  check(blob instanceof Blob && blob.size >= 24 && blob.size <= 8*1024*1024,'imageSize');
  const [w,h,type] = dimensions(await blob.slice(0,262144).arrayBuffer());
  check(type === blob.type && w && h && w*h <= 12000000 && Math.max(w,h) <= 8192,'image');
  if (stored) check(type === 'image/jpeg' && Math.max(w,h) <= 1920 && blob.size <= 2097152,'image');
  const bitmap = await createImageBitmap(blob);
  try {
    check(bitmap.width*bitmap.height === w*h,'image');
    if (stored) return blob; // Preserve the saved pixels across repeated backup cycles.
    const canvas = document.createElement('canvas');
    const scale = Math.min(1,1920/Math.max(w,h));
    canvas.width = Math.max(1,Math.round(bitmap.width*scale));
    canvas.height = Math.max(1,Math.round(bitmap.height*scale));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
    const out = await new Promise(done=>canvas.toBlob(done,'image/jpeg',0.85));
    canvas.width = canvas.height = 0;
    check(out?.type === 'image/jpeg' && out.size > 0 && out.size <= 2097152,'imageSize');
    return out;
  } finally { bitmap.close(); }
}

export const optimizeImage = file=>decode(file,false);
export const verifyImage = file=>decode(file,true);
