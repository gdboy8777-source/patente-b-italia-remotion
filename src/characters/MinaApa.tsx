import React from "react";
import { C } from "../lib/palette";

export type Expression = "smile" | "happy" | "question" | "warning" | "thinking" | "surprised" | "serious" | "wink";
export type Pose = "stand" | "point-right" | "point-left" | "explain" | "warn" | "ask";
const OUT = C.navy;

/** Locked face/hijab/outfit. Only expression + pose vary. */
export const MinaBust: React.FC<{ expression?: Expression; size?: number }> = ({ expression = "smile", size = 64 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="Mina Apa">
    <path d="M6 100 C8 76 26 68 50 68 C74 68 92 76 94 100 Z" fill={C.tealDark} stroke={OUT} strokeWidth="2.4" strokeLinejoin="round" />
    <path d="M38 69 L50 84 L62 69" fill="none" stroke={C.coral} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="74" cy="82" r="3.6" fill={C.mustard} stroke={OUT} strokeWidth="1.4" />
    <path d="M50 6 C27 6 17 24 17 44 C17 62 24 74 34 80 L66 80 C76 74 83 62 83 44 C83 24 73 6 50 6 Z" fill={C.teal} stroke={OUT} strokeWidth="2.4" strokeLinejoin="round" />
    <path d="M34 80 C38 70 62 70 66 80 L66 86 C58 90 42 90 34 86 Z" fill={C.teal} stroke={OUT} strokeWidth="2.2" strokeLinejoin="round" />
    <ellipse cx="50" cy="44" rx="23" ry="27" fill={C.skin} stroke={OUT} strokeWidth="2.2" />
    <path d="M27 38 C30 22 70 22 73 38 C64 30 36 30 27 38 Z" fill={C.teal} stroke={OUT} strokeWidth="1.6" />
    <Face expression={expression} />
  </svg>
);

const Face: React.FC<{ expression: Expression }> = ({ expression }) => {
  const eyeY = 44;
  const eyes = expression === "surprised" ? <>
      <circle cx="41" cy={eyeY} r="3.6" fill="#fff" stroke={OUT} strokeWidth="1.4" /><circle cx="59" cy={eyeY} r="3.6" fill="#fff" stroke={OUT} strokeWidth="1.4" />
      <circle cx="41" cy={eyeY} r="1.5" fill={OUT} /><circle cx="59" cy={eyeY} r="1.5" fill={OUT} /></> :
    expression === "happy" ? <>
      <path d="M36.5 45 Q41 40 45.5 45" fill="none" stroke={OUT} strokeWidth="2.2" strokeLinecap="round" /><path d="M54.5 45 Q59 40 63.5 45" fill="none" stroke={OUT} strokeWidth="2.2" strokeLinecap="round" /></> :
    <>
      <ellipse cx="41" cy={eyeY} rx="2.6" ry={expression === "serious" || expression === "warning" ? 2 : 3} fill={OUT} />
      {expression === "wink" ? <path d="M54.5 45 Q59 41 63.5 45" fill="none" stroke={OUT} strokeWidth="2.2" strokeLinecap="round" /> : <ellipse cx="59" cy={eyeY} rx="2.6" ry={expression === "serious" || expression === "warning" ? 2 : 3} fill={OUT} />}
    </>;
  const brows: Record<Expression, [string, string]> = {
    smile: ["M35 37 Q41 34 46 37", "M54 37 Q59 34 65 37"], happy: ["M35 36 Q41 32 46 35", "M54 35 Q59 32 65 36"],
    question: ["M35 37 Q41 34 46 37", "M54 33 Q59 29 65 33"], warning: ["M35 34 L46 38", "M65 34 L54 38"],
    thinking: ["M35 37 Q41 34 46 37", "M54 35 L65 34"], surprised: ["M35 33 Q41 29 46 33", "M54 33 Q59 29 65 33"],
    serious: ["M35 36 L46 37", "M54 37 L65 36"], wink: ["M35 37 Q41 34 46 37", "M54 36 Q59 32 65 36"],
  };
  const mouth: Record<Expression, React.ReactNode> = {
    smile: <path d="M42 58 Q50 65 58 58" fill="none" stroke={OUT} strokeWidth="2.2" strokeLinecap="round" />,
    happy: <path d="M40 57 Q50 69 60 57 Z" fill="#fff" stroke={OUT} strokeWidth="2" strokeLinejoin="round" />,
    question: <path d="M44 60 Q50 57 56 61" fill="none" stroke={OUT} strokeWidth="2.2" strokeLinecap="round" />,
    warning: <path d="M43 61 Q50 56 57 61" fill="none" stroke={OUT} strokeWidth="2.4" strokeLinecap="round" />,
    thinking: <path d="M44 60 L55 58" fill="none" stroke={OUT} strokeWidth="2.2" strokeLinecap="round" />,
    surprised: <ellipse cx="50" cy="60" rx="3.6" ry="4.4" fill="#fff" stroke={OUT} strokeWidth="2" />,
    serious: <path d="M44 60 L56 60" fill="none" stroke={OUT} strokeWidth="2.4" strokeLinecap="round" />,
    wink: <path d="M42 58 Q50 66 58 58" fill="none" stroke={OUT} strokeWidth="2.2" strokeLinecap="round" />,
  };
  return (<g>{eyes}<path d={brows[expression][0]} fill="none" stroke={OUT} strokeWidth="2" strokeLinecap="round" /><path d={brows[expression][1]} fill="none" stroke={OUT} strokeWidth="2" strokeLinecap="round" />
    <path d="M50 47 L48.5 53 Q50 54.5 52 53" fill="none" stroke={C.skinDark} strokeWidth="1.6" strokeLinecap="round" />{mouth[expression]}</g>);
};

/** Full figure used in scenes. viewBox 0 0 100 170 */
export const MinaFigure: React.FC<{ pose?: Pose; expression?: Expression; height?: number; flip?: boolean }> = ({ pose = "stand", expression = "smile", height = 110, flip }) => {
  const arm = (side: "L" | "R") => {
    const right = side === "R";
    const sx = right ? 70 : 30; const sy = 92;
    let ex = right ? 76 : 24, ey = 128; // hanging
    if (pose === "point-right" && right) { ex = 108; ey = 88; }
    if (pose === "point-left" && !right) { ex = -8; ey = 88; }
    if (pose === "explain" && right) { ex = 94; ey = 100; }
    if (pose === "warn" && right) { ex = 88; ey = 70; }
    if (pose === "ask" && !right) { ex = 12; ey = 98; }
    return (<g key={side}>
      <path d={`M${sx} ${sy} L${ex} ${ey}`} stroke={OUT} strokeWidth="13" strokeLinecap="round" />
      <path d={`M${sx} ${sy} L${ex} ${ey}`} stroke={C.tealDark} strokeWidth="9.6" strokeLinecap="round" />
      <circle cx={ex} cy={ey} r="5.2" fill={C.skin} stroke={OUT} strokeWidth="1.8" /></g>);
  };
  return (
    <svg height={height} viewBox="-12 20 124 152" style={{ transform: flip ? "scaleX(-1)" : undefined }} role="img" aria-label="Mina Apa">
      <path d="M36 128 L33 166 L47 166 L50 134 L53 166 L67 166 L64 128 Z" fill={C.navy} stroke={OUT} strokeWidth="2" strokeLinejoin="round" />
      <path d="M30 168 H48 M52 168 H70" stroke={OUT} strokeWidth="5" strokeLinecap="round" />
      {arm("L")}
      <path d="M28 92 C28 80 38 74 50 74 C62 74 72 80 72 92 L68 132 L32 132 Z" fill={C.tealDark} stroke={OUT} strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M43 75 L50 88 L57 75" fill="none" stroke={C.coral} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="62" cy="96" r="2.8" fill={C.mustard} stroke={OUT} strokeWidth="1.2" />
      {arm("R")}
      <g transform="translate(25 27) scale(0.5)"><MinaBustInner expression={expression} /></g>
    </svg>
  );
};
const MinaBustInner: React.FC<{ expression: Expression }> = ({ expression }) => (<g>
  <path d="M50 6 C27 6 17 24 17 44 C17 62 24 74 34 80 L66 80 C76 74 83 62 83 44 C83 24 73 6 50 6 Z" fill={C.teal} stroke={OUT} strokeWidth="3.6" strokeLinejoin="round" />
  <path d="M34 80 C38 70 62 70 66 80 L66 88 C58 92 42 92 34 88 Z" fill={C.teal} stroke={OUT} strokeWidth="3.4" strokeLinejoin="round" />
  <ellipse cx="50" cy="44" rx="23" ry="27" fill={C.skin} stroke={OUT} strokeWidth="3.4" />
  <path d="M27 38 C30 22 70 22 73 38 C64 30 36 30 27 38 Z" fill={C.teal} stroke={OUT} strokeWidth="2.4" />
  <Face expression={expression} /></g>);
