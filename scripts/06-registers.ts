// Generates the CSV registers. Run: npx tsx scripts/06-registers.ts
import fs from "fs";
import { PAGES, pickScene, matchSigns, parseTerms } from "../src/registry/pageRegistry";
import { SIGN_NAMES, SignId } from "../src/signs/TrafficSign";
const q = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
const csv = (rows: Record<string, unknown>[]) => Object.keys(rows[0]).join(",") + "\n" + rows.map((r) => Object.values(r).map(q).join(",")).join("\n") + "\n";
const layout = fs.readFileSync("qa/layout-log.txt", "utf8").split("\n").filter(Boolean);
const lvl = (p: number) => Number((layout.find((l) => l.includes(`p=${p} `)) || "").match(/level=(\d)/)?.[1] ?? 0);

const idx = PAGES.map((p) => { const s = pickScene(p); const sheet = Math.floor((p.page - 1) / 8); const half = ((p.page - 1) % 8) < 4 ? "upper" : "lower";
  const flags = [...p.flags]; if (s.signUnresolved) flags.push("sign-artwork-unresolved"); if (lvl(p.page) >= 2) flags.push("illustration-dropped-for-space"); if (lvl(p.page) >= 3) flags.push("EDITORIAL-REVIEW:dense-page-text-reduced-to-" + (lvl(p.page) >= 4 ? "8.5pt" : "9pt"));
  return { page: p.page, sheet: sheet + 1, section: 2 * sheet + (half === "upper" ? 1 : 2), chapter: p.chapterNo, chapterName: p.chapterName, title: p.title, template: s.template, scene: JSON.stringify(s.scene).slice(0, 80), italianTerms: parseTerms(p.termsRaw).map((t) => t.it).join(" / ") || p.termsRaw, sourceCodes: p.sources.join(" "), sourceDate: p.dateChecked, ocrConfidence: p.ocrConf, needsHumanReview: "YES", flags: flags.join(" ") }; });
fs.writeFileSync("content/page-data/PAGE_CONTENT_INDEX.csv", csv(idx));

// sign register
const FIG: Partial<Record<SignId, string>> = { "dare-precedenza": "Fig. II 36 (verify)", "stop": "Fig. II 37 (verify)", "diritto-precedenza": "Fig. II 34 (verify)", "divieto-transito": "Fig. II 46 (verify)", "divieto-accesso": "Fig. II 47 (verify)", "limite-velocita": "Fig. II 50 (verify)", "divieto-sosta": "Fig. II 74 (verify)", "divieto-fermata": "Fig. II 75 (verify)" };
const sg = (Object.keys(SIGN_NAMES) as SignId[]).map((id) => { const pages = PAGES.filter((p) => { const s = pickScene(p).scene; return (s.kind === "sign" && s.ids.includes(id)) || (s.kind === "road" && s.sign === id); }).map((p) => p.page);
  return { id, italianName: SIGN_NAMES[id].it, bengaliMeaning: SIGN_NAMES[id].bn, category: id.startsWith("pericolo") ? "Segnali di pericolo" : id.startsWith("divieto") || id === "limite-velocita" ? "Segnali di divieto" : id.startsWith("obbligo") ? "Segnali di obbligo" : id === "stop" || id.includes("precedenza") ? "Segnali di precedenza" : id === "semaforo" ? "Semafori" : "Segnali di indicazione", officialFigure: FIG[id] ?? "UNRESOLVED - figure number not verified", status: "VECTOR DRAWN IN-HOUSE; NOT YET VERIFIED against DPR 495/1992 official figure geometry. Human verification required before print.", pagesUsed: pages.join(" ") }; });
const unresolved = PAGES.filter((p) => pickScene(p).signUnresolved).map((p) => ({ id: `page-${p.page}`, italianName: p.title, bengaliMeaning: "", category: "sign/marking topic with NO verified drawable artwork yet", officialFigure: "UNRESOLVED", status: "Placeholder road scene shown instead of an invented sign. Needs official figure vector.", pagesUsed: String(p.page) }));
fs.writeFileSync("content/legal-sources/SIGN_REFERENCE_REGISTER.csv", csv([...sg, ...unresolved]));

// official source ledger
const codes = [...new Set(PAGES.flatMap((p) => p.sources))].sort((a, b) => +a.slice(1) - +b.slice(1));
const ledger = codes.map((c) => ({ sourceCode: c, claim: "Changeable legal claims on the pages listed (source ledger was NOT supplied; code-to-source mapping unresolved)", officialSourceTitle: "UNRESOLVED - map " + c + " to the original source ledger", url: "", article: "", dateChecked: "source-supplied: 09.12.2026 (printed on pages) - NOT re-verified in this production run", pages: PAGES.filter((p) => p.sources.includes(c)).map((p) => p.page).join(" ") }));
const known = [["Codice della Strada (D.Lgs. 285/1992)", "https://www.normattiva.it/"], ["DPR 495/1992 Regolamento di esecuzione (segnali, figure II)", "https://www.normattiva.it/"], ["Ministero delle Infrastrutture e dei Trasporti (MIT)", "https://www.mit.gov.it/"], ["Il Portale dell'Automobilista", "https://www.ilportaledellautomobilista.it/"], ["ACI (secondary explanatory source)", "https://www.aci.it/"]];
for (const [t, u] of known) ledger.push({ sourceCode: "REF", claim: "Reference list of official sources to be used for human verification", officialSourceTitle: t, url: u, article: "", dateChecked: "NOT CHECKED in this run", pages: "" });
fs.writeFileSync("content/legal-sources/OFFICIAL_SOURCE_LEDGER.csv", csv(ledger));
fs.writeFileSync("content/legal-sources/COST_WORKSHEET.csv", csv([
  { item: "A4 sheets (30 per copy)", unit: "sheet", qtyPerCopy: 30, unitCost: "", note: "fill in paper price; paper caliper must be measured" },
  { item: "Duplex colour print (60 sides)", unit: "side", qtyPerCopy: 60, unitCost: "", note: "cream page background is light; avoid full-bleed flood colour" },
  { item: "Thread / sewing (60 sections)", unit: "section", qtyPerCopy: 60, unitCost: "", note: "" }, { item: "Cover stock + print", unit: "copy", qtyPerCopy: 1, unitCost: "", note: "spine width unmeasured" },
  { item: "Binding labour / glue / lining", unit: "copy", qtyPerCopy: 1, unitCost: "", note: "" }, { item: "Total per copy", unit: "", qtyPerCopy: "", unitCost: "=SUM", note: "costs intentionally blank - not invented" }]));
fs.copyFileSync("exports/a4-duplex/IMPOSITION_MAP.csv", "content/page-data/IMPOSITION_MAP.csv");
console.log("registers:", idx.length, "pages;", sg.length, "signs;", unresolved.length, "unresolved sign pages;", ledger.length, "ledger rows");
