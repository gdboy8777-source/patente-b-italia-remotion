import React from "react";
import { AbsoluteFill } from "remotion";
import { C, MM, FONT_STACK } from "../lib/palette";
import { Fonts } from "../lib/Fonts";

const STEPS = [
  { t: "1. A4 কাটা — Cut once, horizontally", d: "A4 (210 × 297 mm) duplex print করার পর ঠিক মাঝখানে, 148.5 mm-এ একবার আড়াআড়ি কাটো। দুটি আলাদা A5 landscape section (210 × 148.5 mm) পাবে।" },
  { t: "2. প্রতিটি অর্ধেক আলাদা ভাঁজ — Fold each half separately", d: "প্রতিটি A5 section 105 mm-এ (মাঝখানে) ভাঁজ করো → 105 × 148.5 mm, চার পৃষ্ঠার section। Section গুলো একটার ভেতরে আরেকটা ঢোকাবে না (NO nesting)." },
  { t: "3. 60 section ক্রমানুসারে সাজানো — Stack in order", d: "Sheet 1 upper (1–4), Sheet 1 lower (5–8), Sheet 2 upper (9–12), Sheet 2 lower (13–16) … Sheet 30 lower (237–240)।" },
  { t: "4. ভাঁজ বরাবর সেলাই — Sew through the centre folds", d: "প্রতিটি section-এর ভাঁজে sewing station পাঞ্চ করো (নিচের ছবির অবস্থান), supplied sewing reference অনুযায়ী সেলাই। স্পাইনের পুরুত্ব paper caliper মেপে prototype থেকে নির্ধারণ করো; এখানে কোনো চূড়ান্ত পুরুত্ব ধরা হয়নি।" },
  { t: "5. কভার লাগানো — Cover attachment options", d: "(a) Sewn block + glued spine lining + wrap cover; (b) Case binding with end-papers; (c) Cover sewn together with the first/last section. Prototype test করে বেছে নাও।" },
  { t: "6. ফিজিক্যাল টেস্ট — Physical test procedure", d: "প্রথম 2 sheet print করে কাটো, ভাঁজ করো, সাজাও। দেখো: 1→2→3→4→5→6→7→8 সঠিক ক্রমে পড়া যায় কিনা; orientation, fold margin, text/cut-line clearance। পাস না হলে batch print করো না।" },
];
export const GuidePage: React.FC<{ step: number }> = ({ step = 0 }) => {
  const s = STEPS[step];
  return (
    <AbsoluteFill style={{ background: "#fff", fontFamily: FONT_STACK, color: C.navy, padding: 14 * MM }}>
      <Fonts />
      <div style={{ fontSize: 14, color: C.terracotta, fontWeight: 700 }}>PATENTE B ITALIA · CUT / FOLD / SEWING GUIDE · {step + 1}/{STEPS.length}</div>
      <div style={{ fontSize: 34, fontWeight: 700, margin: "10px 0" }}>{s.t}</div>
      <div style={{ fontSize: 17, lineHeight: 1.6, maxWidth: 640 }}>{s.d}</div>
      <svg viewBox="0 0 210 150" style={{ width: 182 * MM, marginTop: 24 }}>
        {step === 0 && (<g><rect x="30" y="0" width="150" height="148" fill="#fff" stroke={C.navy} strokeWidth="1" /><path d="M30 74 H180" stroke={C.coral} strokeDasharray="4 3" strokeWidth="1.2" /><text x="105" y="70" textAnchor="middle" fontSize="6" fill={C.coral} fontFamily="PB Latin">CUT 148.5 mm</text>
          <path d="M105 0 V148" stroke={C.cobalt} strokeDasharray="2 2" strokeWidth=".8" /><text x="108" y="12" fontSize="5" fill={C.cobalt} fontFamily="PB Latin">FOLD 105 mm</text>
          {[["4", 55, 40], ["1", 130, 40], ["8", 55, 114], ["5", 130, 114]].map(([n, x, y]) => <text key={String(n)} x={x as number} y={y as number} fontSize="22" fill={C.navy} fontFamily="PB Latin" fontWeight="700">{n}</text>)}</g>)}
        {step === 1 && (<g>{[0, 1].map((i) => (<g key={i} transform={`translate(${20 + i * 100} 10)`}><rect width="80" height="56" fill={C.tealTint} stroke={C.navy} /><path d="M40 0 V56" stroke={C.cobalt} strokeDasharray="2 2" /><text x="20" y="34" fontSize="9" textAnchor="middle" fontFamily="PB Latin">{i ? "5·6·7·8" : "1·2·3·4"}</text><path d="M30 80 H50" stroke={C.navy} markerEnd="url(#a)" /><rect x="20" y="88" width="40" height="56" fill={C.yellowTint} stroke={C.navy} /></g>))}</g>)}
        {step === 2 && (<g>{Array.from({ length: 12 }).map((_, i) => <rect key={i} x={20 + i * 14} y={30} width="9" height="70" fill={i % 2 ? C.tealTint : C.cobaltTint} stroke={C.navy} strokeWidth=".6" />)}<text x="20" y="116" fontSize="7" fontFamily="PB Latin" fill={C.navy}>S1↑ 1–4 | S1↓ 5–8 | S2↑ 9–12 | S2↓ 13–16 | … | S30↓ 237–240</text></g>)}
        {step === 3 && (<g><rect x="70" y="10" width="70" height="130" fill={C.ivory} stroke={C.navy} /><path d="M105 10 V140" stroke={C.cobalt} strokeWidth=".8" strokeDasharray="2 2" />{[24, 60, 100, 128].map((y) => <circle key={y} cx="105" cy={y} r="3" fill={C.coral} stroke={C.navy} />)}<text x="115" y="27" fontSize="6" fontFamily="PB Latin" fill={C.navy}>station (position to be confirmed on prototype)</text></g>)}
        {step === 4 && (<g><rect x="20" y="20" width="75" height="110" fill={C.ivory} stroke={C.navy} /><rect x="95" y="20" width="12" height="110" fill={C.navy} /><rect x="107" y="20" width="75" height="110" fill={C.cobaltTint} stroke={C.navy} /><text x="101" y="80" fontSize="5" fill="#fff" fontFamily="PB Latin" transform="rotate(90 101 80)">SPINE (editable)</text></g>)}
        {step === 5 && (<g>{["print sheet 1–2", "cut", "fold", "stack", "read 1→16"].map((t, i) => <g key={t}><rect x={10 + i * 38} y="50" width="34" height="30" rx="4" fill={C.oliveTint} stroke={C.navy} /><text x={27 + i * 38} y="68" fontSize="5" textAnchor="middle" fontFamily="PB Latin">{t}</text></g>)}</g>)}
        <defs><marker id="a" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z" fill={C.navy} /></marker></defs>
      </svg>
    </AbsoluteFill>
  );
};
