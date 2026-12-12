// PDParts · Freelance autolakerer · Shopify Customer Events "Custom pixel"
// Indsættes i Shopify admin › Indstillinger › Kundehændelser › Tilføj tilpasset pixel.
// Sæt "Tilladelse" til: Marketing + Analyse (pixlen kører så kun med samtykke)
// og "Datasalg" til: "Kvalificerer som datasalg" efter jeres privatlivspolitik.
//
// Pixlen lytter KUN på kampagnesidens egne hændelser (fla_*), som siden sender med
// Shopify.analytics.publish. Hændelserne indeholder aldrig formularfelter (navn, telefon,
// e-mail, virksomhed, bemærkninger) – kun hændelsesnavn og ikke-personlige parametre.
//
// Udfyld ID'erne herunder. Tomme ID'er betyder, at platformen springes over.
const GA4_ID = '';             // fx 'G-XXXXXXXXXX'
const ADS_ID = '';             // fx 'AW-1234567890'
const ADS_LEAD_LABEL = '';     // konverteringslabel for "Forespørgsel sendt"
const ADS_CALL_LABEL = '';     // konverteringslabel for "Klik på telefonnummer" (sekundær)
const META_PIXEL_ID = '';      // fx '1234567890123456' – udelad, hvis Facebook & Instagram-appen allerede sender

const ALLOWED = ['page', 'hero_variant', 'location', 'cta', 'area', 'selected', 'source', 'form', 'video', 'project', 'compare', 'question', 'method'];
function clean(d) {
  const o = {};
  for (const k of ALLOWED) if (d && d[k] !== undefined && d[k] !== null) o[k] = String(d[k]).slice(0, 60);
  return o;
}

// --- GA4 + Google Ads (gtag) ---
if (GA4_ID || ADS_ID) {
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + (GA4_ID || ADS_ID);
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  gtag('js', new Date());
  if (GA4_ID) gtag('config', GA4_ID, { send_page_view: false });
  if (ADS_ID) gtag('config', ADS_ID);
}

// --- Meta pixel ---
if (META_PIXEL_ID) {
  !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', META_PIXEL_ID); // ingen advanced matching
}

const EVENTS = ['fla_phone_click', 'fla_contact_click', 'fla_cta_click', 'fla_area_select', 'fla_form_start', 'fla_form_error',
  'fla_lead_submitted', 'fla_video_play', 'fla_project_view', 'fla_compare_interact', 'fla_faq_open'];

EVENTS.forEach((name) => {
  analytics.subscribe(name, (event) => {
    const p = clean(event.customData);
    // kampagnekilde (utm) fra sidens URL – ingen personoplysninger
    try {
      const u = new URL(event.context.document.location.href);
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach((k) => { const v = u.searchParams.get(k); if (v) p[k] = v.slice(0, 60); });
    } catch (e) {}

    if (window.gtag && GA4_ID) gtag('event', name, Object.assign({ send_to: GA4_ID }, p));

    if (window.gtag && ADS_ID) {
      if (name === 'fla_lead_submitted' && ADS_LEAD_LABEL) gtag('event', 'conversion', { send_to: ADS_ID + '/' + ADS_LEAD_LABEL });
      if (name === 'fla_phone_click' && ADS_CALL_LABEL) gtag('event', 'conversion', { send_to: ADS_ID + '/' + ADS_CALL_LABEL });
    }

    if (window.fbq && META_PIXEL_ID) {
      if (name === 'fla_lead_submitted') fbq('track', 'Lead', { content_name: 'freelance-autolakerer', hero_variant: p.hero_variant });
      else if (name === 'fla_phone_click') fbq('track', 'Contact', { content_name: 'freelance-autolakerer', method: 'phone' });
      else fbq('trackCustom', name, p);
    }
  });
});

// Sidevisning på kampagnesiden (til GA4 og Meta)
analytics.subscribe('page_viewed', (event) => {
  const href = event.context.document.location.href;
  if (href.indexOf('/pages/freelance-autolakerer') === -1) return;
  if (window.gtag && GA4_ID) gtag('event', 'page_view', { send_to: GA4_ID, page_location: href.split('#')[0], page_title: event.context.document.title });
  if (window.fbq && META_PIXEL_ID) fbq('track', 'PageView');
});
