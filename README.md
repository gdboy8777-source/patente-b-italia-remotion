# PATENTE B ITALIA — code-based 240-page illustrated driving book

React + SVG + **Remotion** (`renderStill(imageFormat: "pdf")` → vector PDFs with real, embedded text) + `pdf-lib` imposition.
Page format 105 × 148.5 mm · printed as 30 A4 duplex sheets (4 pages per A4 side), cut once horizontally, each half folded separately, **60 un-nested 4-page sections sewn in order**.

## Where is everything
| Deliverable | Path |
|---|---|
| Reading-order book, 240 pp | `exports/reading-order/BOOK_READING_ORDER_240P_FINAL.pdf` (single pages: `exports/reading-order/pages/`) |
| A4 duplex print file, 60 sides | `exports/a4-duplex/A4_DUPLEX_4P_FOLIOS_PER_A4_FINAL.pdf` |
| Outer cover (back + editable spine + front) | `exports/cover/COVER_OUTER_FINAL.pdf` |
| Cut / fold / sewing guide | `exports/guide/CUT_FOLD_SEWING_GUIDE.pdf` |
| QA report (computed from the PDFs) | `exports/PRINT_QA_REPORT.pdf`, `qa/qa-results.json` |
| Contact sheets (all 240 pages), A4 previews | `qa/contact-sheets/`, `qa/a4-previews/` |
| IMPOSITION_MAP.csv | `exports/a4-duplex/IMPOSITION_MAP.csv` (+ copy in `content/page-data/`) |
| PAGE_CONTENT_INDEX.csv | `content/page-data/PAGE_CONTENT_INDEX.csv` |
| SOURCE_IMPOSITION_VERIFICATION.csv (supplied PDF vs formula) | `content/page-data/` |
| OFFICIAL_SOURCE_LEDGER.csv, SIGN_REFERENCE_REGISTER.csv, COST_WORKSHEET.csv | `content/legal-sources/` |

## Locked imposition (verified in code **and read back from the exported PDF**)
`p = 8·i` — FRONT: `[p+4 | p+1] / [p+8 | p+5]` · BACK: `[p+2 | p+3] / [p+6 | p+7]`. Sheet 1 = `4|1 / 8|5` and `2|3 / 6|7`.
The supplied `A4_DUPLEX_4P_FOLIOS_PER_A4.pdf` was checked on all 240 faces: **0 discrepancies** with the formula.
`scripts/05-qa.mjs` reads the printed folio of every quadrant of the produced A4 PDF and re-derives the physical reading sequence (cut → fold → stack) = exactly 1…240.

## Pipeline
```
npm install
npm run ocr        # OCR the supplied PDF quadrants (its Bengali text layer is corrupted)       -> content/page-data/ocr-raw.json
npm run parse      # structure + Latin-token repair + imposition check                           -> content/page-data/pages.json
npm run render:pages && npm run render:cover && npm run render:guide   # Remotion -> vector PDFs
npm run impose     # reading-order PDF + A4 duplex PDF + cover + guide
npm run qa         # automated prepress tests + contact sheets + PRINT_QA_REPORT.pdf
npm run registers  # CSV registers
npm run studio     # edit visually in Remotion Studio
```
Linux needs the Chrome shared libs `libnss3`/`libnspr4` (Remotion's headless Chrome). Spine: `SPINE_MM=9.5 npm run render:cover` then `SPINE_MM=9.5 npm run impose`
(8 mm is only a **placeholder** — measure paper caliper / sewn block first).

## Source layout
`src/characters` Mina Apa · `src/vehicles` teal car · `src/signs` TrafficSign · `src/scenes` Italian environments/diagrams · `src/components/BookPage.tsx` page system ·
`src/registry/pageRegistry.ts` page-data → template/scene · `src/pages` cover + guide · `scripts/` pipeline · `public/fonts` Noto Sans / Noto Sans Bengali (SIL OFL 1.1, bundled; no network at render time).

## HONEST STATUS — read before printing
* **Text source = OCR.** No manuscript/JSON was supplied; the supplied PDF's Bengali Unicode is corrupted, so text was recovered by OCR of the rendered pages, with Latin words repaired from the PDF text layer.
  OCR errors remain (visible e.g. garbled tokens/numbers, dropped chandrabindu). **All 240 pages are marked `needsHumanReview=YES`**; ~80 have extra flags (`ocr-garbage-token`, `section-missing`). A native Bengali/Italian proofread is mandatory. Pages 27, 35, 40, 64, 206–208, 212, 226, 240 had a missing section; on some pages the quiz line contains art-brief text.
* **Legal content not re-verified.** The `S1…Sn` source codes and the "checked 09.12.2026" date come from the supplied PDF; the source ledger was not supplied, so the mapping is `UNRESOLVED`. Page 47 (DM 294/2025 training hours) and all licence-conversion / fee / exam topics need official-source review.
* **Signs:** 20 signs drawn as vectors in-house; **none verified against the official DPR 495/1992 figures yet**. 19 sign-chapter pages have no drawable verified sign and show a neutral road scene instead (listed as `UNRESOLVED` in the register). "Senso vietato" is the common name of the *Divieto di accesso* sign (one drawing).
* **Asset libraries are partial:** Mina Apa has 8 expressions and 6 poses (spec asks 24 / 30, with front/side/back/¾ views); teal car has side/front/rear/top (no interior/engine-bay/steering/gearbox views — pages in ch. 9–11 use the side view, dashboard and pedal scenes).
  Illustrations are template-driven scenes chosen by topic keywords, not 240 bespoke drawings.
* **Density:** 1 page (47) needed 8.5 pt body text to avoid clipping — flagged for editorial shortening. Illustrations are shortened/removed on a few pages (see `PAGE_CONTENT_INDEX.csv`).
* **No physical print / cut / fold / sewing test was done. Print readiness is NOT claimed.**
