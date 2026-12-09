import React from "react";
import { AbsoluteFill } from "remotion";
import { C, MM, FONT_STACK } from "../lib/palette";
import { Fonts } from "../lib/Fonts";
import { MinaFigure } from "../characters/MinaApa";
import { TealCar } from "../vehicles/TealCar";
import { TrafficSign } from "../signs/TrafficSign";
import { RoadScene } from "../scenes/Scenes";

/** Outer cover: [back 105mm][spine editable][front 105mm]. Height 148.5mm. Change spineMm after measuring the sewn block. */
export const Cover: React.FC<{ spineMm: number }> = ({ spineMm = 8 }) => {
  const W = 105 * MM, H = 148.5 * MM, S = spineMm * MM;
  return (
    <AbsoluteFill style={{ background: C.cream, fontFamily: FONT_STACK, flexDirection: "row" }}>
      <Fonts />
      <div style={{ width: W, height: H, padding: 7 * MM, background: C.ivory, display: "flex", flexDirection: "column", gap: 10, color: C.navy }}>
        <div style={{ fontSize: 16 * 1.41, fontWeight: 700 }}>La guida illustrata per imparare a guidare in Italia</div>
        <div style={{ fontSize: 10 * 1.41, lineHeight: 1.5 }}>ইতালিতে Patente B-র পথ, রাস্তার নিয়ম, আসল Italian traffic sign, গাড়ির অংশ আর দৈনন্দিন গাড়ি-জীবন — সহজ বাংলায়, ছবির সঙ্গে।</div>
        <div style={{ height: 150, flex: "none" }}><RoadScene variant="street" sign="dare-precedenza" /></div>
        <div style={{ marginTop: "auto", fontSize: 12, lineHeight: 1.4, border: `1.5px solid ${C.coral}`, background: C.coralTint, borderRadius: 6, padding: "4px 8px" }}>
          শিক্ষামূলক গাইড। সরকারি প্রকাশনা নয়; পাস করার নিশ্চয়তা দেয় না। সর্বশেষ নিয়ম official source-এ মিলিয়ে নাও.
        </div>
      </div>
      <div style={{ width: S, height: H, background: C.navy, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ transform: "rotate(90deg)", whiteSpace: "nowrap", fontWeight: 700, fontSize: Math.min(S * 0.55, 22), letterSpacing: 2 }}>PATENTE B <span style={{ color: C.lemon }}>ITALIA</span></div>
      </div>
      <div style={{ width: W, height: H, background: C.cream, position: "relative", overflow: "hidden", borderLeft: `2px solid ${C.navy}` }}>
        <div style={{ background: C.cobalt, color: "#fff", padding: "22px 30px 14px 40px", height: 210 }}>
          <div style={{ fontSize: 40, fontWeight: 700, lineHeight: 1.0, letterSpacing: 1 }}>PATENTE B</div>
          <div style={{ fontSize: 40, fontWeight: 700, lineHeight: 1.05, color: C.lemon, letterSpacing: 1 }}>ITALIA</div>
          <div style={{ fontSize: 15 * 1.41, fontWeight: 600, marginTop: 10, lineHeight: 1.35 }}>ইতালিতে গাড়ি চালানো শেখার সম্পূর্ণ চিত্রভিত্তিক বই</div>
          <div style={{ fontSize: 12, marginTop: 6, opacity: 0.92 }}>La guida illustrata per imparare a guidare in Italia</div>
        </div>
        <div style={{ position: "absolute", left: 30, right: 20, top: 230, bottom: 14, display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flex: 1 }}>
            <MinaFigure pose="point-right" expression="smile" height={238} />
            <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "center", paddingBottom: 6 }}>
              <TrafficSign id="stop" size={66} /><TrafficSign id="dare-precedenza" size={66} />
            </div>
          </div>
          <div style={{ borderTop: `4px solid ${C.stone}`, paddingTop: 4, display: "flex", justifyContent: "center" }}><TealCar view="side" width={190} /></div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
