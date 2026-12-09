// Recovers page text from the supplied pre-imposed PDF by rendering each quadrant and OCR-ing it
// (extracted Bengali Unicode in the source PDF is corrupted, so OCR of the rendered glyphs is used).
// Output: content/page-data/ocr-raw.json  (one record per source A4 side quadrant)
import * as mupdf from "mupdf"; import fs from "fs"; import sharp from "sharp"; import { createWorker } from "tesseract.js";
const SRC = process.argv[2] || "content/manuscript/A4_DUPLEX_4P_FOLIOS_PER_A4.pdf";
const doc = mupdf.Document.openDocument(fs.readFileSync(SRC), "application/pdf");
const N = doc.countPages();
const jobs = []; for (let i = 0; i < N; i++) for (let q = 0; q < 4; q++) jobs.push({ pdfPage: i + 1, q });
const out = []; let next = 0;
const CONC = 3;
async function run() {
  const w = await createWorker(["ben", "eng"]);
  while (true) {
    const j = jobs[next++]; if (!j) break;
    const pm = doc.loadPage(j.pdfPage - 1).toPixmap(mupdf.Matrix.scale(300 / 72, 300 / 72), mupdf.ColorSpace.DeviceRGB);
    const W = pm.getWidth(), H = pm.getHeight(); const hw = Math.floor(W / 2), hh = Math.floor(H / 2);
    const left = (j.q % 2) * hw, top = Math.floor(j.q / 2) * hh;
    const crop = await sharp(Buffer.from(pm.asPNG())).extract({ left, top, width: hw, height: hh }).toBuffer();
    const r = await w.recognize(crop);
    out.push({ ...j, text: r.data.text, conf: r.data.confidence });
    if (out.length % 20 === 0) console.log("done", out.length, "/", jobs.length);
  }
  await w.terminate();
}
await Promise.all(Array.from({ length: CONC }, run));
out.sort((a, b) => a.pdfPage - b.pdfPage || a.q - b.q);
fs.writeFileSync("content/page-data/ocr-raw.json", JSON.stringify(out, null, 1));
console.log("OCR complete", out.length);
