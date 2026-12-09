import React from "react";
import { C } from "../lib/palette";
const OUT = C.navy;
export type CarView = "side" | "front" | "rear" | "top";

/** One locked, unbranded teal compact hatchback. Left-hand drive (steering on the left of the vehicle). */
export const TealCar: React.FC<{ view?: CarView; width?: number; hood?: boolean }> = ({ view = "side", width = 200, hood }) => {
  if (view === "side") return (
    <svg width={width} viewBox="0 0 200 92" role="img" aria-label="Teal car side">
      <ellipse cx="100" cy="84" rx="86" ry="4" fill="#00000022" />
      <path d="M12 66 L12 52 Q14 44 28 42 L52 38 Q64 18 90 17 L124 17 Q144 20 156 40 L182 46 Q190 49 190 58 L190 66 Z" fill={C.teal} stroke={OUT} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M62 38 Q70 24 90 23 L110 23 L110 38 Z" fill="#CFEFF3" stroke={OUT} strokeWidth="2" strokeLinejoin="round" />
      <path d="M116 23 L124 23 Q138 26 146 38 L116 38 Z" fill="#CFEFF3" stroke={OUT} strokeWidth="2" strokeLinejoin="round" />
      <path d="M112 23 V66" stroke={OUT} strokeWidth="2" /><rect x="120" y="45" width="10" height="3" rx="1.5" fill={OUT} />
      <path d="M182 50 L190 52 L190 58 L182 58 Z" fill={C.lemon} stroke={OUT} strokeWidth="1.6" />
      <path d="M12 52 L18 52 L18 58 L12 58 Z" fill={C.coral} stroke={OUT} strokeWidth="1.6" />
      <path d="M12 66 H190" stroke={OUT} strokeWidth="2" />
      {[48, 152].map((x) => (<g key={x}><circle cx={x} cy="66" r="15" fill={C.ink} stroke={OUT} strokeWidth="2.2" /><circle cx={x} cy="66" r="8" fill="#C9CFD8" stroke={OUT} strokeWidth="1.8" /><circle cx={x} cy="66" r="2.4" fill={OUT} /></g>))}
    </svg>);
  if (view === "top") return (
    <svg width={width * 0.5} viewBox="0 0 90 170" role="img" aria-label="Teal car top view">
      <rect x="14" y="8" width="62" height="154" rx="24" fill={C.teal} stroke={OUT} strokeWidth="2.6" />
      <path d="M22 54 Q45 44 68 54 L66 100 Q45 106 24 100 Z" fill="#CFEFF3" stroke={OUT} strokeWidth="2" />
      <path d="M24 108 Q45 114 66 108 L64 138 Q45 144 26 138 Z" fill="#CFEFF3" stroke={OUT} strokeWidth="2" />
      {[[8, 34], [76, 34], [8, 126], [76, 126]].map(([x, y], i) => <rect key={i} x={x - 4} y={y - 12} width="8" height="24" rx="3" fill={C.ink} />)}
      <circle cx="32" cy="82" r="6" fill="none" stroke={OUT} strokeWidth="2" />
    </svg>);
  const rear = view === "rear";
  return (
    <svg width={width * 0.6} viewBox="0 0 120 100" role="img" aria-label={rear ? "Teal car rear" : "Teal car front"}>
      <ellipse cx="60" cy="92" rx="48" ry="4" fill="#00000022" />
      <path d="M14 76 L14 54 Q16 44 28 40 L38 22 Q42 16 52 16 L68 16 Q78 16 82 22 L92 40 Q104 44 106 54 L106 76 Z" fill={C.teal} stroke={OUT} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M40 38 L46 24 Q48 21 54 21 L66 21 Q72 21 74 24 L80 38 Z" fill="#CFEFF3" stroke={OUT} strokeWidth="2" />
      <rect x="18" y="52" width="16" height="9" rx="3" fill={rear ? C.coral : C.lemon} stroke={OUT} strokeWidth="1.8" />
      <rect x="86" y="52" width="16" height="9" rx="3" fill={rear ? C.coral : C.lemon} stroke={OUT} strokeWidth="1.8" />
      <rect x="44" y="62" width="32" height="11" rx="2" fill="#fff" stroke={OUT} strokeWidth="1.6" />
      <rect x="10" y="72" width="100" height="6" rx="3" fill={C.tealDark} stroke={OUT} strokeWidth="1.8" />
      <rect x="14" y="76" width="14" height="14" rx="3" fill={C.ink} /><rect x="92" y="76" width="14" height="14" rx="3" fill={C.ink} />
    </svg>);
};
