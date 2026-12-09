import React from "react";
// OFFICIAL sign colours - never restyle. (Red RAL 3020-like, blue RAL 5010-like, yellow RAL 1023-like)
const RED = "#C1121F", BLUE = "#0B5CA8", YEL = "#F2C200", BLK = "#111111", WHT = "#FFFFFF";

export type SignId =
  | "stop" | "dare-precedenza" | "diritto-precedenza" | "divieto-accesso" | "divieto-transito" | "limite-velocita"
  | "divieto-sosta" | "divieto-fermata" | "obbligo-dritto" | "obbligo-destra" | "obbligo-sinistra"
  | "pericolo-pedoni" | "pericolo-rotatoria" | "pericolo-curva-destra" | "pericolo-curva-sinistra" | "pericolo-semaforo" | "pericolo-sdrucciolevole"
  | "ind-parcheggio" | "ind-attraversamento" | "semaforo";

const Ped: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`} fill={BLK}><circle cx="0" cy="-13" r="3.6" /><path d="M-4 -8 L4 -8 L5 4 L2 4 L1 14 L-2 14 L-2 4 L-5 4 Z" /><path d="M-4 -7 L-9 2 L-7 3 L-3 -3 Z" /></g>);

const Arrow: React.FC<{ rot?: number; color?: string }> = ({ rot = 0, color = WHT }) => (
  <g transform={`rotate(${rot})`} fill={color}><path d="M-5 28 L-5 -4 L-13 -4 L0 -26 L13 -4 L5 -4 L5 28 Z" /></g>);

const Tri: React.FC<{ down?: boolean; children?: React.ReactNode }> = ({ down, children }) => (
  <svg viewBox="0 0 100 100"><g transform={down ? "rotate(180 50 50)" : undefined}>
    <path d="M50 6 L96 88 L4 88 Z" fill={RED} stroke={RED} strokeWidth="6" strokeLinejoin="round" />
    <path d="M50 24 L81 79 L19 79 Z" fill={WHT} stroke={WHT} strokeWidth="3" strokeLinejoin="round" /></g>
    {!down && <g transform="translate(50 56)">{children}</g>}</svg>);

const Round: React.FC<{ border?: string; fill?: string; children?: React.ReactNode }> = ({ border = RED, fill = WHT, children }) => (
  <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="47" fill={border} /><circle cx="50" cy="50" r="34" fill={fill} />{children}</svg>);

export const SIGN_NAMES: Record<SignId, { it: string; bn: string }> = {
  "stop": { it: "STOP (Fermarsi e dare precedenza)", bn: "থামো, তারপর অগ্রাধিকার দাও" },
  "dare-precedenza": { it: "Dare precedenza", bn: "অন্যকে আগে যেতে দাও" },
  "diritto-precedenza": { it: "Diritto di precedenza", bn: "তুমি অগ্রাধিকার পাওয়া রাস্তায়" },
  "divieto-accesso": { it: "Divieto di accesso (senso vietato)", bn: "এদিক দিয়ে ঢোকা নিষেধ" },
  "divieto-transito": { it: "Divieto di transito", bn: "এই রাস্তায় চলাচল নিষেধ" },
  "limite-velocita": { it: "Limite massimo di velocità", bn: "এর বেশি গতি নয়" },
  "divieto-sosta": { it: "Divieto di sosta", bn: "এখানে গাড়ি রাখা নিষেধ" },
  "divieto-fermata": { it: "Divieto di fermata", bn: "এখানে থামাও নিষেধ" },
  "obbligo-dritto": { it: "Direzione obbligatoria dritto", bn: "সোজা যেতেই হবে" },
  "obbligo-destra": { it: "Direzione obbligatoria a destra", bn: "ডানে যেতেই হবে" },
  "obbligo-sinistra": { it: "Direzione obbligatoria a sinistra", bn: "বামে যেতেই হবে" },
  "pericolo-pedoni": { it: "Attraversamento pedonale (pericolo)", bn: "সামনে পথচারী পারাপার" },
  "pericolo-rotatoria": { it: "Intersezione a sensi rotatori", bn: "সামনে গোলচত্বর" },
  "pericolo-curva-destra": { it: "Curva a destra", bn: "সামনে ডানে বাঁক" },
  "pericolo-curva-sinistra": { it: "Curva a sinistra", bn: "সামনে বামে বাঁক" },
  "pericolo-semaforo": { it: "Semaforo (pericolo)", bn: "সামনে ট্রাফিক সিগন্যাল" },
  "pericolo-sdrucciolevole": { it: "Strada sdrucciolevole", bn: "রাস্তা পিচ্ছিল হতে পারে" },
  "ind-parcheggio": { it: "Parcheggio", bn: "গাড়ি রাখার জায়গা" },
  "ind-attraversamento": { it: "Attraversamento pedonale", bn: "পথচারী পারাপারের জায়গা" },
  "semaforo": { it: "Semaforo veicolare", bn: "গাড়ির ট্রাফিক বাতি" },
};

export const TrafficSign: React.FC<{ id: SignId; size?: number; speed?: number }> = ({ id, size = 64, speed = 50 }) => {
  let el: React.ReactNode = null;
  switch (id) {
    case "stop":
      el = <svg viewBox="0 0 100 100"><path d="M30 3 H70 L97 30 V70 L70 97 H30 L3 70 V30 Z" fill={WHT} /><path d="M32 8 H68 L92 32 V68 L68 92 H32 L8 68 V32 Z" fill={RED} />
        <text x="50" y="59" textAnchor="middle" fontFamily="PB Latin" fontWeight="700" fontSize="27" fill={WHT} letterSpacing="1">STOP</text></svg>; break;
    case "dare-precedenza":
      el = <svg viewBox="0 0 100 100"><path d="M4 12 L96 12 L50 94 Z" fill={RED} stroke={RED} strokeWidth="6" strokeLinejoin="round" /><path d="M19 21 L81 21 L50 76 Z" fill={WHT} stroke={WHT} strokeWidth="3" strokeLinejoin="round" /></svg>; break;
    case "diritto-precedenza":
      el = <svg viewBox="0 0 100 100"><g transform="rotate(45 50 50)"><rect x="20" y="20" width="60" height="60" rx="5" fill={BLK} /><rect x="23" y="23" width="54" height="54" rx="3" fill={WHT} /><rect x="29" y="29" width="42" height="42" rx="2" fill={YEL} /></g></svg>; break;
    case "divieto-accesso":
      el = <Round><rect x="22" y="43" width="56" height="14" fill={RED} /></Round>; el = <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="47" fill={RED} /><rect x="17" y="42" width="66" height="16" fill={WHT} /></svg>; break;
    case "divieto-transito": el = <Round />; break;
    case "limite-velocita": el = <Round><text x="50" y="62" textAnchor="middle" fontFamily="PB Latin" fontWeight="700" fontSize={speed >= 100 ? 31 : 38} fill={BLK}>{speed}</text></Round>; break;
    case "divieto-sosta": el = <Round border={RED} fill={BLUE}><circle cx="50" cy="50" r="34" fill={BLUE} /><path d="M27 73 L73 27" stroke={RED} strokeWidth="9" /></Round>; break;
    case "divieto-fermata": el = <Round border={RED} fill={BLUE}><path d="M27 73 L73 27 M27 27 L73 73" stroke={RED} strokeWidth="9" /></Round>; break;
    case "obbligo-dritto": el = <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="47" fill={BLUE} /><g transform="translate(50 50)"><Arrow /></g></svg>; break;
    case "obbligo-destra": el = <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="47" fill={BLUE} /><g transform="translate(50 50)"><Arrow rot={90} /></g></svg>; break;
    case "obbligo-sinistra": el = <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="47" fill={BLUE} /><g transform="translate(50 50)"><Arrow rot={-90} /></g></svg>; break;
    case "pericolo-pedoni": el = <Tri><g transform="translate(0 1)"><Ped s={0.95} />{[-12, -4, 4, 12].map((x) => <rect key={x} x={x - 1.5} y="10" width="3.2" height="9" fill={BLK} />)}</g></Tri>; break;
    case "pericolo-rotatoria": el = <Tri><g fill="none" stroke={BLK} strokeWidth="3.2">{[0, 120, 240].map((r) => <g key={r} transform={`rotate(${r})`}><path d="M0 -13 A13 13 0 0 1 11 -6" /><path d="M7 -12 L12 -6 L5 -4 Z" fill={BLK} /></g>)}</g></Tri>; break;
    case "pericolo-curva-destra": el = <Tri><path d="M-4 20 L-4 4 Q-4 -8 8 -8 L10 -8" fill="none" stroke={BLK} strokeWidth="5" /><path d="M8 -16 L18 -8 L8 0 Z" fill={BLK} /></Tri>; break;
    case "pericolo-curva-sinistra": el = <Tri><g transform="scale(-1 1)"><path d="M-4 20 L-4 4 Q-4 -8 8 -8 L10 -8" fill="none" stroke={BLK} strokeWidth="5" /><path d="M8 -16 L18 -8 L8 0 Z" fill={BLK} /></g></Tri>; break;
    case "pericolo-semaforo": el = <Tri><rect x="-6.5" y="-14" width="13" height="32" rx="3" fill={BLK} /><circle cx="0" cy="-7" r="3.4" fill={RED} /><circle cx="0" cy="2" r="3.4" fill={YEL} /><circle cx="0" cy="11" r="3.4" fill="#2E9B4A" /></Tri>; break;
    case "pericolo-sdrucciolevole": el = <Tri><path d="M-14 12 H14 L12 4 Q8 -4 0 -4 Q-8 -4 -12 4 Z" fill={BLK} /><circle cx="-8" cy="13" r="3" fill={BLK} /><circle cx="8" cy="13" r="3" fill={BLK} /><path d="M-12 20 Q-6 16 0 20 T12 20" fill="none" stroke={BLK} strokeWidth="2" /></Tri>; break;
    case "ind-parcheggio": el = <svg viewBox="0 0 100 100"><rect x="4" y="4" width="92" height="92" rx="8" fill={BLUE} /><rect x="9" y="9" width="82" height="82" rx="5" fill="none" stroke={WHT} strokeWidth="2.5" /><text x="50" y="72" textAnchor="middle" fontFamily="PB Latin" fontWeight="700" fontSize="66" fill={WHT}>P</text></svg>; break;
    case "ind-attraversamento": el = <svg viewBox="0 0 100 100"><rect x="4" y="4" width="92" height="92" rx="8" fill={BLUE} /><path d="M50 14 L88 82 L12 82 Z" fill={WHT} strokeLinejoin="round" /><g transform="translate(50 58)"><Ped s={0.85} />{[-12, -4, 4, 12].map((x) => <rect key={x} x={x - 1.5} y="10" width="3.2" height="8" fill={BLK} />)}</g></svg>; break;
    case "semaforo": el = <svg viewBox="0 0 60 100"><rect x="8" y="3" width="44" height="94" rx="9" fill={BLK} /><circle cx="30" cy="25" r="11" fill={RED} /><circle cx="30" cy="50" r="11" fill={YEL} /><circle cx="30" cy="75" r="11" fill="#2E9B4A" /></svg>; break;
  }
  const wide = id === "semaforo";
  return <div style={{ width: size * (wide ? 0.6 : 1), height: size, flex: "none" }}>{el}</div>;
};

export const ROAD_MARKINGS = ["strisce-pedonali", "linea-continua", "linea-tratteggiata", "linea-arresto"] as const;
