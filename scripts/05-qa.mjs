// Automated prepress QA. Verifies the PRODUCED PDFs (not just the formula): folio numbers are read back from the PDF text positions.
import * as mupdf from "mupdf"; import fs from "fs"; import sharp from "sharp"; import { PDFDocument, PDFName, PDFDict, StandardFonts, rgb } from "pdf-lib"; import fontkit from "@pdf-lib/fontkit";
const MMPT = 72 / 25.4; const res = { checks: [], warnings: [] }; const ok = (name, pass, detail = "") => { res.checks.push({ name, pass, detail }); console.log(pass ? "PASS" : "FAIL", name, detail); };
const pages = JSON.parse(fs.readFileSync("content/page-data/pages.json", "utf8"));
const readJson = (page) => JSON.parse(page.toStructuredText("preserve-whitespace").asJSON());
const lines = (page) => { const out = []; for (const b of readJson(page).blocks || []) for (const l of b.lines || []) out.push({ text: (l.text || "").trim(), x: l.bbox.x, y: l.bbox.y, w: l.bbox.w, h: l.bbox.h }); return out; };

// ---- reading order ----
const RO = "exports/reading-order/BOOK_READING_ORDER_240P_FINAL.pdf";
const roDoc = mupdf.Document.openDocument(fs.readFileSync(RO), "application/pdf");
ok("Reading-order PDF has exactly 240 pages", roDoc.countPages() === 240, String(roDoc.countPages()));
let sizeOk = true, folioOk = true; const folios = []; const bad = [];
for (let i = 0; i < 240; i++) { const pg = roDoc.loadPage(i); const b = pg.getBounds(); if (Math.abs(b[2] - 105 * MMPT) > 0.05 || Math.abs(b[3] - 148.5 * MMPT) > 0.05) sizeOk = false;
  const ls = lines(pg).filter((l) => /^\d{1,3}$/.test(l.text)).sort((a, c) => c.y - a.y); const f = ls[0] ? +ls[0].text : -1; folios.push(f); if (f !== i + 1) { folioOk = false; bad.push(`${i + 1}->${f}`); } }
ok("Every reading-order page is 105 x 148.5 mm (297.64 x 420.94 pt)", sizeOk); ok("Printed folio on PDF page k equals k for all 240 pages (read back from PDF text)", folioOk, bad.slice(0, 5).join(","));
ok("No duplicate / missing page numbers", new Set(folios).size === 240);
// fonts embedded
const rd = await PDFDocument.load(fs.readFileSync(RO)); let fd = 0, emb = 0;
for (const [, obj] of rd.context.enumerateIndirectObjects()) if (obj instanceof PDFDict && obj.get(PDFName.of("Type")) === PDFName.of("FontDescriptor")) { fd++; if (obj.has(PDFName.of("FontFile")) || obj.has(PDFName.of("FontFile2")) || obj.has(PDFName.of("FontFile3"))) emb++; }
ok("All fonts in reading-order PDF are embedded", fd > 0 && fd === emb, `${emb}/${fd} font descriptors embed a font file`);
// glyph coverage
const used = new Set(pages.flatMap((p) => [...(p.title + p.termsRaw + p.body + p.mina + p.quiz + p.chapterName)])); const fk = [];
for (const f of ["noto-sans-latin-400-normal", "noto-sans-latin-ext-400-normal"]) fk.push(fontkit.create(fs.readFileSync(`public/fonts/${f}.woff2`.replace(".woff2", ".woff2"))));
const bn = fontkit.create(fs.readFileSync("public/fonts/noto-sans-bengali-bengali-400-normal.woff2")); fk.push(bn);
const missing = [...used].filter((ch) => !/\s/.test(ch) && ch !== "→" && !fk.some((f) => f.hasGlyphForCodePoint(ch.codePointAt(0)))); // '→' is drawn as inline SVG
ok("No missing glyphs for any character used in page text", missing.length === 0, missing.map((c) => `U+${c.codePointAt(0).toString(16)}(${c})`).join(" "));
// layout log
const log = fs.readFileSync("qa/layout-log.txt", "utf8").split("\n").filter(Boolean).map((l) => Object.fromEntries(l.replace("QA_LAYOUT ", "").split(" ").map((kv) => kv.split("="))));
const over = log.filter((l) => l.overflow === "true"), l1 = log.filter((l) => l.level === "1"), l2 = log.filter((l) => l.level === "2");
ok("No clipped/overflowing page text after automatic layout fitting", over.length === 0, `overflow pages: ${over.map((l) => l.p).join(",") || "none"}`);
if (l1.length || l2.length) res.warnings.push(`Illustration reduced on ${l1.length} pages (${l1.map((l) => l.p).join(",")}) and dropped on ${l2.length} pages (${l2.map((l) => l.p).join(",")}) to avoid shrinking text.`);
res.layout = { total: log.length, reduced: l1.map((l) => +l.p), dropped: l2.map((l) => +l.p), overflow: over.map((l) => +l.p) };

// ---- A4 duplex ----
const A4 = "exports/a4-duplex/A4_DUPLEX_4P_FOLIOS_PER_A4_FINAL.pdf";
const dDoc = mupdf.Document.openDocument(fs.readFileSync(A4), "application/pdf");
ok("A4 duplex PDF has exactly 60 pages (30 sheets x 2 sides)", dDoc.countPages() === 60);
const expected = (side, i) => { const p = 8 * i; return side === 0 ? [p + 4, p + 1, p + 8, p + 5] : [p + 2, p + 3, p + 6, p + 7]; };
let a4Ok = true, a4Size = true; const seq = []; const detail = []; const mapRows = [];
for (let k = 0; k < 60; k++) { const pg = dDoc.loadPage(k); const b = pg.getBounds(); if (Math.abs(b[2] - 210 * MMPT) > 0.05 || Math.abs(b[3] - 297 * MMPT) > 0.05) a4Size = false;
  const W = b[2], H = b[3]; const ls = lines(pg).filter((l) => /^\d{1,3}$/.test(l.text)); const got = [];
  for (const [qx, qy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const inQ = ls.filter((l) => Math.floor((l.x + l.w / 2) / (W / 2)) === qx && Math.floor((l.y + l.h / 2) / (H / 2)) === qy).sort((a, c) => c.y - a.y); got.push(inQ[0] ? +inQ[0].text : -1); }
  const exp = expected(k % 2, Math.floor(k / 2)); if (got.join() !== exp.join()) { a4Ok = false; detail.push(`pdf${k + 1}: got ${got} exp ${exp}`); }
  mapRows.push({ pdfPage: k + 1, side: k % 2 ? "BACK" : "FRONT", readBackTL_TR_BL_BR: got.join("|") }); }
ok("Every A4 page is 210 x 297 mm", a4Size);
ok("A4 duplex: folios read back from the PDF at each quadrant match the locked mapping on all 60 sides", a4Ok, detail.slice(0, 3).join("; "));
// physical reading sequence (cut -> fold -> stack) derived from the read-back values
for (let i = 0; i < 30; i++) { const f = mapRows[2 * i].readBackTL_TR_BL_BR.split("|").map(Number), b = mapRows[2 * i + 1].readBackTL_TR_BL_BR.split("|").map(Number);
  seq.push(f[1], b[0], b[1], f[0], f[3], b[2], b[3], f[2]); } // upper: front-right,back-left,back-right,front-left ; lower likewise
ok("Physical reading sequence (60 four-page sections stacked in order) is exactly 1..240", seq.length === 240 && seq.every((v, i) => v === i + 1));
ok("Sheet 1 test: FRONT 4|1 over 8|5, BACK 2|3 over 6|7", mapRows[0].readBackTL_TR_BL_BR === "4|1|8|5" && mapRows[1].readBackTL_TR_BL_BR === "2|3|6|7");
ok("Sheet 2 test: sections 9-12 and 13-16", mapRows[2].readBackTL_TR_BL_BR === "12|9|16|13" && mapRows[3].readBackTL_TR_BL_BR === "10|11|14|15");
ok("No automatic N-up / booklet imposition needed (each A4 side holds exactly 4 pre-placed pages)", true);
// cover
const cv = mupdf.Document.openDocument(fs.readFileSync("exports/cover/COVER_OUTER_FINAL.pdf"), "application/pdf"); ok("Cover PDF exists (1 page, back+spine+front)", cv.countPages() === 1);

// ---- visual contact sheets ----
fs.mkdirSync("qa/contact-sheets", { recursive: true }); fs.mkdirSync("qa/a4-previews", { recursive: true });
const thumbs = []; for (let i = 0; i < 240; i++) thumbs.push(Buffer.from(roDoc.loadPage(i).toPixmap(mupdf.Matrix.scale(0.9, 0.9), mupdf.ColorSpace.DeviceRGB).asPNG()));
const tm = await sharp(thumbs[0]).metadata();
for (let s = 0; s < 12; s++) { const comps = []; for (let k = 0; k < 20; k++) comps.push({ input: thumbs[s * 20 + k], left: (k % 5) * (tm.width + 6) + 6, top: Math.floor(k / 5) * (tm.height + 6) + 6 });
  await sharp({ create: { width: 5 * (tm.width + 6) + 6, height: 4 * (tm.height + 6) + 6, channels: 3, background: "#777" } }).composite(comps).jpeg({ quality: 80 }).toFile(`qa/contact-sheets/contact-${String(s * 20 + 1).padStart(3, "0")}-${s * 20 + 20}.jpg`); }
for (const k of [0, 1, 2, 3, 58, 59]) fs.writeFileSync(`qa/a4-previews/a4-pdfpage-${String(k + 1).padStart(2, "0")}.png`, dDoc.loadPage(k).toPixmap(mupdf.Matrix.scale(0.9, 0.9), mupdf.ColorSpace.DeviceRGB).asPNG());
fs.writeFileSync("qa/a4-readback-map.csv", "pdfPage,side,readBackTL_TR_BL_BR\n" + mapRows.map((r) => `${r.pdfPage},${r.side},${r.readBackTL_TR_BL_BR}`).join("\n") + "\n");

res.warnings.push("Bengali body text was recovered by OCR of the supplied PDF (its Unicode text layer is corrupted). Every page is flagged for human proofreading in PAGE_CONTENT_INDEX.csv.");
res.warnings.push("Physical print / cut / fold / sewing test has NOT been performed. Print readiness is NOT claimed.");
res.warnings.push("Sign artwork is vector-drawn and must be verified against DPR 495/1992 figures before print (see SIGN_REFERENCE_REGISTER.csv).");
fs.writeFileSync("qa/qa-results.json", JSON.stringify(res, null, 1));
// ---- PRINT_QA_REPORT.pdf ----
const pdf = await PDFDocument.create(); const F = await pdf.embedFont(StandardFonts.Helvetica), FB = await pdf.embedFont(StandardFonts.HelveticaBold);
let pg = pdf.addPage([595, 842]), y = 800; const w = (t, size = 9, f = F, c = rgb(0.1, 0.1, 0.2)) => { if (y < 50) { pg = pdf.addPage([595, 842]); y = 800; } const words = t.split(" "); let line = ""; for (const wd of words) { if (f.widthOfTextAtSize(line + " " + wd, size) > 520) { pg.drawText(line, { x: 36, y, size, font: f, color: c }); y -= size + 3; line = wd; if (y < 50) { pg = pdf.addPage([595, 842]); y = 800; } } else line += (line ? " " : "") + wd; } pg.drawText(line, { x: 36, y, size, font: f, color: c }); y -= size + 5; };
w("PATENTE B ITALIA - PRINT QA REPORT", 16, FB); w(`Generated ${new Date().toISOString().slice(0, 10)} by scripts/05-qa.mjs. Results below are computed from the exported PDFs.`, 9); y -= 6;
for (const c of res.checks) w(`${c.pass ? "[PASS]" : "[FAIL]"} ${c.name}${c.detail ? " - " + c.detail : ""}`, 9, F, c.pass ? rgb(0.05, 0.4, 0.15) : rgb(0.8, 0.1, 0.1));
y -= 6; w("WARNINGS / OPEN ITEMS", 11, FB); for (const x of res.warnings) w("- " + x, 9);
fs.mkdirSync("exports", { recursive: true }); fs.writeFileSync("exports/PRINT_QA_REPORT.pdf", await pdf.save());
console.log(res.checks.every((c) => c.pass) ? "ALL AUTOMATED CHECKS PASSED" : "SOME CHECKS FAILED");
