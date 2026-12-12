# Måleplan – /pages/freelance-autolakerer

## Princip

- Siden sender **hændelser**, aldrig formularindhold. Navn, telefon, e-mail, virksomhed og bemærkninger forlader kun browseren via Shopifys egen kontaktformular, som sender dem til butikkens e-mail.
- Hændelserne sendes to steder hen:
  - `window.dataLayer` (bruges af GTM, hvis det kommer på)
  - `Shopify.analytics.publish` (bruges af Shopify Customer Events / custom pixel)
- Annonceplatforme (GA4, Google Ads, Meta) modtager hændelserne via custom pixlen `marketing/pixel/custom-pixel.js`. Den kører kun med samtykke (Marketing + Analyse).
- Der er ingen Enhanced Conversions, ingen advanced matching og ingen leadformularer på platformene.

## Hændelser

| Hændelse | Udløses når | Parametre | Bruges som |
|---|---|---|---|
| `fla_phone_click` | Klik på et `tel:`-link | `location` (header, hero, kontakt, kvittering, mobilbjaelke) | Sekundær konvertering (Ads), Meta `Contact` |
| `fla_contact_click` | Klik på et `mailto:`-link (kun når e-mail er sat i Theme Editor) | `method`, `location` | Observation |
| `fla_cta_click` | Klik på CTA'er med `data-fla-cta` | `cta` (hero_forespoerg, header, chain_kapacitet, behov_send, lightbox_forespoerg, mobilbjaelke, hero_projekter) | CTA-analyse |
| `fla_area_select` | Valg eller fravalg af et område i behovsvælgeren eller formularen | `area`, `selected`, `source` (vaelger/formular) | Indsigt i efterspørgsel |
| `fla_form_start` | Første fokus i formularen | `form` | Tragt |
| `fla_form_error` | Indsendelse blokeret af validering | `form` | Tragt / UX-fejl |
| `fla_lead_submitted` | Kvitteringen vises **efter** Shopify har bekræftet afsendelsen (`form.posted_successfully?`), én gang pr. session | `form`, `source` (kampagne/direkte) | **Primær konvertering** (GA4 key event, Ads, Meta `Lead`) |
| `fla_video_play` | Afspilning af en projektfilm i lightboxen | `video`, `location` | Engagement |
| `fla_project_view` | Lightbox åbnet | `project` | Engagement |
| `fla_compare_interact` | Første træk i før/efter-skyderen | `compare` | Engagement |
| `fla_faq_open` | Et spørgsmål foldes ud | `question` (nummer) | Indsigt |

Alle hændelser har desuden `page: freelance-autolakerer` og `hero_variant` (A/B/C).

## Kampagnekilde og hero-version i selve forespørgslen

Formularen sender to skjulte felter med i mailen:
- **Hero-version** (A/B/C)
- **Kilde**: utm source/medium/campaign/content/term, `gclid`/`fbclid` som flag (ikke værdien) eller henvisende domæne.

Leads kan derfor tilskrives kampagne og variant direkte fra indbakken, også når cookies er afvist. Det er den mest pålidelige kilde til lead-tal.

## Opsætning (manuelle trin; intet er installeret)

1. **GA4:** Opret en property, hvis der ikke findes en, og indsæt `G-…` i `GA4_ID` i custom pixlen. Markér `fla_lead_submitted` som *key event*. Registrér `hero_variant`, `area`, `cta` og `location` som custom dimensions.
2. **Google Ads:** Opret konverteringshandlingerne "Forespørgsel sendt" (primær) og "Klik på telefonnummer" (sekundær) af typen *Website – manuel med kode*. Indsæt `AW-…` og labels i pixlen. Opret også "Opkald fra annoncer" via opkaldsassetten.
3. **Meta:** Hvis Facebook & Instagram-appen allerede er installeret med pixel, så lad `META_PIXEL_ID` stå tom og send i stedet `Lead` via appens egne indstillinger. Ellers indsæt pixel-ID'et. Advanced matching skal være slået fra.
4. **Shopify:** Gå til Indstillinger › Kundehændelser › Tilføj tilpasset pixel, indsæt koden, sæt tilladelsen til Marketing + Analyse, og tryk *Forbind*.
5. **Test:** Åbn siden med `?utm_source=test`, klik på telefon, vælg et område og send en testforespørgsel. Kontrollér:
   - Shopify Kundehændelser › "Test"
   - GA4 DebugView
   - Ads Tag Assistant
   - Meta Events Manager › Test events
   - at mailen indeholder Hero-version og Kilde

## Lab-data og feltdata

- **Lab** (Lighthouse og Playwright på en lokal preview, se `docs/RAPPORT.md`): mål på en lokal server uden CDN. Det er ikke det samme som brugeroplevelsen i drift.
- **Felt** (rigtige besøgende): findes endnu ikke, fordi siden ikke er publiceret. Når siden har trafik:
  - Shopify Admin › Analytics › Web performance (LCP, INP, CLS fra rigtige besøg)
  - Chrome UX Report / PageSpeed Insights, når der er nok trafik (CrUX kræver en minimumsmængde)

  Rapportér felt og lab hver for sig.
