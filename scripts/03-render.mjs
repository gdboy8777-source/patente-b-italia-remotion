// Renders vector PDFs through Remotion renderStill(imageFormat:'pdf'). Usage: node scripts/03-render.mjs pages [from] [to] | cover [spineMm] | guide
import { bundle } from "@remotion/bundler"; import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import fs from "fs"; import path from "path";
const [mode = "pages", a, b] = process.argv.slice(2);
const entry = path.resolve("src/index.ts");
const serveUrl = await bundle({ entryPoint: entry, publicDir: path.resolve("public") });
const browser = await openBrowser("chrome", { chromiumOptions: {} });
const log = []; const overflow = [];
const run = async (id, props, out) => {
  const composition = await selectComposition({ serveUrl, id, inputProps: props, puppeteerInstance: browser });
  await renderStill({ composition, serveUrl, output: out, inputProps: props, imageFormat: "pdf", puppeteerInstance: browser, overwrite: true,
    onBrowserLog: (l) => { if (l.text.startsWith("QA_LAYOUT")) log.push(l.text); } });
};
if (mode === "pages") {
  fs.mkdirSync("exports/reading-order/pages", { recursive: true });
  const from = +(a ?? 1), to = +(b ?? 240);
  for (let p = from; p <= to; p++) { await run("BookPage", { pageNo: p }, `exports/reading-order/pages/page-${String(p).padStart(3, "0")}.pdf`); if (p % 20 === 0) console.log("rendered", p); }
  const old = fs.existsSync("qa/layout-log.txt") ? fs.readFileSync("qa/layout-log.txt", "utf8").split("\n").filter(Boolean) : [];
  const keyOf = (l) => +l.match(/p=(\d+)/)[1]; const m = new Map(old.map((l) => [keyOf(l), l])); for (const l of log) m.set(keyOf(l), l);
  fs.writeFileSync("qa/layout-log.txt", [...m.entries()].sort((a, b) => a[0] - b[0]).map((e) => e[1]).join("\n") + "\n");
}
if (mode === "cover") { const s = +(a ?? 8); await run("Cover", { spineMm: s }, "exports/cover/cover-raw.pdf"); }
if (mode === "guide") { fs.mkdirSync("exports/guide", { recursive: true }); for (let i = 0; i < 6; i++) await run("GuidePage", { step: i }, `exports/guide/guide-${i}.pdf`); }
await browser.close({ silent: true });
console.log("done", mode);
