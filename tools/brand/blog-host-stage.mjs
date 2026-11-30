// Usage: node tools/brand/blog-host-stage.mjs public/people/host-santa.webp public/blog-hosts/santa.webp [right-side darkening 0..1]
// Build a 16:9 studio frame from a portrait with a plain gradient background:
// the clean top strip of the portrait is stretched over the frame, the sharp portrait sits at ~32% with feathered sides.
import { createRequire } from "node:module"; const sharp = createRequire(import.meta.url)("sharp");
const [,, src, out] = process.argv;
const W = 1280, H = 720;
const meta = await sharp(src).metadata();
const ph = H, pw = Math.round(meta.width * H / meta.height);
// the top strip of the portrait (above the head) is clean studio background: stretch it over the whole frame
const strip = await sharp(src).extract({ left: 0, top: 0, width: meta.width, height: Math.round(meta.height * 0.07) }).toBuffer();
const shade = Buffer.from(`<svg width="${W}" height="${H}"><defs><radialGradient id="v" cx="0.35" cy="0.4" r="0.9">
<stop offset="0.45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.45"/></radialGradient>
<linearGradient id="r" x1="0" x2="1"><stop offset="0.42" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${process.argv[4] ?? 0.3}"/></linearGradient></defs>
<rect width="100%" height="100%" fill="url(#v)"/><rect width="100%" height="100%" fill="url(#r)"/></svg>`);
const bg = await sharp(strip).resize(W, H, { fit: "fill" }).blur(30).composite([{ input: shade }]).toBuffer();
const feather = Math.round(pw * 0.18);
const mask = Buffer.from(`<svg width="${pw}" height="${ph}"><defs><linearGradient id="g" x1="0" x2="1">
<stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="${feather/pw}" stop-color="#fff" stop-opacity="1"/>
<stop offset="${1-feather/pw}" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
<rect width="100%" height="100%" fill="url(#g)"/></svg>`);
const fg = await sharp(src).resize(pw, ph).ensureAlpha().composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
const left = Math.round(W * 0.32 - pw / 2);
await sharp(bg).composite([{ input: fg, left, top: 0 }]).webp({ quality: 78 }).toFile(out);
console.log(out, pw, left);
