import React from "react";
import { Composition, Still } from "remotion";
import { BookPage } from "./components/BookPage";
import { Cover } from "./pages/Cover";
import { GuidePage } from "./pages/GuidePage";
import { PAGE_W, PAGE_H, MM } from "./lib/palette";

export const RemotionRoot: React.FC = () => (
  <>
    <Still id="BookPage" component={BookPage as React.FC<any>} width={PAGE_W} height={PAGE_H} defaultProps={{ pageNo: 1 }} />
    <Still id="Cover" component={Cover as React.FC<any>} width={Math.round((210 + 8) * MM)} height={Math.round(148.5 * MM)} defaultProps={{ spineMm: 8 }} calculateMetadata={({ props }: { props: Record<string, unknown> }) => ({ width: Math.round((210 + Number(props.spineMm ?? 8)) * MM), height: Math.round(148.5 * MM) })} />
    <Still id="GuidePage" component={GuidePage as React.FC<any>} width={210 * MM} height={297 * MM} defaultProps={{ step: 0 }} />
  </>
);
