export const MEDIA_CHUNK = 1024 * 1024;
export const MEDIA_MAX = 15 * MEDIA_CHUNK;
export const MEDIA_EXT = {'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif','video/mp4':'mp4','video/quicktime':'mov','video/webm':'webm'};
export function sniffMedia(b) {
  const ascii = (a,z) => String.fromCharCode(...b.slice(a,z));
  if (b[0] === 255 && b[1] === 216 && b[2] === 255) return 'image/jpeg';
  if (ascii(1,4) === 'PNG' && b[0] === 137) return 'image/png';
  if (ascii(0,4) === 'RIFF' && ascii(8,12) === 'WEBP') return 'image/webp';
  if (ascii(0,4) === 'GIF8') return 'image/gif';
  if (ascii(4,8) === 'ftyp') {
    if (ascii(8,12) === 'qt  ') return 'video/quicktime';
    if (/^(isom|iso[2-9]|mp4[12]|avc1|M4V |MSNV|dash)$/.test(ascii(8,12))) return 'video/mp4';
  }
  if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3 && ascii(0,Math.min(b.length,128)).includes('webm')) return 'video/webm';
  return '';
}
