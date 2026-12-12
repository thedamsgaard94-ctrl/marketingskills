# A/B-test af hero og evaluering efter 7, 14 og 30 dage

## Overskriftsalternativer (H1)

| # | Overskrift | Vinkel | I temaet |
|---|---|---|---|
| 1 | **Mangler I en autolakerer?** | A – akut | Variant A (standard) |
| 2 | **Dokumenteret håndværk. I jeres kabine.** | B – kvalitet | Variant B |
| 3 | **Hold kabineplanen kørende.** | C – kapacitet | Variant C |
| 4 | Lej en autolakerer til jeres lakafdeling. | A/SEO | Kan sættes ind i A, B eller C i Theme Editor |
| 5 | En autolakerer mere – i jeres kabine, med jeres laksystem. | A/C | – |
| 6 | Fra forarbejde til klarlak. Når I mangler folk. | B/C | – |
| 7 | Ekstra hænder i lakafdelingen. | C | – |

## Sådan styres varianterne

- **Theme Editor:** Gå til sektionen *Kampagne: hero* › "Aktiv hero-variant". Den variant, der vælges her, ser alle besøgende uden parameter. Tekster, overlinje og brødtekst redigeres pr. variant.
- **Pr. annonce:** `?v=a`, `?v=b` eller `?v=c` i annoncelinket viser den variant uanset standardvalget. Varianten gemmes i sessionen. Der er kun én H1 i DOM'en, og canonical-URL'en er uden parameter.
- **Registrering:**
  - Varianten følger med i forespørgslen (feltet "Hero-version").
  - Alle hændelser har `hero_variant`.

## Testdesign

Testen er en **trafikfordelt test via annoncer**: hvert annoncesæt eller hver annoncegruppe linker til én variant.
- **Meta:** A → `?v=a`, B → `?v=b`, C → `?v=c`, samme budget pr. sæt.
- **Google:** Hver annoncegruppe har en variant (se `marketing/google-ads/keywords.csv`).

Shopify har ingen indbygget tilfældig 50/50-fordeling af organisk trafik uden apps. Organiske besøgende ser derfor standardvarianten og indgår **ikke** i sammenligningen.

**Primær KPI:** forespørgsler (`fla_lead_submitted` + opkald) pr. besøg på variant.

**Sekundære KPI'er:**
- Klik på telefonnummer pr. besøg
- Formularstart → forespørgsel (gennemførelsesrate)
- Andel besøg med valg i "Hvor mangler I kapacitet?"
- Scroll til projekter / `fla_project_view`
- Kvalitet: andel forespørgsler, der fører til en reel samtale om en periode. Det registreres manuelt.

## Evaluering

Der er ingen historiske tal for siden. De beslutningsregler, der står nedenfor, er derfor ikke forventede resultater, men kriterier.

**Dag 7 – teknik og retning**
- Tjek at hændelserne kommer ind (GA4, Ads, Meta, Shopify), og at mails har Hero-version og Kilde.
- Tjek søgetermer, og tilføj negative søgeord.
- Tjek fejlrate i formularen (`fla_form_error` i forhold til `fla_form_start`).
- **Ingen vinder kåres.** Ved meget få besøg pr. variant siger forskellene intet.

**Dag 14 – første sammenligning**
- Sammenlign leads og telefonklik pr. besøg pr. variant.
- Stop en variant, hvis den har markant flere besøg end de andre og nul handlinger, mens de andre har handlinger.
- Gennemgå kreativer, og flyt budget fra annoncer med høj pris pr. klik og ingen engagement.

**Dag 30 – beslutning**
- Vælg vinderen som standard i Theme Editor, hvis én variant har både flest leads pr. besøg **og** mindst lige så god lead-kvalitet.
- Er antallet af leads for lavt til at skelne, beholdes A som standard, og testen fortsætter med to varianter.
- Næste test bør gælde formularens længde, rækkefølgen af sektioner eller "Ring op" som primær CTA på mobil.

## Rapportskabelon (pr. evaluering)

| Variant | Besøg | Telefonklik | Formularstart | Forespørgsler | Opkald fra annoncer | Leads i alt | Leads/besøg | Kvalitet (samtaler) |
|---|---|---|---|---|---|---|---|---|
| A | | | | | | | | |
| B | | | | | | | | |
| C | | | | | | | | |

Tallene udfyldes med faktiske data. Der må ikke indsættes estimater.
