import React from "react";
import { staticFile } from "remotion";
// Fonts are bundled locally (public/fonts) - no network resources at render time. Noto Sans / Noto Sans Bengali: SIL OFL 1.1.
export const Fonts: React.FC = () => {
  const f = (family: string, file: string, weight: number) =>
    `@font-face{font-family:"${family}";font-weight:${weight};font-style:normal;src:url(${staticFile("fonts/" + file)}) format("woff2");}`;
  const css = [400, 600, 700].map((w) => f("PB Latin", `noto-sans-latin-${w}-normal.woff2`, w)).join("") +
    [400, 600, 700].map((w) => f("PB Bengali", `noto-sans-bengali-bengali-${w}-normal.woff2`, w)).join("") +
    f("PB Latin Ext", "noto-sans-latin-ext-400-normal.woff2", 400) + `*{box-sizing:border-box;margin:0;padding:0}`;
  return <style dangerouslySetInnerHTML={{ __html: css }} />;
};
