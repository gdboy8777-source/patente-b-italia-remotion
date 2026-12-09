import pagesJson from "../../content/page-data/pages.json";
import type { SignId } from "../signs/TrafficSign";
import type { RoadVariant } from "../scenes/Scenes";

export type PageData = { page: number; chapterNo: number; chapterName: string; title: string; termsRaw: string; body: string; mina: string; artBrief: string; quiz: string; dateChecked: string; sources: string[]; ocrConf: number; flags: string[] };
export const PAGES = pagesJson as unknown as PageData[];
export type Term = { it: string; bn: string };

const isBn = (s: string) => /[\u0980-\u09FF]/.test(s);
/** "it1 — bn1 it2 — bn2" -> terms. Falls back to [] when no dash structure exists. */
export const parseTerms = (raw: string): Term[] => {
  if (!raw.includes("—")) return [];
  const parts = raw.split("—").map((s) => s.trim());
  const out: Term[] = []; let it = parts[0];
  for (let i = 1; i < parts.length; i++) {
    const seg = parts[i]; if (i === parts.length - 1) { out.push({ it, bn: seg }); break; }
    const toks = seg.split(/\s+/); let cut = -1;
    for (let k = 1; k < toks.length; k++) if (/^[A-Za-z]/.test(toks[k]) && isBn(toks.slice(0, k).join(" "))) { cut = k; break; }
    if (cut < 0) cut = toks.length - Math.min(2, Math.max(1, toks.length - 1));
    out.push({ it, bn: toks.slice(0, cut).join(" ") }); it = toks.slice(cut).join(" ");
  }
  return out.filter((t) => t.it && t.bn);
};

const SIGN_RULES: [RegExp, SignId][] = [
  [/\bstop\b/i, "stop"], [/dare\s+precedenza|give[- ]way/i, "dare-precedenza"], [/diritto\s+di\s+precedenza|priority\s+road/i, "diritto-precedenza"],
  [/divieto\s+di\s+accesso|senso\s+vietato|no\s+entry/i, "divieto-accesso"], [/divieto\s+di\s+transito/i, "divieto-transito"], [/limite\s+(massimo\s+)?di\s+velocit|speed\s+limit/i, "limite-velocita"],
  [/divieto\s+di\s+sosta/i, "divieto-sosta"], [/divieto\s+di\s+fermata/i, "divieto-fermata"], [/direzione\s+obbligatoria\s+(a\s+)?destra|obbligo.*destra/i, "obbligo-destra"],
  [/direzione\s+obbligatoria\s+(a\s+)?sinistra/i, "obbligo-sinistra"], [/direzione\s+obbligatoria\s+dritto|obbligo.*dritto/i, "obbligo-dritto"],
  [/attraversamento\s+pedonale|pedestrian\s+crossing/i, "pericolo-pedoni"], [/sensi\s+rotatori|rotatoria\s+sign/i, "pericolo-rotatoria"], [/curva\s+a\s+destra/i, "pericolo-curva-destra"],
  [/curva\s+a\s+sinistra/i, "pericolo-curva-sinistra"], [/strada\s+sdrucciolevole|slippery/i, "pericolo-sdrucciolevole"], [/\bsemaforo\b|traffic\s+light/i, "semaforo"], [/\bparcheggio\b/i, "ind-parcheggio"],
];
export const matchSigns = (p: PageData): SignId[] => {
  const hay = `${p.title} ${p.termsRaw}`; const found: SignId[] = [];
  for (const [re, id] of SIGN_RULES) if (re.test(hay) && !found.includes(id)) found.push(id);
  if (found.length === 0) for (const [re, id] of SIGN_RULES) if (re.test(p.body) && !found.includes(id)) found.push(id);
  return found.slice(0, 3);
};

export type SceneSpec =
  | { kind: "sign"; ids: SignId[]; speed?: number } | { kind: "dashboard" } | { kind: "pedals" } | { kind: "car"; context: string; labels: string[] }
  | { kind: "docs" } | { kind: "calendar"; mark: number } | { kind: "dialogue"; it: string; bn: string } | { kind: "road"; variant: RoadVariant; sign?: SignId };

export const pickScene = (p: PageData): { scene: SceneSpec; template: string; signUnresolved: boolean } => {
  const terms = parseTerms(p.termsRaw); const t = `${p.title} ${p.termsRaw} ${p.artBrief}`.toLowerCase(); const ch = p.chapterNo;
  const speedM = p.body.match(/\b(30|50|70|90|110|130)\b/);
  if (ch >= 15 && ch <= 19) { const ids = matchSigns(p); if (ids.length) return { scene: { kind: "sign", ids, speed: ids.includes("limite-velocita") ? Number(speedM?.[1] ?? 50) : undefined }, template: "Traffic-sign explanation", signUnresolved: false };
    if (!/marking|segnaletica orizz|strisce|panel|temporary|cantier/.test(t)) return { scene: { kind: "road", variant: "street" }, template: "Traffic-sign explanation", signUnresolved: true };
    return { scene: { kind: "road", variant: /strisce|zebra|pedon/.test(t) ? "crossing" : "street" }, template: "Comparison diagram", signUnresolved: true }; }
  if (/dashboard|cruscotto|spia|warning light/.test(t)) return { scene: { kind: "dashboard" }, template: "Dashboard reference", signUnresolved: false };
  if (/pedal|frizione|freno|acceleratore|clutch/.test(t)) return { scene: { kind: "pedals" }, template: "Step-by-step driving lesson", signUnresolved: false };
  if (/fuel|carburante|benzina|diesel|distributore|ricarica|charge|pompa/.test(t)) return { scene: { kind: "road", variant: "fuel" }, template: "Fuel guide", signUnresolved: false };
  if (ch >= 8 && ch <= 11 || ch === 13 || /cofano|ruota|pneumatic|motore|engine|callout/.test(t)) return { scene: { kind: "car", context: t, labels: terms.map((x) => x.it) }, template: "Car anatomy diagram", signUnresolved: false };
  if (/rotatoria|rotonda|roundabout/.test(t)) return { scene: { kind: "road", variant: "roundabout" }, template: "Comic scenario", signUnresolved: false };
  if (/ztl/.test(t)) return { scene: { kind: "road", variant: "ztl" }, template: "Comic scenario", signUnresolved: false };
  if (/parcheggi|parking|park/.test(t)) return { scene: { kind: "road", variant: "parking" }, template: "Step-by-step driving lesson", signUnresolved: false };
  if (/autostrada|motorway|galleri|tunnel|pedaggio|casello/.test(t)) return { scene: { kind: "road", variant: "motorway" }, template: "Comic scenario", signUnresolved: false };
  if (/extraurban|montagna|mountain|curve|rural|strade strette/.test(t)) return { scene: { kind: "road", variant: "mountain" }, template: "Comic scenario", signUnresolved: false };
  if (/pedon|zebra|crossing|attravers|tram/.test(t)) return { scene: { kind: "road", variant: "crossing" }, template: "Comic scenario", signUnresolved: false };
  if (/semaforo|traffic light|signal/.test(t)) return { scene: { kind: "road", variant: "light" }, template: "Comic scenario", signUnresolved: false };
  if (/calendar|timeline|deadline|scadenza|giorni|mesi|età|eta\b|bollo|validit/.test(t) || ch === 2 && /\b(18|età)/.test(t)) return { scene: { kind: "calendar", mark: /১৮|18/.test(p.body + p.title) ? 18 : 12 }, template: "Comparison diagram", signUnresolved: false };
  if (ch >= 2 && ch <= 7 || ch === 26 || /document|licen|certificat|visita|medic|assicur|libretto|carta/.test(t)) return { scene: { kind: "docs" }, template: ch >= 5 && ch <= 6 ? "Quiz" : "Step-by-step driving lesson", signUnresolved: false };
  if (ch === 29 && terms[0]) return { scene: { kind: "dialogue", it: terms[0].it, bn: terms[0].bn }, template: "Italian dialogue", signUnresolved: false };
  if (ch === 28) return { scene: { kind: "road", variant: "motorway" }, template: "Emergency checklist", signUnresolved: false };
  return { scene: { kind: "road", variant: "street" }, template: ch === 30 ? "Quiz" : "Comic scenario", signUnresolved: false };
};
