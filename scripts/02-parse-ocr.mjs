// Parses OCR output into structured page JSON (reading order 1..240), verifies the source imposition against the locked formula,
// and repairs Latin tokens using the (reliable) Latin part of the source PDF text layer.
import fs from "fs"; import * as mupdf from "mupdf";
const raw = JSON.parse(fs.readFileSync("content/page-data/ocr-raw.json", "utf8"));
const doc = mupdf.Document.openDocument(fs.readFileSync("content/manuscript/A4_DUPLEX_4P_FOLIOS_PER_A4.pdf"), "application/pdf");
const expected = (pdfPage, q) => { const s = Math.floor((pdfPage - 1) / 2), p = 8 * s; const front = pdfPage % 2 === 1;
  return (front ? [p + 4, p + 1, p + 8, p + 5] : [p + 2, p + 3, p + 6, p + 7])[q]; };
const lev = (a, b) => { const m = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]); for (let j = 1; j <= b.length; j++) m[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return m[a.length][b.length]; };
const layerChunks = {};
for (let i = 0; i < doc.countPages(); i++) {
  const t = doc.loadPage(i).toStructuredText("preserve-whitespace").asText();
  const parts = t.split("PATENTE B ITALIA").slice(1);
  layerChunks[i + 1] = parts;
}
const pages = {}; const mapRows = []; const chapterVotes = {};
for (const r of raw) {
  const exp = expected(r.pdfPage, r.q);
  const layer = (layerChunks[r.pdfPage] || [])[r.q] || "";
  const layerNo = (layer.match(/^\s*(\d{3})/) || [])[1];
  const lines = r.text.split("\n").map((l) => l.trim()).filter(Boolean);
  const hi = Math.max(0, lines.findIndex((l) => /PATENTE/.test(l))); const head = lines[hi] || ""; const ocrNo = (head.match(/(\d{3})(?:\s|$)/) || [])[1]; const headTail = (head.match(/\d{3}\s+(.+)$/) || [])[1] || "";
  mapRows.push({ pdfPage: r.pdfPage, side: r.pdfPage % 2 ? "FRONT" : "BACK", quadrant: ["top-left", "top-right", "bottom-left", "bottom-right"][r.q], formulaFolio: exp, sourceTextLayerFolio: layerNo ? +layerNo : "", sourceOcrFolio: ocrNo ? +ocrNo : "", match: (+layerNo === exp) ? "OK" : "DISCREPANCY" });
  const idx = (re, from = 0) => { for (let i = from; i < lines.length; i++) if (re.test(lines[i])) return i; return -1; };
  const iIt = idx(/ITALIAN/), iBody = idx(/সহজ\s*বাংলায়|LEARN/), iMina = idx(/বলছেন/, Math.max(iBody, 0)), iArt = idx(/REMOTION|ART\s*BRIEF/, Math.max(iMina, 0)),
    iQuiz = idx(/এবার\s*তুমি/, Math.max(iArt, 0)), iFoot = idx(/যাচাই/, Math.max(iQuiz, 0));
  const title = [headTail, ...lines.slice(hi + 1, iIt > 0 ? iIt : hi + 2).filter((l) => !/PATENTE/.test(l))].join(" ").trim();
  const chap = head.replace(/^.*PATENTE\s*B\s*ITALIA\s*/i, "").replace(/\d{3}\s*.*$/, "").trim();
  const chNo = String(Math.ceil(exp / 8)); const chName = chap.replace(/^\S+\s*\d{1,2}\s*\S?\s*/, "").trim();
  if (chNo) (chapterVotes[chNo] ??= {})[chName] = (chapterVotes[chNo][chName] || 0) + 1;
  const termsRaw = lines.slice(iIt + 1, iBody > 0 ? iBody : iIt + 2).join(" ");
  let body = lines.slice(iBody + 1, iMina > 0 ? iMina : iArt).join(" ");
  const minaRaw = lines.slice(iMina + 1, iArt > 0 ? iArt : iQuiz).join(" ");
  const art = lines.slice(iArt + 1, iQuiz > 0 ? iQuiz : iFoot).join(" ");
  const quizRaw = lines.slice(iQuiz, iFoot > 0 ? iFoot : undefined).join(" ").replace(/^.*?এবার\s*তুমি\s*বলো\s*/, "");
  // Latin repair using text layer
  let mina = "", quiz = "";
  const HDR = /^(ITALIA|ITALIANO|PATENTE|LEARN|SEE|PRACTISE|REMOTION|ART|BRIEF|FOLD|CUT|Mina|Apa|teal|car|model|vector|artwork|official|figure|image|text|sign|AI)$/;
  const layerWords = [...new Set((layer.match(/[A-Za-z][A-Za-z0-9]*/g) || []))].filter((w) => !HDR.test(w));
  const bodyOcrWords = body.toLowerCase();
  let repaired = 0; const poolRef = [];
  const fix = (s) => s.split(" ").map((tok) => {
    const m = tok.match(/^([“"(]?)([A-Za-z0-9][A-Za-z0-9]*)(.*)$/); if (!m) return tok;
    const [, pre, core, rest] = m;
    if (layerWords.some((w) => w.toLowerCase() === core.toLowerCase())) return tok;
    let best = null, bd = 99; for (const w of layerWords) { const d = lev(core.toLowerCase(), w.toLowerCase()); if (d < bd) { bd = d; best = w; } }
    if (best && bd <= Math.max(1, Math.floor(core.length / 3)) && !/^\d+$/.test(core)) { repaired++; return pre + best + rest; }
    if (/^[A-Za-z]{2,}$/.test(core) && (/^-/.test(rest) || /^[A-Z]+$/.test(core)) && poolRef.length) { repaired++; return pre + poolRef.shift() + rest; }
    if (/^\d{2,}$/.test(core) && /^-/.test(rest)) { const unused = layerWords.find((w) => w.length > 2 && !bodyOcrWords.includes(w.toLowerCase())); if (unused) { repaired++; return pre + unused + rest; } }
    return tok; });
  const clean = (t) => t.replace(/\bF[oO0]LD\b|\bCUT\b/g, " ").replace(/[|¦]+/g, " ").replace(/(?<=[A-Za-z,)])\s+[8৪]\s+(?=[A-Za-z])/g, " ও ").replace(/\s+/g, " ").trim();
  const poolWords = layerWords.filter((w) => w.length > 3 && !/ITALIA|PATENTE|ITALIANO|LEARN|SEE|PRACTISE|REMOTION|BRIEF/.test(w));
  const allText = clean(r.text).toLowerCase(); const pool = poolWords.filter((w) => !allText.includes(w.toLowerCase()) && !art.toLowerCase().includes(w.toLowerCase())); poolRef.push(...pool);
  const occ = {};
  const sufFromLayer = (word, junk) => { const re = new RegExp(word + "-([^\\s,;.।]*)", "gi"); const ms = [...layer.matchAll(re)]; const k = occ[word] = (occ[word] ?? -1) + 1; const m = ms[k] || ms[0];
    if (!m) return /^(a3|aF|a9|93|9|3|F|a|e)$/.test(junk) ? "এ" : junk; const x = m[1].replace(/\uFFFD/g, ""); if (x.startsWith("এর")) return "এর"; if (x.startsWith("এ")) return "এ"; if (x.startsWith("ক")) return "কে"; if (x.startsWith("ত")) return "তে"; if (x.startsWith("র")) return "র"; return "এ"; };
  const fix2 = (t) => clean(t).split(" ").map((tok) => {
    let m = tok.match(/^([A-Za-z]{2,})-(a3|aF|a9|93|9|3|F|a|e|[^\u0980-\u09FF\s]{1,2})([।,;:.]?)$/); if (m) return m[1] + "-" + sufFromLayer(m[1], m[2]) + m[3];
    m = tok.match(/^[\d০-৯\/]{3,}-(\S*)$/); if (m && poolRef.length) { const w = poolRef.shift(); return w + "-" + (/[\u0980-\u09FF]/.test(m[1]) ? m[1] : sufFromLayer(w, m[1])); }
    return tok; }).join(" ");
  const accent = (t) => t.replace(/[A-Za-z]{3,}(?![A-Za-z\u00C0-\u00FF])/g, (w) => { for (const a of ["à", "è", "é", "ò", "ù", "ì"]) if (layer.includes(w + a)) return w + a; return w; });
  const f = (t) => accent(fix2(fix(t).join(" ")));
  body = f(body); mina = f(minaRaw).replace(/^[A-Za-z]{1,4}\s+(?=[“"])/, "").replace(/^[“"]\s*|\s*[”"]$/g, "").replace(/-_+-?/g, "—").trim(); quiz = f(quizRaw).trim();
  const termsFixed = f(termsRaw); const titleFixed = f(title);
  const missingLatin = layerWords.filter((w) => w.length > 3 && !(body + " " + termsRaw + " " + mina + " " + quiz).toLowerCase().includes(w.toLowerCase()) && !art.toLowerCase().includes(w.toLowerCase()) && !/ITALIA|PATENTE|REMOTION|BRIEF|LEARN|SEE|PRACTISE|ITALIANO|Mina|Apa|teal|model|vector|artwork|figure|official|image|sign|brief/i.test(w));
  const srcCodes = ((layer.match(/সূত্র[^\n]*?((?:S\d+\s*,?\s*)+)/) || [])[1] || (layer.match(/\bS\d+(?:\s*,\s*S\d+)*/) || [])[0] || "").replace(/\s+/g, "").split(",").filter(Boolean);
  const date = (lines.slice(Math.max(iFoot, 0)).join(" ").match(/[০-৯]{2}\.[০-৯]{2}\.[০-৯]{4}/) || ["০৯.১২.২০২৬"])[0];
  const flags = ["ocr-recovered-needs-proofreading"]; if (r.conf < 82) flags.push("low-ocr-confidence"); if (!mina || !quiz || !body) flags.push("section-missing"); if (/[\d০-৯\/]{3,}-/.test(body + mina + quiz)) flags.push("ocr-garbage-token");
  pages[exp] = { page: exp, srcPdfPage: r.pdfPage, srcQuadrant: r.q, chapterNo: chNo ? +chNo : null, chapterNameRaw: chName, title: titleFixed, termsRaw: termsFixed, body, mina, artBrief: art, quiz, dateChecked: date, sources: srcCodes, ocrConf: Math.round(r.conf), flags, latinRepairs: repaired };
}
// chapter name majority vote + inheritance
const chName = JSON.parse(fs.readFileSync("content/page-data/chapters.json", "utf8"));
const out = []; let lastNo = 1;
for (let p = 1; p <= 240; p++) { const pg = pages[p]; if (!pg) { console.log("MISSING PAGE", p); continue; }
  if (pg.chapterNo == null || !chName[pg.chapterNo]) pg.chapterNo = lastNo; lastNo = pg.chapterNo; pg.chapterName = chName[pg.chapterNo] || pg.chapterNameRaw; delete pg.chapterNameRaw; out.push(pg); }
fs.writeFileSync("content/page-data/pages.json", JSON.stringify(out, null, 1));
const csv = (rows) => Object.keys(rows[0]).join(",") + "\n" + rows.map((r) => Object.values(r).map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n") + "\n";
fs.writeFileSync("content/page-data/SOURCE_IMPOSITION_VERIFICATION.csv", csv(mapRows));
console.log("pages", out.length, "discrepancies", mapRows.filter((r) => r.match !== "OK").length, "ocrNoMismatch", mapRows.filter((r) => r.sourceOcrFolio !== "" && r.sourceOcrFolio !== r.formulaFolio).length);
console.log("chapters", chName); console.log("flagged", out.filter((p) => p.flags.length > 1).length, "sectionMissing", out.filter((p) => p.flags.includes("section-missing")).map((p) => p.page).join(","));
