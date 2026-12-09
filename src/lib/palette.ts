// Locked colour system (Mediterranean palette). Official road-sign colours live in src/signs and must never use these.
export const C = {
  navy: "#14213D", cobalt: "#1F4FA3", teal: "#0E8A8A", tealDark: "#0B6469", terracotta: "#C8643B",
  lemon: "#F3D54E", olive: "#6B7A2E", sage: "#DDE6CF", cream: "#FFFCF4", ivory: "#F7F0DD", coral: "#EF6F5E",
  mustard: "#E3B323", skin: "#B87B52", skinDark: "#8F5A38", stone: "#D8D1C2", asphalt: "#6C7480", ink: "#1B1F2A",
  tealTint: "#E3F3F2", cobaltTint: "#E5ECF8", yellowTint: "#FFF6CF", coralTint: "#FDE9E5", oliveTint: "#EEF2DC",
};
export const MM = 4; // 1 mm = 4 px in all compositions
export const PT = 1.4111; // 1 pt in px at 4 px/mm
export const PAGE_W_MM = 105; export const PAGE_H_MM = 148.5;
export const PAGE_W = PAGE_W_MM * MM; export const PAGE_H = PAGE_H_MM * MM; // 420 x 594
export const FONT_STACK = `"PB Latin","PB Bengali","PB Latin Ext",sans-serif`;
