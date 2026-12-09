import React, { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, delayRender, continueRender } from "remotion";
import { C, PT, PAGE_W, PAGE_H, FONT_STACK, MM } from "../lib/palette";
import { Fonts } from "../lib/Fonts";
import { PAGES, parseTerms, pickScene, PageData } from "../registry/pageRegistry";
import { MinaBust, Expression } from "../characters/MinaApa";
import { RoadScene, CarDiagramScene, DashboardScene, PedalsScene, DocsScene, CalendarScene, SignScene, DialogueScene } from "../scenes/Scenes";

const Arrow = () => (<svg width="14" height="10" viewBox="0 0 14 10" style={{ margin: "0 3px", verticalAlign: "middle" }}><path d="M0 5 H11 M7 1 L12 5 L7 9" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>);
export const Rich: React.FC<{ text: string }> = ({ text }) => (<>{text.split("→").map((s, i, a) => (<React.Fragment key={i}>{s}{i < a.length - 1 && <Arrow />}</React.Fragment>))}</>);

const SceneView: React.FC<{ p: PageData }> = ({ p }) => {
  const { scene } = pickScene(p);
  switch (scene.kind) {
    case "sign": return <SignScene ids={scene.ids} speed={scene.speed} />;
    case "dashboard": return <DashboardScene />;
    case "pedals": return <PedalsScene />;
    case "car": return <CarDiagramScene context={scene.context} labels={scene.labels} />;
    case "docs": return <DocsScene />;
    case "calendar": return <CalendarScene mark={scene.mark} />;
    case "dialogue": return <DialogueScene it={scene.it} bn={scene.bn} />;
    default: return <RoadScene variant={scene.variant} sign={scene.sign} />;
  }
};
const pickExpression = (p: PageData): Expression => /\?|কি না|সাবধান|ভুল|নিষেধ|না/.test(p.mina) ? (/\?/.test(p.mina) ? "question" : "warning") : p.page % 5 === 0 ? "happy" : "smile";

const DISCLAIMER = "এই বইটি শিক্ষামূলক গাইড। এটি সরকারি প্রকাশনা নয়, পাস করার নিশ্চয়তা দেয় না এবং লাইসেন্সপ্রাপ্ত instructor বা আইনি পরামর্শের বিকল্প নয়। সর্বশেষ নিয়ম সবসময় official source-এ মিলিয়ে নাও।";

export const BookPage: React.FC<{ pageNo: number }> = ({ pageNo }) => {
  const p = PAGES.find((x) => x.page === pageNo)!;
  const terms = parseTerms(p.termsRaw); const odd = p.page % 2 === 1;
  const root = useRef<HTMLDivElement>(null); const sceneBox = useRef<HTMLDivElement>(null);
  const [handle] = useState(() => delayRender("fonts"));
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => { const fams = ['"PB Latin"', '"PB Bengali"']; const loads = fams.flatMap((f) => [400, 600, 700].map((w) => document.fonts.load(`${w} 14px ${f}`, "Aa অআ àèé")));
    Promise.all(loads).then(() => document.fonts.ready).then(() => { setReady(true); continueRender(handle); }); }, [handle]);
  const [level, setLevel] = useState(0); // 0 normal, 1 smaller illustration, 2 illustration dropped (flagged in QA log)
  useLayoutEffect(() => { const el = root.current, sc = sceneBox.current; if (!el || !ready) return;
    const over = el.scrollHeight > el.clientHeight + 1; if (over && level < 4) { setLevel(level + 1); return; }
    console.log(`QA_LAYOUT p=${p.page} overflow=${over} level=${level} sceneH=${Math.round(sc ? sc.getBoundingClientRect().height : 0)}`); });
  const inner = 11 * MM, outer = 6.5 * MM; const ml = odd ? inner : outer, mr = odd ? outer : inner;
  const cap = 12; // 8.5pt
  return (
    <AbsoluteFill style={{ background: C.cream, fontFamily: FONT_STACK, color: C.ink }}>
      <Fonts />
      <div ref={root} style={{ position: "absolute", left: ml, right: mr, top: 5 * MM, bottom: 5 * MM, display: "flex", flexDirection: "column", gap: level >= 4 ? 3 : 6, overflow: "hidden" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontSize: cap, borderBottom: `1.5px solid ${C.teal}`, paddingBottom: 3 }}>
          <b style={{ color: C.navy, letterSpacing: 0.4 }}>PATENTE B <span style={{ color: C.terracotta }}>ITALIA</span></b>
          <span style={{ color: C.tealDark, fontWeight: 600 }}>অধ্যায় {String(p.chapterNo).padStart(2, "0")} · {p.chapterName.length > 30 ? p.chapterName.slice(0, 30).replace(/\s\S*$/, "") + "…" : p.chapterName}</span>
        </div>
        <div style={{ fontSize: 16 * PT, lineHeight: 1.22, fontWeight: 700, color: C.navy, flex: "none" }}>{p.title}</div>
        <div style={{ background: C.cobaltTint, borderLeft: `4px solid ${C.cobalt}`, borderRadius: 6, padding: "5px 8px", flex: "none", display: "flex", flexWrap: "wrap", gap: "2px 14px" }}>
          {terms.length ? terms.slice(0, 4).map((t, i) => (<div key={i} style={{ lineHeight: 1.25 }}><span style={{ fontSize: 11 * PT, fontWeight: 700, color: C.cobalt }}>{t.it}</span><span style={{ fontSize: 9 * PT, color: C.navy }}> — {t.bn}</span></div>))
            : <div style={{ fontSize: 10.5 * PT, fontWeight: 700, color: C.cobalt, lineHeight: 1.3 }}>{p.termsRaw}</div>}
        </div>
        {level < 2 && <div ref={sceneBox} style={{ flex: "1 1 0", minHeight: level === 0 ? 84 : 60, maxHeight: 190 }}><SceneView p={p} /></div>}
        <div style={{ fontSize: (level >= 4 ? 8.5 : level >= 3 ? 9 : 9.5) * PT, lineHeight: level >= 4 ? 1.33 : level >= 3 ? 1.4 : 1.5, flex: "none", textAlign: "left" }}><Rich text={p.body} /></div>
        {p.mina && (<div style={{ display: "flex", gap: 6, alignItems: "center", flex: "none" }}>
          <div style={{ width: 44, height: 44, borderRadius: 22, border: `2px solid ${C.navy}`, background: C.yellowTint, overflow: "hidden", flex: "none" }}><MinaBust size={44} expression={pickExpression(p)} /></div>
          <div style={{ position: "relative", background: C.yellowTint, border: `2px solid ${C.navy}`, borderRadius: 10, padding: "4px 8px", fontSize: 9.5 * PT, lineHeight: 1.35, fontWeight: 600, color: C.navy }}>
            <span style={{ position: "absolute", left: -8, top: 14, width: 0, height: 0, borderTop: "6px solid transparent", borderBottom: "6px solid transparent", borderRight: `8px solid ${C.navy}` }} />“<Rich text={p.mina} />”</div></div>)}
        {p.quiz && (<div style={{ flex: "none", background: C.oliveTint, border: `1.5px solid ${C.olive}`, borderRadius: 7, padding: "4px 8px", fontSize: 9 * PT, lineHeight: 1.4 }}><b style={{ color: C.olive }}>এবার তুমি বলো — </b><Rich text={p.quiz} /></div>)}
        {(p.page === 2 || p.page === 240) && <div style={{ flex: "none", background: C.coralTint, border: `1.5px solid ${C.coral}`, borderRadius: 7, padding: "3px 8px", fontSize: cap, lineHeight: 1.35 }}>{DISCLAIMER}</div>}
        <div style={{ flex: "none", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: cap, color: "#4b5563", marginTop: "auto" }}>
          <span>তথ্য যাচাই: {p.dateChecked} · সূত্র: {p.sources.join(", ")}</span>
          <b style={{ color: C.terracotta, fontSize: 11 * PT }}>{p.page}</b>
        </div>
      </div>
    </AbsoluteFill>
  );
};
export const PAGE_SIZE = { w: PAGE_W, h: PAGE_H };
