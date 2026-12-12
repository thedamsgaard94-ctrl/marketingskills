# Google Ads – struktur til "Freelance autolakerer"

**Status:** kun planlagt. Der er ikke oprettet eller aktiveret noget i Google Ads, og der er ikke brugt penge. Du godkender selv budget og opstart.

## Konto og kampagne

| | |
|---|---|
| **Kampagne** | Freelance autolakerer – Søgning |
| **Type** | Søgning (kun Google Søgning; søgepartnere og Display slået fra) |
| **Lokation** | Danmark, indstillet til "Personer i eller regelmæssigt i" (ikke "interesseret i"). Kan eventuelt indsnævres til en radius fra Randers. |
| **Sprog** | Dansk |
| **Budstrategi** | Start med "Maksimér klik" og et loft på maks. CPC. Skift til "Maksimér konverteringer", når der er registreret nok leads. Undgå tCPA, før der findes reelle konverteringsdata. |
| **Annonceplan** | Hverdage, åbningstid. Opkaldsudvidelsen vises kun, når telefonen passes. |
| **Endelig URL** | `https://pdparts.dk/pages/freelance-autolakerer` med `?v=` pr. annoncegruppe (se `keywords.csv`) |
| **Sporingsskabelon** | `{lpurl}&utm_source=google&utm_medium=cpc&utm_campaign=freelance-autolakerer&utm_term={keyword}&utm_content={creative}`. Auto-tagging (gclid) slået til. |

## Annoncegrupper

| Annoncegruppe | Søgeintention | Hero-variant | Forvalgt område |
|---|---|---|---|
| **Leje af autolakerer** | "leje/udlejning af autolakerer", "indlejet autolakerer" | A | – |
| **Autolakerer vikar** | Akut eller midlertidigt behov | A | `akut` / `ferie` |
| **Ekstra kapacitet lakafdeling** | Bemanding og flaskehals | C | – |
| **Freelance autolakerer** | "freelance autolakerer/sprøjtelakerer" | B | – |

- **Søgeord:** `keywords.csv`. Brug sætnings- og eksakt match. Bredt match bør først bruges, når konverteringssporing kører, og når søgetermerne gennemgås ugentligt.
- **Negative søgeord:** `negative.csv`. Søgeord som "autolakerer" (alene), "lakerer job" og "autolakerer løn" tiltrækker overvejende jobsøgende og privatpersoner. Derfor er de udeladt eller negative.
- **Responsive søgeannoncer (RSA):** `rsa.csv` med 10–15 overskrifter (≤30 tegn) og 3–4 beskrivelser (≤90 tegn) pr. gruppe. Tegnantallet er kontrolleret.

## Assets (udvidelser)

| Type | Indhold |
|---|---|
| **Opkald** | +45 52 90 73 67. Opkald på 60 sek. eller mere tæller som konvertering. |
| **Sitelinks** | 1. "Se dokumenterede opgaver" → `#fla-projekter` · 2. "Hvor mangler I kapacitet?" → `#fla-kapacitet` · 3. "Spørgsmål og svar" → `#fla-faq` · 4. "Alle freelanceprojekter" → `/pages/freelance` |
| **Sitelink-beskrivelser** | 1: "Porsche 911, Mustang, Datsun Z" / "Film og billeder fra egne opgaver" · 2: "Vælg forarbejde, kabine m.m." / "Valget følger med forespørgslen" · 3: "Laksystem, periode og pris" / "Sådan foregår det" · 4: "Arkiv med alle projekter" / "Autolakering og udlejning" |
| **Info** | "Arbejder i jeres kabine" · "Jeres laksystem" · "Forarbejde til klarlak" · "Dage, uger eller længere" |
| **Strukturerede uddrag** (Tjenester) | Forarbejde, Spartling, Grunding og fylder, Afdækning, Kabinearbejde, Skadeslakering, 3-lagsfarver |
| **Billeder** | `../grafik/*-1x1.jpg` og billeder fra projekterne (kun eget materiale) |
| **Firmanavn/logo** | PDParts |
| **Lokation** | Kun hvis Google Business Profile er tilknyttet |

## Konverteringer

| Handling | Kilde | Primær? | Værdi |
|---|---|---|---|
| **Forespørgsel sendt** (`fla_lead_submitted`) | Shopify Customer Events pixel → gtag `conversion` | Ja | Ingen (eller en fast værdi du vælger) |
| **Opkald fra annonce** | Google forwarding-nummer, ≥60 sek. | Ja | Ingen |
| **Klik på telefonnummer på siden** (`fla_phone_click`) | Pixel → gtag `conversion` | Nej (sekundær) | – |
| **Formular påbegyndt** (`fla_form_start`) | Pixel | Nej (kun observation) | – |

Kode og opsætning til konverteringerne står i `../../docs/maaleplan.md` og `../pixel/custom-pixel.js`. Pixlen sender ingen formularfelter (navn, e-mail, telefon) til Google. Enhanced Conversions er derfor bevidst **ikke** slået til.

## Ugentlig drift (forslag)

1. Gennemgå søgetermrapporten, og tilføj negative søgeord, især job, uddannelse og privatkunder.
2. Sammenlign RSA-kombinationer og hero-varianter. Det kræver nok data, før der konkluderes; se `../../docs/ab-test-og-evaluering.md`.
3. Kontrollér, at hver forespørgsel i indbakken har et tilsvarende `fla_lead_submitted`. Feltet "Kilde" i mailen viser `source=google`.
