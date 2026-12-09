// node scripts/preview.mjs out.png page-pdf... : rasterises PDFs side by side for visual QA
import * as mupdf from "mupdf"; import fs from "fs"; import sharp from "sharp";
const [out, ...files] = process.argv.slice(2); const scale = +(process.env.SCALE || 1.6);
const imgs = [];
for (const f of files) { const d = mupdf.Document.openDocument(fs.readFileSync(f), "application/pdf"); const pg = d.loadPage(0); const b = pg.getBounds();
  imgs.push(Buffer.from(pg.toPixmap(mupdf.Matrix.scale(scale, scale), mupdf.ColorSpace.DeviceRGB).asPNG())); console.log(f, b.map((x) => Math.round(x)).join(",")); }
const metas = await Promise.all(imgs.map((i) => sharp(i).metadata()));
const W = metas.reduce((s, m) => s + m.width + 8, 0), H = Math.max(...metas.map((m) => m.height));
let x = 0; const comps = imgs.map((input, i) => { const c = { input, left: x, top: 0 }; x += metas[i].width + 8; return c; });
await sharp({ create: { width: W, height: H, channels: 3, background: "#888" } }).composite(comps).png().toFile(out);
