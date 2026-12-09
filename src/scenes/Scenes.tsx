import React from "react";
import { C } from "../lib/palette";
import { TealCar } from "../vehicles/TealCar";
import { MinaFigure, MinaBust, Pose, Expression } from "../characters/MinaApa";
import { TrafficSign, SignId, SIGN_NAMES } from "../signs/TrafficSign";

const OUT = C.navy;
export const SCENE_W = 360, SCENE_H = 150;

export const Panel: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = "#fff" }) => (
  <div style={{ width: "100%", height: "100%", border: `2.2px solid ${OUT}`, borderRadius: 8, background: bg, overflow: "hidden", position: "relative" }}>
    <svg viewBox={`0 0 ${SCENE_W} ${SCENE_H}`} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ display: "block" }}>{children}</svg>
  </div>
);

// ---------- Italian environment pieces ----------
const Building: React.FC<{ x: number; w: number; h: number; wall: string; roof?: boolean; shutters?: string }> = ({ x, w, h, wall, roof = true, shutters = C.olive }) => {
  const y = 112 - h; const cols = Math.max(1, Math.floor(w / 26)); const rows = Math.max(1, Math.floor((h - 14) / 30));
  return (<g>
    <rect x={x} y={y} width={w} height={h} fill={wall} stroke={OUT} strokeWidth="2" />
    {roof && <path d={`M${x - 3} ${y} L${x + w / 2} ${y - 14} L${x + w + 3} ${y} Z`} fill={C.terracotta} stroke={OUT} strokeWidth="2" strokeLinejoin="round" />}
    {Array.from({ length: rows }).flatMap((_, r) => Array.from({ length: cols }).map((__, c) => {
      const wx = x + (w / cols) * (c + 0.5) - 6; const wy = y + 10 + r * 30;
      return (<g key={`${r}-${c}`}><rect x={wx - 4} y={wy} width="4" height="18" fill={shutters} stroke={OUT} strokeWidth="1" /><rect x={wx + 12} y={wy} width="4" height="18" fill={shutters} stroke={OUT} strokeWidth="1" />
        <path d={`M${wx} ${wy + 18} V${wy + 6} Q${wx + 6} ${wy - 2} ${wx + 12} ${wy + 6} V${wy + 18} Z`} fill="#CFE6EE" stroke={OUT} strokeWidth="1.4" /></g>);
    }))}
  </g>);
};
const Skyline: React.FC = () => (<g>
  <rect width={SCENE_W} height={SCENE_H} fill="#CFE9F1" />
  <circle cx="320" cy="26" r="13" fill={C.lemon} stroke={OUT} strokeWidth="1.6" />
  <Building x={4} w={70} h={70} wall="#E9B88A" /><Building x={78} w={52} h={86} wall="#F0DDB2" shutters={C.cobalt} /><Building x={134} w={64} h={62} wall="#D98B66" />
  <Building x={202} w={56} h={80} wall="#F0DDB2" /><Building x={262} w={94} h={66} wall="#E9B88A" shutters={C.cobalt} />
</g>);
const RoadBase: React.FC<{ y?: number }> = ({ y = 112 }) => (<g>
  <rect x="0" y={y - 6} width={SCENE_W} height="10" fill={C.stone} stroke={OUT} strokeWidth="1.6" />
  <rect x="0" y={y + 4} width={SCENE_W} height={SCENE_H - y - 4} fill={C.asphalt} />
  <path d={`M0 ${y + 36} H${SCENE_W}`} stroke="#fff" strokeWidth="3" strokeDasharray="22 14" />
</g>);
const Car: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 110 }) => (<foreignObject x={x} y={y} width={w} height={w * 0.47}><div><TealCar view="side" width={w} /></div></foreignObject>);
const Fig: React.FC<{ x: number; y: number; pose?: Pose; ex?: Expression; h?: number; flip?: boolean }> = ({ x, y, pose = "stand", ex = "smile", h = 84, flip }) => (
  <foreignObject x={x} y={y} width={h * 0.8} height={h}><div><MinaFigure pose={pose} expression={ex} height={h} flip={flip} /></div></foreignObject>);
const Sign: React.FC<{ id: SignId; x: number; y: number; s?: number; speed?: number }> = ({ id, x, y, s = 40, speed }) => (<g>
  <rect x={x + s / 2 - 1.5} y={y + s} width="3" height={112 - y - s + 4} fill="#6b7280" stroke={OUT} strokeWidth="1" />
  <foreignObject x={x} y={y} width={s} height={s}><div><TrafficSign id={id} size={s} speed={speed} /></div></foreignObject></g>);
const Hills: React.FC = () => (<g><rect width={SCENE_W} height={SCENE_H} fill="#CFE9F1" /><path d="M0 100 Q60 40 130 86 Q200 30 270 80 Q320 50 360 76 V112 H0Z" fill={C.sage} stroke={OUT} strokeWidth="2" /><path d="M0 112 Q70 74 150 104 Q230 70 360 108 V120 H0Z" fill={C.olive} stroke={OUT} strokeWidth="2" opacity=".9" />
  {[40, 64, 300, 330].map((x) => <g key={x}><rect x={x - 1.5} y="92" width="3" height="14" fill="#6b4a2f" /><ellipse cx={x} cy="86" rx="7" ry="14" fill="#4E6B2A" stroke={OUT} strokeWidth="1.4" /></g>)}</g>);

// ---------- Scenes ----------
export type RoadVariant = "street" | "crossing" | "fuel" | "parking" | "roundabout" | "motorway" | "ztl" | "mountain" | "light";
export const RoadScene: React.FC<{ variant: RoadVariant; sign?: SignId }> = ({ variant, sign }) => {
  if (variant === "roundabout") return (<Panel bg={C.sage}><rect width={SCENE_W} height={SCENE_H} fill={C.sage} />
    <circle cx="180" cy="75" r="68" fill={C.asphalt} stroke={OUT} strokeWidth="2" /><circle cx="180" cy="75" r="30" fill={C.olive} stroke={OUT} strokeWidth="2" /><circle cx="180" cy="75" r="22" fill="#8FB26A" />
    <rect x="0" y="62" width="112" height="26" fill={C.asphalt} /><rect x="248" y="62" width="112" height="26" fill={C.asphalt} />
    <circle cx="180" cy="75" r="49" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="8 8" />
    <path d="M180 28 A47 47 0 0 0 133 75" fill="none" stroke={C.lemon} strokeWidth="3" markerEnd="none" /><path d="M126 70 L134 80 L141 68 Z" fill={C.lemon} />
    <g transform="translate(222 100) rotate(40)"><foreignObject x="-14" y="-28" width="28" height="56"><div><TealCar view="top" width={56} /></div></foreignObject></g>
    <Sign id="dare-precedenza" x={80} y={10} s={34} /></Panel>);
  if (variant === "parking") return (<Panel bg={C.stone}><rect width={SCENE_W} height={SCENE_H} fill={C.asphalt} />
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${40 + i * 62} 6 V66`} stroke="#fff" strokeWidth="3" />)}<path d="M40 6 H350" stroke="#fff" strokeWidth="3" />
    {[0, 2, 3].map((i) => <foreignObject key={i} x={50 + i * 62} y={12} width="40" height="52"><div><TealCar view="top" width={80} /></div></foreignObject>)}
    <path d="M10 100 H350" stroke="#fff" strokeWidth="2" strokeDasharray="14 10" /><Sign id="ind-parcheggio" x={8} y={8} s={26} />
    <Fig x={290} y={72} pose="point-left" h={76} /></Panel>);
  if (variant === "fuel") return (<Panel><rect width={SCENE_W} height={SCENE_H} fill="#CFE9F1" />
    <rect x="20" y="22" width="250" height="14" rx="3" fill="#fff" stroke={OUT} strokeWidth="2" /><rect x="20" y="22" width="250" height="5" fill={C.coral} />
    {[60, 220].map((x) => <rect key={x} x={x} y="36" width="5" height="76" fill={C.stone} stroke={OUT} strokeWidth="1.6" />)}
    <rect x="132" y="60" width="26" height="52" rx="4" fill={C.cobalt} stroke={OUT} strokeWidth="2" /><rect x="137" y="66" width="16" height="14" rx="2" fill="#fff" stroke={OUT} strokeWidth="1.4" />
    <path d="M158 74 q18 0 14 22" fill="none" stroke={OUT} strokeWidth="3" /><rect x="170" y="94" width="8" height="12" rx="2" fill={C.lemon} stroke={OUT} strokeWidth="1.4" />
    <rect x="0" y="108" width={SCENE_W} height="42" fill={C.asphalt} /><rect x="0" y="108" width={SCENE_W} height="6" fill={C.stone} stroke={OUT} strokeWidth="1.4" />
    <Car x={170} y={74} w={116} /><Fig x={96} y={44} pose="point-right" h={82} /></Panel>);
  if (variant === "motorway") return (<Panel><Hills /><rect x="0" y="100" width={SCENE_W} height="50" fill={C.asphalt} /><path d="M0 100 H360" stroke="#fff" strokeWidth="3" /><path d="M0 142 H360" stroke={C.lemon} strokeWidth="2" />
    <path d="M0 124 H360" stroke="#fff" strokeWidth="3" strokeDasharray="26 18" /><Car x={40} y={104} w={104} />
    <g transform="translate(210 74)"><rect width="84" height="38" rx="3" fill="#fff" stroke={OUT} strokeWidth="2" /><rect x="84" y="12" width="28" height="26" rx="3" fill={C.cobalt} stroke={OUT} strokeWidth="2" /><circle cx="22" cy="40" r="8" fill={C.ink} /><circle cx="94" cy="40" r="8" fill={C.ink} /></g></Panel>);
  if (variant === "mountain") return (<Panel><Hills /><path d="M0 112 Q120 104 200 80 T360 56 V150 H0Z" fill={C.asphalt} stroke={OUT} strokeWidth="2" /><path d="M0 130 Q120 120 210 94 T360 70" fill="none" stroke="#fff" strokeWidth="2.4" strokeDasharray="14 10" />
    <Sign id={sign ?? "pericolo-curva-destra"} x={286} y={6} s={44} /><Car x={30} y={92} w={96} /></Panel>);
  if (variant === "light") return (<Panel><Skyline /><RoadBase /><foreignObject x="230" y="26" width="30" height="86"><div><TrafficSign id="semaforo" size={86} /></div></foreignObject>
    <rect x="243" y="112" width="4" height="4" fill={OUT} /><Car x={70} y={74} w={112} /><path d="M196 140 H214" stroke="#fff" strokeWidth="5" /></Panel>);
  if (variant === "ztl") return (<Panel><rect width={SCENE_W} height={SCENE_H} fill="#CFE9F1" /><Building x={0} w={110} h={104} wall="#E9B88A" /><Building x={250} w={110} h={104} wall="#D98B66" shutters={C.cobalt} />
    <path d="M110 112 V46 Q180 -4 250 46 V112 Z" fill="#CFE9F1" stroke={OUT} strokeWidth="2" /><rect x="110" y="112" width="140" height="38" fill={C.stone} />
    {Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M${112 + i * 14} 114 V150`} stroke="#b7ae9a" strokeWidth="1.5" />)}
    <Sign id="divieto-transito" x={122} y={34} s={40} /><Fig x={262} y={64} pose="point-left" h={84} /></Panel>);
  if (variant === "crossing") return (<Panel><Skyline /><rect x="0" y="106" width={SCENE_W} height="44" fill={C.asphalt} /><rect x="0" y="100" width={SCENE_W} height="8" fill={C.stone} stroke={OUT} strokeWidth="1.6" />
    {Array.from({ length: 7 }).map((_, i) => <rect key={i} x={170 + i * 0} y={108 + i * 5.2} width="76" height="3.2" fill="#fff" />)}
    <Sign id="ind-attraversamento" x={254} y={22} s={44} /><Car x={20} y={76} w={110} /><Fig x={170} y={42} pose="warn" h={78} /></Panel>);
  return (<Panel><Skyline /><RoadBase /><Car x={170} y={74} w={116} /><Fig x={40} y={30} pose="explain" h={88} />{sign && <Sign id={sign} x={110} y={26} s={36} />}</Panel>);
};

type Zone = { key: string; re: RegExp; cx: number; cy: number };
const ZONES: Zone[] = [
  { key: "ruota", re: /ruot|pneumatic|gomm|tyre|wheel/i, cx: 152, cy: 66 }, { key: "cofano", re: /cofano|motore|engine|batteria|olio|radiator|liquid/i, cx: 168, cy: 36 },
  { key: "faro", re: /faro|fari|luci|light|lamp/i, cx: 186, cy: 53 }, { key: "specchietto", re: /specchi|mirror/i, cx: 127, cy: 38 },
  { key: "porta", re: /porta|door|portiera|cintura|seat/i, cx: 112, cy: 50 }, { key: "paraurti", re: /paraurti|bumper|targa/i, cx: 14, cy: 56 },
  { key: "tergicristallo", re: /tergi|parabrezza|windscreen|wiper/i, cx: 140, cy: 32 }, { key: "serbatoio", re: /serbatoio|carburante|benzina|diesel|fuel/i, cx: 24, cy: 46 },
];
export const CarDiagramScene: React.FC<{ context: string; labels: string[] }> = ({ context, labels }) => {
  const hits = ZONES.filter((z) => z.re.test(context)).slice(0, 3);
  return (<Panel bg={C.oliveTint}><rect width={SCENE_W} height={SCENE_H} fill={C.oliveTint} />
    <path d="M10 126 H350" stroke={OUT} strokeWidth="2" /><foreignObject x="60" y="30" width="250" height="118"><div><TealCar view="side" width={250} /></div></foreignObject>
    <foreignObject x="6" y="8" width="60" height="60"><div><MinaBust size={52} expression="thinking" /></div></foreignObject>
    {hits.sort((a, b) => a.cx - b.cx).map((z, i) => { const px = 60 + z.cx * 1.25, py = 30 + z.cy * 1.25; const term = labels.find((l) => z.re.test(l)) ?? z.key; const lx = Math.min(Math.max(px - 34, 78), 286); const ly = 8 + (i % 2) * 20; return (<g key={z.key}>
      <circle cx={px} cy={py} r="11" fill="none" stroke={C.coral} strokeWidth="3" /><path d={`M${lx + 34} ${ly + 14} L${px} ${py - 11}`} stroke={C.coral} strokeWidth="2" />
      <rect x={lx} y={ly - 4} width="68" height="18" rx="9" fill="#fff" stroke={OUT} strokeWidth="1.6" /><text x={lx + 34} y={ly + 9} textAnchor="middle" fontFamily="PB Latin" fontWeight="700" fontSize="10" fill={OUT}>{term.length > 13 ? term.slice(0, 13) : term}</text></g>); })}
  </Panel>);
};

export const DashboardScene: React.FC = () => (<Panel bg={C.tealTint}><rect width={SCENE_W} height={SCENE_H} fill="#CFE9F1" />
  <path d="M0 150 V70 Q180 30 360 70 V150 Z" fill={C.ink} stroke={OUT} strokeWidth="2" /><path d="M20 62 Q180 22 340 62" fill="none" stroke="#fff" strokeWidth="2" opacity=".5" />
  <circle cx="92" cy="92" r="40" fill="none" stroke="#2b3342" strokeWidth="9" /><circle cx="92" cy="92" r="40" fill="none" stroke="#9aa3b2" strokeWidth="2" /><rect x="86" y="86" width="12" height="12" rx="3" fill={C.coral} />
  <path d="M92 52 V66 M52 92 H66 M132 92 H118" stroke="#9aa3b2" strokeWidth="5" />
  <g transform="translate(150 62)"><circle cx="26" cy="26" r="24" fill="#0f172a" stroke="#9aa3b2" strokeWidth="2" /><path d="M26 26 L14 40" stroke={C.lemon} strokeWidth="3" /><circle cx="86" cy="26" r="24" fill="#0f172a" stroke="#9aa3b2" strokeWidth="2" /><path d="M86 26 L98 12" stroke={C.coral} strokeWidth="3" /></g>
  <rect x="268" y="74" width="62" height="24" rx="4" fill="#0f172a" stroke="#9aa3b2" strokeWidth="1.6" /><circle cx="285" cy="86" r="4" fill={C.coral} /><circle cx="300" cy="86" r="4" fill={C.lemon} /><circle cx="315" cy="86" r="4" fill="#4ADE80" />
  <rect x="224" y="8" width="64" height="16" rx="4" fill="#9aa3b2" stroke={OUT} strokeWidth="1.6" />
  <path d="M300 150 L306 112 H322 L328 150" fill="#334155" stroke={OUT} strokeWidth="1.6" /></Panel>);

export const PedalsScene: React.FC<{ labels?: [string, string, string] }> = ({ labels = ["frizione", "freno", "acceleratore"] }) => (<Panel bg={C.yellowTint}><rect width={SCENE_W} height={SCENE_H} fill={C.yellowTint} />
  <rect x="0" y="108" width={SCENE_W} height="42" fill="#6b7280" />
  {[0, 1, 2].map((i) => { const x = 80 + i * 78; const w = i === 1 ? 36 : 28; return (<g key={i}><path d={`M${x + 14} 20 V70`} stroke={OUT} strokeWidth="4" /><rect x={x} y="70" width={w} height={i === 2 ? 42 : 32} rx="5" fill={i === 2 ? C.coral : C.stone} stroke={OUT} strokeWidth="2.2" />
    {[0, 1, 2].map((k) => <path key={k} d={`M${x + 5} ${78 + k * 8} H${x + w - 5}`} stroke={OUT} strokeWidth="1.4" />)}
    <text x={x + w / 2} y="134" textAnchor="middle" fontFamily="PB Latin" fontWeight="700" fontSize="11" fill="#fff">{labels[i]}</text></g>); })}
  <foreignObject x="6" y="8" width="60" height="60"><div><MinaBust size={52} expression="smile" /></div></foreignObject></Panel>);

export const DocsScene: React.FC = () => (<Panel bg={C.cobaltTint}><rect width={SCENE_W} height={SCENE_H} fill={C.cobaltTint} />
  <g transform="rotate(-6 100 80)"><rect x="34" y="34" width="150" height="94" rx="9" fill="#fff" stroke={OUT} strokeWidth="2.4" /><rect x="34" y="34" width="150" height="20" rx="9" fill={C.cobalt} /><rect x="34" y="46" width="150" height="8" fill={C.cobalt} />
    <rect x="46" y="64" width="40" height="50" rx="4" fill={C.sage} stroke={OUT} strokeWidth="1.8" /><circle cx="66" cy="82" r="9" fill={C.skin} stroke={OUT} strokeWidth="1.4" /><path d="M50 112 Q66 92 82 112 Z" fill={C.tealDark} />
    {[64, 76, 88, 100].map((y) => <rect key={y} x="96" y={y} width={y % 24 ? 70 : 52} height="6" rx="3" fill={C.stone} />)}</g>
  <g transform="rotate(5 270 80)"><path d="M214 40 H262 L270 50 H330 V124 H214 Z" fill={C.lemon} stroke={OUT} strokeWidth="2.4" strokeLinejoin="round" /><rect x="226" y="62" width="92" height="52" rx="4" fill="#fff" stroke={OUT} strokeWidth="1.8" />
    {[72, 84, 96].map((y) => <rect key={y} x="234" y={y} width="76" height="5" rx="2.5" fill={C.stone} />)}<circle cx="304" cy="110" r="12" fill={C.coral} stroke={OUT} strokeWidth="1.8" /><path d="M298 110 L303 115 L311 104" fill="none" stroke="#fff" strokeWidth="3" /></g>
  <foreignObject x="150" y="86" width="70" height="64"><div><MinaBust size={58} expression="happy" /></div></foreignObject></Panel>);

export const CalendarScene: React.FC<{ mark?: number }> = ({ mark = 18 }) => (<Panel bg={C.yellowTint}><rect width={SCENE_W} height={SCENE_H} fill={C.yellowTint} />
  <rect x="150" y="12" width="196" height="126" rx="8" fill="#fff" stroke={OUT} strokeWidth="2.4" /><rect x="150" y="12" width="196" height="24" rx="8" fill={C.terracotta} /><rect x="150" y="28" width="196" height="8" fill={C.terracotta} />
  {Array.from({ length: 28 }).map((_, i) => { const col = i % 7, row = Math.floor(i / 7); const n = i + 1; const hit = n === mark;
    return (<g key={i}>{hit && <circle cx={166 + col * 26} cy={54 + row * 21} r="10" fill={C.coral} stroke={OUT} strokeWidth="1.6" />}<text x={166 + col * 26} y={58 + row * 21} textAnchor="middle" fontFamily="PB Latin" fontWeight={hit ? 700 : 400} fontSize="11" fill={hit ? "#fff" : OUT}>{n}</text></g>); })}
  <foreignObject x="14" y="22" width="110" height="124"><div><MinaFigure pose="point-right" expression="smile" height={120} /></div></foreignObject></Panel>);

export const SignScene: React.FC<{ ids: SignId[]; speed?: number }> = ({ ids, speed }) => {
  const list = ids.slice(0, 3); const s = list.length === 1 ? 88 : list.length === 2 ? 74 : 62;
  return (<Panel bg={C.cobaltTint}><rect width={SCENE_W} height={SCENE_H} fill={C.cobaltTint} />
    <foreignObject x="4" y="40" width="88" height="108"><div><MinaFigure pose="point-right" expression="smile" height={106} /></div></foreignObject>
    {list.map((id, i) => { const slot = 268 / list.length; const cx = 92 + slot * (i + 0.5);
      return (<g key={id}><foreignObject x={cx - s / 2 - 10} y={10} width={s + 20} height={s}><div style={{ display: "flex", justifyContent: "center" }}><TrafficSign id={id} size={s} speed={speed} /></div></foreignObject>
        <text x={cx} y={s + 28} textAnchor="middle" fontFamily="PB Latin" fontWeight="700" fontSize="10" fill={OUT}>{SIGN_NAMES[id].it.length > 26 ? SIGN_NAMES[id].it.slice(0, 26).replace(/\s\S*$/, "") : SIGN_NAMES[id].it}</text></g>); })}
  </Panel>);
};

export const DialogueScene: React.FC<{ it: string; bn: string }> = ({ it, bn }) => (<Panel bg={C.tealTint}><rect width={SCENE_W} height={SCENE_H} fill={C.tealTint} />
  <foreignObject x="8" y="14" width="64" height="64"><div><MinaBust size={60} expression="smile" /></div></foreignObject>
  <path d="M82 20 H350 Q356 20 356 26 V82 Q356 88 350 88 H110 L84 104 L92 88 H88 Q82 88 82 82 Z" fill="#fff" stroke={OUT} strokeWidth="2.2" strokeLinejoin="round" />
  <foreignObject x="94" y="26" width="250" height="56"><div style={{ fontFamily: "PB Latin", fontWeight: 700, fontSize: 17, color: C.cobalt, lineHeight: 1.2, display: "flex", alignItems: "center", height: 56 }}>{it}</div></foreignObject>
  <foreignObject x="82" y="106" width="270" height="40"><div style={{ fontFamily: "PB Bengali, PB Latin", fontWeight: 600, fontSize: 13, color: OUT, lineHeight: 1.3 }}>{bn}</div></foreignObject>
  <foreignObject x="8" y="84" width="64" height="62"><div style={{ display: "flex", justifyContent: "center" }}><TealCar view="front" width={90} /></div></foreignObject></Panel>);
