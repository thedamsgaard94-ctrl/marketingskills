# Rapport – kampagneside "Freelance autolakerer"

*Status pr. 12. december 2026*

## 1. Hvad er leveret

| Del | Status | Placering |
|---|---|---|
| **Kampagneside i Shopify** | **Live siden 12.12.2026.** Temaet *PDParts2022* er publiceret, og siden `/pages/freelance-autolakerer` er synlig. | `shopify/` (kildefiler, identiske med temaet; md5 kontrolleret) |
| **Preview** | Lokal gengivelse af de rigtige Liquid-filer. I Shopify kan siden ses med `theme_screenshot` på `/pages/freelance?view=freelance-autolakerer`; den visning er noindex. | `preview/index.html` (+ `index-success.html`, `index-error.html`) |
| **Medier** | Hero-film 4:5 (13,8 s, uden lyd), plakatbillede, beskæringer fra egne fotos og film. Uploadet til Shopify Files. | `preview/media/` |
| **Annoncevideoer** | 6 s, 3 × 15 s og 30 s i både 9:16 og 4:5. Uden lyd. | `marketing/video/` |
| **Annoncegrafik** | 3 koncepter × 1:1, 4:5, 9:16 og LinkedIn 1200×627 | `marketing/grafik/` |
| **Meta** | 5 koncepter, 5 primære tekster, 10 overskrifter, 5 korte tekster, opsætning | `marketing/meta-annoncer.md` |
| **LinkedIn** | 3 opslag, 3 annoncekoncepter, personligt opslag i jeg-form | `marketing/linkedin.md` |
| **Google Ads** | Struktur, søgeord, negative søgeord, RSA'er (tegn kontrolleret), assets og konverteringer | `marketing/google-ads/` |
| **Måling** | Hændelsesplan og custom pixel (GA4, Google Ads, Meta). Samtykkestyret, ingen PII. | `docs/maaleplan.md`, `marketing/pixel/custom-pixel.js` |
| **A/B-test** | 3 hero-varianter i Theme Editor og via `?v=`, 7 overskrifter, evaluering efter 7/14/30 dage | `docs/ab-test-og-evaluering.md` |
| **Screenshots** | 9 bredder, sektioner, lightbox, fejl, kvittering, mobilbjælke og gengivelser fra Shopify | `screenshots/` |

### Filer i temaet (kun nye filer; ingen eksisterende filer er ændret)

```
layout/pdparts-kampagne.liquid          templates/page.freelance-autolakerer.json
assets/pdparts-fla.css, pdparts-fla.js  snippets/fla-icon, fla-seo, fla-video-src
sections/fla-header, fla-hero, fla-chain, fla-needs, fla-signature, fla-projects,
         fla-sequence, fla-compare, fla-faq, fla-contact, fla-footer
```

Alle klasser er afgrænset under `.fla`. Layoutet bruges kun af den nye skabelon. Webshop, produkter, kurv, checkout og fragt er ikke rørt. `/pages/freelance` er uændret og fungerer som projektarkiv, og den nye side linker til arkivet.

## 2. Testresultater (lab)

Alle tal stammer fra en lokal preview, der serveres af en simpel Python-server uden CDN, komprimering eller HTTP/2. **Det er lab-data og ikke feltdata.** Der findes ingen feltdata endnu, fordi siden ikke er publiceret.

**Lighthouse 12 (lokal preview):**

| Profil | Performance | Tilgængelighed | Best practices | SEO | LCP | CLS | TBT | FCP |
|---|---|---|---|---|---|---|---|---|
| Mobil (Moto G-emulering, 4G-throttling) | 100 | 100 | 96 | 100 | 1,7 s | 0 | 20 ms | 1,4 s |
| Desktop | 100 | 100 | 96 | 100 | 0,4 s | 0,057 | 0 ms | 0,3 s |

Best practices 96 skyldes en 404 på favicon fra den lokale server. På Shopify leverer temaet sit eget favicon. Rapporterne ligger i `docs/lighthouse/`.

INP kan ikke måles i Lighthouse. TBT er en lab-indikator for det. Den reelle INP måles i Shopify › Analytics › Web performance, når der er besøg.

**Responsivitet** (`tools/qa.mjs`, 320/375/390/430/768/1024/1440/1920/2560 px): Ingen vandret scroll ved nogen bredde. Der er én H1, ingen klikflader under 44 px og ingen JavaScript-fejl. Den eneste markering er lysstrålen i kabinelys-sektionen ved ≤1440 px, som ligger inden for `overflow:hidden` og er bevidst.

**Interaktion** (`tools/interact.mjs`): **35/35 bestået**:
- Variant B via `?v=b`, og hero-version og kilde sendes med i formularen.
- Behovsvælgeren og formularen synkroniseres begge veje, og tælleren følger med.
- Før/efter-skyderen virker.
- Lightboxen: åbne, piletaster, Esc og fokus tilbage.
- Validering: fejltekster og fokus på første fejl.
- Honeypot blokerer indsendelse.
- POST indeholder de valgte områder.
- `dataLayer` indeholder hændelser og ingen persondata.
- Kvitteringen vises kun ved succes, og `fla_lead_submitted` udløses kun der.
- Mobilbjælken lader de højre 76+ px være fri til chatknappen og skjules under indtastning.
- Reduced motion: filmen starter ikke, og alt indhold er synligt.
- Uden JavaScript: indholdet er synligt, og formularen bruger native `required`.

**I Shopify:** Siden er gengivet med `theme_screenshot` i 1440 og 390 px med de rigtige medier. Det afslørede to fejl, som er rettet: billedhøjder fra `image_tag` og overløb i kabinelys-sektionen.

## 3. Selvkritik fra tre perspektiver

### Kreativ direktør
- **Stærkt:**
  - Et genkendeligt greb, "kabinevinduet" med orange hjørnemarkeringer, går igen på siden, i annoncerne og i videoerne.
  - Lysrørs-afsløringen over 46V-forskærmen er sidens signatur og bruger et uredigeret foto.
  - Typografien er stor og kantet, og farverne er få.
- **Svagt:**
  - Kildebillederne er små, ca. 760 px brede, fordi mange af dem er udtræk fra eksisterende film. På store skærme og i 9:16-annoncer ses de som bløde.
  - **Anbefaling:** Fotografér næste udlejningsopgave i fuld opløsning, og udskift billederne i Theme Editor.
- Arbejdsforløbet (Porsche 911 med 7 trin) er langt på mobil. Det kan forkortes til 4–5 trin.

### Værkfører / produktionsleder
- **Inden for de første 5 sekunder** svarer H1, brødtekst og faktalinjen på:
  - Hvad: lej en autolakerer
  - Hvor: hos jer, i jeres kabine
  - Hvem: lakerier og skadecentre
  - Hvordan man kommer i kontakt: ring eller forespørg
- Telefonnummeret står i headeren hele tiden.
- **Mangler, som en værkfører vil spørge til:**
  - Geografisk dækningsområde
  - Hvem der kommer ud (navn og et foto af lakereren)
  - Om der faktureres pr. time eller pr. dag

  Ingen af delene er opfundet. Der er bevidst ingen tal, ingen garantier og ingen kundecitater. Tilføj dem selv i Theme Editor, når oplysningerne er klar.
- Jetski-opgaven er tydeligt mærket som kun nedslibning og grunder.

### CRO
- **Positivt:**
  - Kun tre obligatoriske felter: virksomhed, telefon og e-mail.
  - Områdevalget fylder formularen ud.
  - Fejlbeskeder står ved felterne.
  - Kvitteringen vises kun efter bekræftet afsendelse.
  - Den faste bjælke på mobil har to handlinger: ring og forespørg.
- **Risici:**
  - Siden er lang, ca. 15.000 px på mobil. Derfor er CTA'en gentaget i hero, efter problemsektionen, i behovsvælgeren, i lightboxen og i bjælken.
  - Hvis Shopify viser hCaptcha som udfordring, kan det koste indsendelser. Følg `fla_form_start` i forhold til `fla_lead_submitted`.
- **Forslag til næste test:**
  - "Ring op" som primær knap på mobil
  - En kortere formular med e-mail som valgfri
  - Projekter før problemsektionen

## 4. Begrænsninger og åbne punkter

1. **Publiceret 12.12.2026** efter din godkendelse. Kontrolleret live: siden, forsiden og kurven svarer HTTP 200. Siden har korrekt title, canonical og FAQ-data og ingen noindex. Alle 76 billeder har alt-tekst. Efter udgivelsen fandt Lighthouse billeder uden alt-tekst på projektkortene. Det er rettet med en fallback til projektets titel og publiceret.
   - **Lighthouse mod live-URL (lab):** mobil 88/95/96/92 og desktop 96/95/96/92 (Perf/A11y/BP/SEO). Tallene er målt fra et sandkassemiljø, hvor cdn.shopify.com og tredjepartsdomæner var blokeret. De er derfor ikke retvisende; konsolfejlene var netværksblokeringer. Se `docs/lighthouse/live-*`. Brug PageSpeed Insights for rigtige tal.
2. **Ingen feltdata:** Der findes ingen CrUX- eller Shopify Web performance-data endnu. Alle performance-tal er lab-tal fra den lokale preview, og Shopify-hosting med CDN vil give andre tal.
3. **Pixel og tags er ikke installeret.** Custom pixlen skal indsættes manuelt med jeres GA4-, Google Ads- og Meta-ID'er. Der findes ingen konverteringer i annonceplatformene endnu.
4. **Ingen annoncer oprettet og ingen penge brugt.** Alt i `marketing/` er klar til opsætning efter din godkendelse.
5. **Kontaktformularen** bruger Shopifys `contact`-formular. Henvendelser går til butikkens kontakt-e-mail (Indstillinger › Butiksoplysninger). Shopify kan vise hCaptcha. **Testet og virker (12.12.2026):** Henvendelser går til butikkens afsender-e-mail info@pdparts.dk. Den videresendes hos DanDomain til ejerens egen indbakke. Hvis afsender-e-mailen ændres i Shopify, skal denne kæde tjekkes igen.
6. **E-mail på siden:** Feltet i *Kampagne: kontakt* er tomt med vilje. Udfyld det i Theme Editor, hvis en e-mailadresse skal vises.
7. **Musik:** Der var ingen kommercielt licenseret musik i materialet, så alle videoer er uden lyd.
8. **Billedkvalitet:** Se kreativ direktør ovenfor. Der er ikke opskaleret med AI og ikke retoucheret.
9. **Jetski:** Der findes ingen billeder af en færdig lakering, og siden viser kun nedslibning og grå grunder.
10. **Alternativ visning:** `/pages/freelance?view=freelance-autolakerer` gengiver kampagnen med noindex. Den bruges kun til preview.
11. **OG-billede:** Uploadet 12.12.2026. `marketing/grafik/pdparts-fla-A-akut-linkedin-1200x627.jpg` ligger i Files som `pdparts-fla-og.jpg` (1200×627, med alt-tekst). Siden bruger det nu som og:image, og det er kontrolleret live.

## 4b. Tilføjet efter lancering

- **Sektion 07 · Hvem kommer ud til jer** (`sections/fla-about.liquid`), publiceret 12.12.2026. Personlig præsentation af Patrick Damsgaard med portræt, tekst i jeg-form og fakta om uddannelse, laksystemer, område og sprog. Alle oplysninger kommer fra ejeren selv. På portrættet er den sorte kant fjernet, og der er lagt et diskret PDParts-tryk på t-shirten efter ejerens ønske. Ansigt og baggrund er uændrede. Billedet ligger i Files som `pdparts-fla-patrick.jpg`. FAQ og kontakt er omnummereret til 08 og 09.
- **Hovedmenu (12.12.2026):** Menupunktet "Freelance" peger nu på `/pages/freelance-autolakerer` i stedet for `/pages/freelance`. Det er gjort efter ejerens ønske. Kun det ene punkt er ændret, og alle 155 menupunkter er kontrolleret bagefter. Den gamle side `/pages/freelance` findes stadig, og projektarkivet linker fortsat til den. (Se næste punkt: arkivet er nu skjult og omdirigeret.)
- **Én landingsside med fold-ud-menuer (12.12.2026):** Efter ejerens ønske er der nu kun én side om freelance-autolakering.
  - **Fold-ud:** Sektionerne 01–08 vises som fold-ud-overskrifter. Man trykker på overskriften (eller +-ikonet), og indholdet folder ud. Hero, kontakt og formular er altid åbne.
  - **Teknik:** Snippets `fla-fold-open` og `fla-fold-close` bruger `<details>`/`<summary>`. Indholdet ligger stadig i HTML'en, så det kan læses af søgemaskiner og fungerer uden JavaScript.
  - **Ankerlinks:** Links som `#fla-projekter` og `#fla-om` åbner automatisk den rigtige sektion, også fra annoncelinks.
  - **Måling:** Hændelsen `fla_fold_open` sendes med sektionens id, uden personoplysninger.
  - **Projektlinks:** Projektkort, lightbox, footer og brødkrumme linker ikke længere til de gamle projektsider.
  - **Andre links i temaet:** Genvejen i headeren og forsidekortet peger nu på landingssiden.
  - **Gamle sider:** De 13 synlige freelancesider (`/pages/freelance` og `/pages/freelance-…`) er skjulte, så de ikke længere er offentlige. Alle 16 gamle adresser har fået en 301-omdirigering til `/pages/freelance-autolakerer`.

## 5. Sådan går siden live

1. ~~Publicér temaversionen.~~ Udført 12.12.2026.
2. ~~Sæt siden til Synlig.~~ Udført 12.12.2026.
3. Rediger fremover i Theme Editor: Online Store › Temaer › *PDParts2022* › Tilpas › Sider › *page.freelance-autolakerer*.
4. ~~Send en testforespørgsel.~~ Udført 12.12.2026. Mailen skal indeholde Henvendelse, Hero-version, Kilde og de valgte opgavetyper.
5. Indsæt custom pixlen (se `docs/maaleplan.md`), og test hændelserne.
6. Opret annoncer efter `marketing/`. Sæt budget først, når du har besluttet det.
