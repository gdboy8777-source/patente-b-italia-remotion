// Builds (1) reading-order book PDF, (2) A4 duplex PDF with the LOCKED imposition, (3) final cover PDF, (4) guide PDF + IMPOSITION_MAP.csv
import { PDFDocument, StandardFonts, rgb } from "pdf-lib"; import fs from "fs";
const MMPT = 72 / 25.4; const PW = 105 * MMPT, PH = 148.5 * MMPT, AW = 210 * MMPT, AH = 297 * MMPT;
const SPINE = +(process.env.SPINE_MM || 8);
const pad = (n) => String(n).padStart(3, "0");
const pageBytes = (n) => fs.readFileSync(`exports/reading-order/pages/page-${pad(n)}.pdf`);
const csv = (rows) => Object.keys(rows[0]).join(",") + "\n" + rows.map((r) => Object.values(r).join(",")).join("\n") + "\n";

// ---- locked mapping ----
export const sheetMap = (i) => { const p = 8 * i; return { front: { tl: p + 4, tr: p + 1, bl: p + 8, br: p + 5 }, back: { tl: p + 2, tr: p + 3, bl: p + 6, br: p + 7 } }; };

// (1) reading order
const book = await PDFDocument.create(); book.setTitle("PATENTE B ITALIA — reading order (240 pp, 105 × 148.5 mm)"); book.setAuthor("Patente B Italia production"); book.setSubject("Educational guide; not an official publication");
const embedded = {};
for (let n = 1; n <= 240; n++) embedded[n] = (await book.embedPdf(pageBytes(n)))[0];
for (let n = 1; n <= 240; n++) { const pg = book.addPage([PW, PH]); pg.drawPage(embedded[n], { x: 0, y: 0, width: PW, height: PH }); }
fs.writeFileSync("exports/reading-order/BOOK_READING_ORDER_240P_FINAL.pdf", await book.save());

// (2) A4 duplex
const a4 = await PDFDocument.create(); a4.setTitle("PATENTE B ITALIA — A4 duplex imposition (60 sides / 30 sheets)");
const emb2 = {}; for (let n = 1; n <= 240; n++) emb2[n] = (await a4.embedPdf(pageBytes(n)))[0];
const font = await a4.embedFont(StandardFonts.HelveticaBold); const fontR = await a4.embedFont(StandardFonts.Helvetica);
const rows = []; const gray = rgb(0.35, 0.35, 0.35), red = rgb(0.8, 0.1, 0.1), blue = rgb(0.1, 0.3, 0.8);
const dash = (pg, x1, y1, x2, y2, c) => pg.drawLine({ start: { x: x1, y: y1 }, end: { x: x2, y: y2 }, thickness: 0.35, color: c, dashArray: [3, 2] });
for (let i = 0; i < 30; i++) {
  const m = sheetMap(i);
  for (const side of ["front", "back"]) {
    const pg = a4.addPage([AW, AH]); const q = m[side];
    const put = (n, x, y) => pg.drawPage(emb2[n], { x, y, width: PW, height: PH });
    put(q.tl, 0, AH - PH); put(q.tr, PW, AH - PH); put(q.bl, 0, 0); put(q.br, PW, 0);
    // guides sit inside the empty 5 mm page margins: horizontal CUT at 148.5 mm, vertical FOLD at 105 mm
    dash(pg, 0, AH / 2, AW, AH / 2, red); dash(pg, AW / 2, 0, AW / 2, AH, blue);
    const T = `${side.toUpperCase()}  -  SHEET ${String(i + 1).padStart(2, "0")}/30`;
    pg.drawText(T, { x: 8, y: AH - 9, size: 5.5, font, color: gray });
    pg.drawText(`upper section ${2 * i + 1}: ${side === "front" ? `${q.tl}|${q.tr}` : `${q.tl}|${q.tr}`}`, { x: AW - 118, y: AH - 9, size: 5, font: fontR, color: gray });
    pg.drawText("CUT 148.5 mm", { x: 8, y: AH / 2 + 2, size: 5, font, color: red }); pg.drawText("FOLD 105 mm", { x: AW / 2 + 3, y: AH - 16, size: 5, font, color: blue });
    pg.drawText(`lower section ${2 * i + 2}: ${q.bl}|${q.br}`, { x: 8, y: 4, size: 5, font: fontR, color: gray }); pg.drawText("^ TOP (this edge feeds first)", { x: AW - 112, y: 4, size: 5, font: fontR, color: gray });
    for (const [cx, cy] of [[AW / 2, 2.5], [AW / 2, AH - 2.5], [2.5, AH / 2 + 30], [AW - 2.5, AH / 2 + 30]]) { pg.drawLine({ start: { x: cx - 3, y: cy }, end: { x: cx + 3, y: cy }, thickness: 0.4, color: gray }); pg.drawLine({ start: { x: cx, y: cy - 3 }, end: { x: cx, y: cy + 3 }, thickness: 0.4, color: gray }); }
  }
  rows.push({ Sheet: i + 1, "PDF Front": 2 * i + 1, "PDF Back": 2 * i + 2, "Upper Folio": `${8 * i + 1}-${8 * i + 2}-${8 * i + 3}-${8 * i + 4}`, "Lower Folio": `${8 * i + 5}-${8 * i + 6}-${8 * i + 7}-${8 * i + 8}`,
    "Front TL|TR|BL|BR": `${m.front.tl}|${m.front.tr}|${m.front.bl}|${m.front.br}`, "Back TL|TR|BL|BR": `${m.back.tl}|${m.back.tr}|${m.back.bl}|${m.back.br}`, "Section upper #": 2 * i + 1, "Section lower #": 2 * i + 2 });
}
fs.mkdirSync("exports/a4-duplex", { recursive: true });
fs.writeFileSync("exports/a4-duplex/A4_DUPLEX_4P_FOLIOS_PER_A4_FINAL.pdf", await a4.save());
fs.writeFileSync("exports/a4-duplex/IMPOSITION_MAP.csv", csv(rows));

// (3) cover
const cv = await PDFDocument.create(); const ce = (await cv.embedPdf(fs.readFileSync("exports/cover/cover-raw.pdf")))[0]; const CW = (210 + SPINE) * MMPT;
const cp = cv.addPage([CW, PH]); cp.drawPage(ce, { x: 0, y: 0, width: CW, height: PH }); cv.setTitle(`PATENTE B ITALIA — outer cover (spine ${SPINE} mm, EDITABLE placeholder)`);
fs.writeFileSync("exports/cover/COVER_OUTER_FINAL.pdf", await cv.save());
// (4) guide
const gd = await PDFDocument.create(); for (let i = 0; i < 6; i++) { const e = (await gd.embedPdf(fs.readFileSync(`exports/guide/guide-${i}.pdf`)))[0]; const pg = gd.addPage([AW, AH]); pg.drawPage(e, { x: 0, y: 0, width: AW, height: AH }); }
fs.writeFileSync("exports/guide/CUT_FOLD_SEWING_GUIDE.pdf", await gd.save());
console.log("imposition done");
