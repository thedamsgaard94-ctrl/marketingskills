# PDParts · Kampagneside "Freelance autolakerer"

Landingsside til udlejning af autolakerer, `/pages/freelance-autolakerer`, med marketingpakke.

**Start her:** [`docs/RAPPORT.md`](docs/RAPPORT.md). Rapporten indeholder status, testresultater, selvkritik og begrænsninger.

| Mappe | Indhold |
|---|---|
| `shopify/` | Temafiler (layout, sektioner, snippets, assets, JSON-skabelon). Identiske med temaversionen i Shopify. |
| `preview/` | Lokal preview gengivet fra de rigtige Liquid-filer, plus medier og skrifttyper |
| `marketing/` | Meta, LinkedIn, Google Ads, annoncegrafik, annoncevideoer og custom pixel |
| `docs/` | Rapport, måleplan, A/B-plan og Lighthouse-rapporter |
| `screenshots/` | Viewports 320–2560, sektioner, interaktioner og gengivelser fra Shopify |
| `tools/` | Preview-renderer, QA-scripts (Playwright), skabelongenerator og annoncebygger |

## Kommandoer

```bash
cd tools && npm install                 # liquidjs (Playwright er forudinstalleret i miljøet)
node render-preview.mjs                 # gengiv preview/ fra shopify/
(cd ../preview && python3 -m http.server 8765)
node qa.mjs                             # 9 bredder: overflow, klikflader, H1, JS-fejl + screenshots
node interact.mjs                       # 35 interaktionstest
node ads/build-ads.mjs                  # annoncegrafik og -videoer (kræver ffmpeg)
python3 build-template.py               # genskab templates/page.freelance-autolakerer.json
```
