// Bygger annoncegrafik og annoncevideoer til kampagnen "Freelance autolakerer".
// Kun eget materiale: hero-filmen og billeder fra PDParts' egne opgaver (preview/media).
// Ingen musik, ingen genererede billeder, ingen redigering af lakresultatet (kun beskæring,
// skalering og langsom zoom).
//
//   node tools/ads/build-ads.mjs            -> grafik + videoer
//   node tools/ads/build-ads.mjs grafik     -> kun grafik
//   node tools/ads/build-ads.mjs video      -> kun videoer
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('/opt/node-tools/node_modules/playwright')); }

const HERE = path.dirname(url.fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..');
const MEDIA = path.join(ROOT, 'preview', 'media');
const FONTS = path.join(ROOT, 'preview', 'fonts');
const OUT = path.join(ROOT, 'marketing');
const TMP = path.join(ROOT, 'tools', 'ads', '.tmp');
const mode = process.argv[2] || 'alle';
fs.mkdirSync(TMP, { recursive: true });

const PHONE = '+45 52 90 73 67';
const URLTXT = 'pdparts.dk/pages/freelance-autolakerer';
const m = (f) => url.pathToFileURL(path.join(MEDIA, f)).href;

const CSS = (W, H) => `
@font-face{font-family:A;src:url(${url.pathToFileURL(path.join(FONTS, 'archivo_n8.woff2')).href});font-weight:800}
@font-face{font-family:I;src:url(${url.pathToFileURL(path.join(FONTS, 'inter_n4.woff2')).href});font-weight:400}
@font-face{font-family:I;src:url(${url.pathToFileURL(path.join(FONTS, 'inter_n6.woff2')).href});font-weight:600}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:transparent;color:#ece8e0;font-family:I,sans-serif;-webkit-font-smoothing:antialiased}
.abs{position:absolute}
.d{font-family:A;font-weight:800;text-transform:uppercase;letter-spacing:-.025em;line-height:.9}
.o{color:#f58220}
.out{color:transparent;-webkit-text-stroke:2.5px #ece8e0}
.ref{font-family:"DejaVu Sans Mono",monospace;text-transform:uppercase;letter-spacing:.14em;display:flex;align-items:center;gap:18px;color:#b9b6af}
.ref:before{content:"";width:48px;height:3px;background:#f58220;flex:none}
.logo{font-family:A;font-weight:800;letter-spacing:-.02em}
.logo span{color:#f58220}
.mono{font-family:"DejaVu Sans Mono",monospace;text-transform:uppercase;letter-spacing:.12em}
.btn{display:inline-flex;align-items:center;gap:18px;background:#f58220;color:#101820;font-family:A;font-weight:800;text-transform:uppercase;letter-spacing:.05em;border-radius:3px}
.ghost{display:inline-flex;align-items:center;gap:16px;border:2px solid rgba(236,232,224,.3);font-family:A;font-weight:800;text-transform:uppercase;letter-spacing:.05em;border-radius:3px}
.ticks i{position:absolute;width:30px;height:30px;border:0 solid #f58220}
.ticks i:nth-child(1){left:0;top:0;border-left-width:3px;border-top-width:3px}
.ticks i:nth-child(2){right:0;top:0;border-right-width:3px;border-top-width:3px}
.ticks i:nth-child(3){left:0;bottom:0;border-left-width:3px;border-bottom-width:3px}
.ticks i:nth-child(4){right:0;bottom:0;border-right-width:3px;border-bottom-width:3px}
.cover{width:100%;height:100%;object-fit:cover;display:block}
.fit{white-space:nowrap;overflow:hidden}
`;
const PH_ICON = (s, c = 'currentColor') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.8"><path d="M5 3.5h3.2l1.6 4.2-2.1 1.4a11 11 0 0 0 7.2 7.2l1.4-2.1 4.2 1.6V19a1.5 1.5 0 0 1-1.5 1.5A16 16 0 0 1 3.5 5 1.5 1.5 0 0 1 5 3.5Z"/></svg>`;

let browser;
async function render(html, W, H, file, transparent = true) {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const tmpHtml = path.join(TMP, 'render.html');
  fs.writeFileSync(tmpHtml, `<!doctype html><html><head><meta charset="utf-8"><style>${CSS(W, H)}</style></head><body>${html}</body></html>`);
  await page.goto(url.pathToFileURL(tmpHtml).href, { waitUntil: 'load' });
  await page.evaluate(async () => {
    await document.fonts.ready;
    // overskrifter med .fit krympes, til den længste linje kan være i boksen
    document.querySelectorAll('.fit').forEach((el) => {
      let s = parseFloat(getComputedStyle(el).fontSize);
      while (el.scrollWidth > el.clientWidth + 1 && s > 20) { s -= 2; el.style.fontSize = s + 'px'; }
    });
  });
  await page.screenshot({ path: file, omitBackground: transparent, type: 'png' });
  await page.close();
}

/* =========================================================================
   GRAFIK: 3 koncepter (A akut, B faglig kvalitet, C fleksibel kapacitet)
   i 1:1, 4:5, 9:16 og LinkedIn 1200×627
   ========================================================================= */
const CONCEPTS = [
  { id: 'A-akut', img: 'pdparts-fla-hero-poster.webp', pos: '50% 40%', ref: 'Udlejning af autolakerer',
    l1: 'Mangler I en', l2: 'autolakerer?', sub: 'Vi arbejder i jeres lakafdeling – med jeres kabine, materialer og laksystem.',
    cap: 'Ford Mustang · rød højglans', cta: 'Forespørg på en periode' },
  { id: 'B-kvalitet', img: 'pdparts-fla-udl-46v-faerdig.webp', pos: '62% 50%', ref: 'Udlejningsopgave · 3-lagslakering',
    l1: 'Tre lag.', l2: '46V.', outline: true, sub: 'Soul Red Crystal Metallic lakeret i kundens kabine – grundfarve, farvelag og klarlak.',
    cap: 'Forskærm · Soul Red Crystal Metallic 46V', cta: 'Se opgaverne' },
  { id: 'C-kapacitet', img: 'pdparts-fla-udl-vw-afdaekket.webp', pos: '55% 50%', ref: 'Ekstra kapacitet i lakafdelingen',
    l1: 'Hold kabineplanen', l2: 'kørende.', sub: 'Lej en autolakerer til det led, der mangler folk – i dage, uger eller længere perioder.',
    cap: 'Udlejningsopgave · VW afdækket', cta: 'Forespørg på en periode' },
];

function graphic(c, W, H) {
  const k = Math.min(W, H) / 1080;         // skala
  const pad = Math.round(64 * k);
  const tall = H / W > 1.5, wide = W / H > 1.5;
  const big = Math.round((wide ? 92 : tall ? 120 : H > W ? 112 : 104) * k * (c.l1.length > 14 ? 0.82 : 1));
  const head = `
    <div class="abs" style="left:${pad}px;right:${pad}px;top:${pad}px;display:flex;justify-content:space-between;align-items:center">
      <div class="logo" style="font-size:${Math.round(44 * k)}px">PD<span>Parts</span></div>
      <div class="mono" style="font-size:${Math.round(20 * k)}px;color:#b9b6af">Freelance autolakerer</div>
    </div>`;
  const textBlock = (maxW) => `
      <div class="ref" style="font-size:${Math.round(22 * k)}px;margin-bottom:${Math.round(26 * k)}px">${c.ref}</div>
      <div class="d fit" style="font-size:${big}px;max-width:${maxW}px">${c.l1}<br><span class="${c.outline ? 'out' : 'o'}">${c.l2}</span></div>
      <p style="font-size:${Math.round(30 * k)}px;line-height:1.4;color:#d9d5cd;margin-top:${Math.round(26 * k)}px;max-width:${Math.round(860 * k)}px">${c.sub}</p>`;
  const foot = (y) => `
    <div class="abs" style="left:${pad}px;right:${pad}px;${y};display:flex;gap:${Math.round(16 * k)}px;align-items:center;flex-wrap:wrap">
      <span class="btn" style="font-size:${Math.round(26 * k)}px;padding:${Math.round(22 * k)}px ${Math.round(30 * k)}px">${c.cta} →</span>
      <span class="ghost" style="font-size:${Math.round(26 * k)}px;padding:${Math.round(20 * k)}px ${Math.round(26 * k)}px">${PH_ICON(Math.round(26 * k), '#f58220')} ${PHONE}</span>
    </div>`;
  if (wide) {
    // LinkedIn 1200×627: billede til højre i "kabinevindue", tekst til venstre
    const iw = Math.round(W * 0.42);
    return `<div class="abs" style="inset:0;background:#0c1015"></div>
      <div class="abs" style="right:${pad}px;top:${pad}px;bottom:${pad}px;width:${iw}px"><img class="cover" src="${m(c.img)}" style="object-position:${c.pos}">
        <div class="abs ticks" style="inset:-12px"><i></i><i></i><i></i><i></i></div>
        <div class="abs mono" style="left:14px;bottom:12px;font-size:13px;background:rgba(7,9,12,.7);padding:6px 9px">${c.cap}</div></div>
      <div class="abs" style="left:${pad}px;top:${pad}px;width:${W - iw - pad * 3}px">
        <div class="logo" style="font-size:30px;margin-bottom:34px">PD<span>Parts</span></div>
        <div class="ref" style="font-size:15px;margin-bottom:20px">${c.ref}</div>
        <div class="d fit" style="font-size:${c.l1.length > 14 ? 64 : 76}px">${c.l1}<br><span class="${c.outline ? 'out' : 'o'}">${c.l2}</span></div>
        <p style="font-size:20px;line-height:1.45;color:#d9d5cd;margin-top:22px">${c.sub}</p>
        <div style="display:flex;gap:12px;margin-top:28px;align-items:center">
          <span class="btn" style="font-size:16px;padding:15px 20px">${c.cta} →</span>
          <span class="ghost" style="font-size:16px;padding:13px 16px">${PH_ICON(18, '#f58220')} ${PHONE}</span></div>
      </div>`;
  }
  return `<div class="abs" style="inset:0;background:#07090c"></div>
    <img class="abs cover" src="${m(c.img)}" style="inset:0;object-position:${c.pos}">
    <div class="abs" style="inset:0;background:linear-gradient(180deg,rgba(7,9,12,.88) 0%,rgba(7,9,12,.35) 22%,rgba(7,9,12,0) 38%,rgba(7,9,12,.35) 52%,rgba(7,9,12,.92) 76%,#07090c 100%)"></div>
    ${head}
    <div class="abs mono" style="right:${pad}px;top:${Math.round(H * 0.42)}px;font-size:${Math.round(17 * k)}px;background:rgba(7,9,12,.66);padding:${Math.round(8 * k)}px ${Math.round(11 * k)}px">${c.cap}</div>
    <div class="abs" style="left:${pad}px;right:${pad}px;bottom:${Math.round((tall ? 330 : 150) * k)}px">${textBlock(W - pad * 2)}</div>
    ${foot(`bottom:${Math.round((tall ? 210 : 56) * k)}px`)}`;
}

async function buildGraphics() {
  const dir = path.join(OUT, 'grafik');
  fs.mkdirSync(dir, { recursive: true });
  const sizes = [['1x1', 1080, 1080], ['4x5', 1080, 1350], ['9x16', 1080, 1920], ['linkedin-1200x627', 1200, 627]];
  for (const c of CONCEPTS) for (const [n, W, H] of sizes) {
    const png = path.join(TMP, `g-${c.id}-${n}.png`);
    await render(graphic(c, W, H), W, H, png, false);
    const jpg = path.join(dir, `pdparts-fla-${c.id}-${n}.jpg`);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', png, '-q:v', '2', jpg]);
    console.log('grafik', path.relative(ROOT, jpg));
  }
}

/* =========================================================================
   VIDEO: 6 s, 3×15 s, 30 s – i 9:16 og 4:5. Ingen lyd.
   Mediesporet (1080×1350) deles af begge formater.
   ========================================================================= */
const HERO = path.join(MEDIA, 'pdparts-fla-hero-4x5.mp4');
// klip i hero-filmen (sekunder)
const H = { mustang: [0, 1.9], mr2: [1.9, 1.9], porsche: [3.8, 1.9], karosseri: [5.7, 1.9], datsun: [7.6, 1.9], v46: [9.5, 1.9], gm: [11.4, 2.3] };
const hero = (k, d) => ({ t: 'hero', a: H[k][0], d: d ?? H[k][1] });
const still = (f, d, pos = 'center') => ({ t: 'still', f, d, pos });

const VIDEOS = [
  { id: '06s-bumper-46v', segs: [hero('v46', 1.9), still('pdparts-fla-udl-46v-faerdig.webp', 1.6), still('pdparts-fla-udl-46v-kofanger.webp', 2.5)],
    ov: [
      { a: 0.2, b: 3.4, k: 'hook', ref: '3-lagslakering · 46V', l: ['Tre lag.'], em: '46V.', outline: true },
      { a: 3.5, b: 6.0, k: 'end', l1: 'Lej en', l2: 'autolakerer.' },
    ] },
  { id: '15s-A-akut', segs: [hero('mustang'), hero('mr2'), hero('porsche'), hero('karosseri'), hero('datsun'), hero('v46'), still('pdparts-fla-udl-46v-faerdig.webp', 3.6)],
    ov: [
      { a: 0.2, b: 3.6, k: 'hook', ref: 'Udlejning af autolakerer', l: ['Mangler I en'], em: 'autolakerer?' },
      { a: 3.8, b: 7.4, k: 'say', ref: 'Hos jer', l: ['Jeres kabine.', 'Jeres laksystem.'] },
      { a: 7.6, b: 11.2, k: 'say', ref: 'Hele opgaven eller ét led', l: ['Forarbejde,', 'grunder, kabine.'] },
      { a: 11.4, b: 15.0, k: 'end', l1: 'Ring og hør,', l2: 'om vi kan.' },
    ] },
  { id: '15s-B-kvalitet', segs: [still('pdparts-fla-datsun-nedslibning.webp', 2.6), still('pdparts-fla-mustang-foer.webp', 2.0), still('pdparts-fla-mustang-efter.webp', 2.0), still('pdparts-freelance-911-07.webp', 2.0), hero('v46', 1.9), still('pdparts-fla-udl-46v-faerdig.webp', 4.5)],
    ov: [
      { a: 0.2, b: 2.6, k: 'hook', ref: 'Fra forarbejde til klarlak', l: ['Underlaget'], em: 'bestemmer.' },
      { a: 2.6, b: 4.6, k: 'step', no: '01', label: 'Epoxygrunder + pletspartel', cap: 'Ford Mustang · bagskærm' },
      { a: 4.6, b: 6.6, k: 'step', no: '02', label: 'Spartel til profilslibning', cap: 'Ford Mustang · bagskærm' },
      { a: 6.6, b: 8.6, k: 'step', no: '03', label: 'Grundet karrosseri', cap: 'Porsche 911' },
      { a: 8.6, b: 10.5, k: 'step', no: '04', label: '3-lag · 46V', cap: 'Udlejningsopgave · forskærm' },
      { a: 11.0, b: 15.0, k: 'end', l1: 'Lej en', l2: 'autolakerer.' },
    ] },
  { id: '15s-C-kapacitet', segs: [hero('mr2'), still('pdparts-fla-udl-vw-afdaekket.webp', 2.4), hero('karosseri'), still('pdparts-fla-udl-stationcar.webp', 2.4, '50% 40%'), hero('gm', 2.3), still('pdparts-fla-udl-metalramme.webp', 4.1, '50% 45%')],
    ov: [
      { a: 0.2, b: 3.8, k: 'hook', ref: 'Ekstra kapacitet', l: ['Kabinen er klar.'], em: 'Forarbejdet er ikke.' },
      { a: 4.0, b: 7.6, k: 'say', ref: 'Udlejning af autolakerer', l: ['Lej folk til', 'det led, der mangler.'] },
      { a: 7.8, b: 10.9, k: 'say', ref: 'Periode efter behov', l: ['Dage, uger', 'eller længere.'] },
      { a: 11.0, b: 15.0, k: 'end', l1: 'Hold kabineplanen', l2: 'kørende.' },
    ] },
  { id: '30s-overblik', segs: [hero('mustang'), hero('porsche'), hero('v46'), still('pdparts-fla-datsun-nedslibning.webp', 3.0), still('pdparts-fla-mustang-efter.webp', 3.0), still('pdparts-freelance-911-07.webp', 3.0), still('pdparts-fla-udl-vw-afdaekket.webp', 3.0), hero('v46', 1.9), still('pdparts-fla-udl-46v-faerdig.webp', 2.3), still('pdparts-fla-gm-perlemor.webp', 2.4, '50% 40%'), still('pdparts-fla-udl-46v-kofanger.webp', 5.7)],
    ov: [
      { a: 0.2, b: 3.2, k: 'hook', ref: 'Udlejning af autolakerer', l: ['Mangler I en'], em: 'autolakerer?' },
      { a: 3.3, b: 5.7, k: 'say', ref: 'Hos jer', l: ['Vi arbejder i', 'jeres lakafdeling.'] },
      { a: 5.7, b: 8.7, k: 'step', no: '01', label: 'Forarbejde', cap: 'Datsun Z · nedslibning' },
      { a: 8.7, b: 11.7, k: 'step', no: '02', label: 'Spartel og slibning', cap: 'Ford Mustang · bagskærm' },
      { a: 11.7, b: 14.7, k: 'step', no: '03', label: 'Grunder og fylder', cap: 'Porsche 911' },
      { a: 14.7, b: 17.7, k: 'step', no: '04', label: 'Afdækning', cap: 'Udlejningsopgave · VW' },
      { a: 17.7, b: 21.9, k: 'step', no: '05', label: 'Kabine · 3-lag 46V', cap: 'Udlejningsopgave · forskærm' },
      { a: 22.0, b: 25.4, k: 'say', ref: 'Kort eller lang periode', l: ['Dage, uger', 'eller længere.'] },
      { a: 25.5, b: 30.0, k: 'end', l1: 'Lej en', l2: 'autolakerer.' },
    ] },
];

// Overlay-tekst til et tidsvindue. fmt: '9x16' (media-vindue y=285..1635) eller '4x5'.
function overlay(o, fmt) {
  const W = 1080, Hh = fmt === '9x16' ? 1920 : 1350, top = fmt === '9x16' ? 285 : 0;
  if (o.k === 'end') {
    return `<div class="abs" style="inset:0;background:#07090c"></div>
      <div class="abs" style="left:72px;right:72px;top:${fmt === '9x16' ? 430 : 150}px">
        <div class="logo" style="font-size:56px;margin-bottom:70px">PD<span>Parts</span></div>
        <div class="ref" style="font-size:24px;margin-bottom:30px">Udlejning af autolakerer</div>
        <div class="d fit" style="font-size:${o.l1.length > 14 ? 104 : 128}px">${o.l1}<br><span class="o">${o.l2}</span></div>
        <p style="font-size:32px;line-height:1.4;color:#d9d5cd;margin-top:34px;max-width:880px">Til lakerier, skadecentre og karrosseriværksteder. Arbejdet foregår i jeres lakafdeling.</p>
        <div style="margin-top:54px"><span class="btn" style="font-size:40px;padding:30px 38px">${PH_ICON(40, '#101820')} Ring ${PHONE}</span></div>
        <p class="mono" style="font-size:22px;color:#b9b6af;margin-top:34px">${URLTXT}</p>
      </div>`;
  }
  const grad = `<div class="abs" style="left:0;right:0;top:${top}px;height:760px;background:linear-gradient(180deg,rgba(7,9,12,.9) 0%,rgba(7,9,12,.6) 45%,rgba(7,9,12,0) 100%)"></div>`;
  const x = 64, y = top + 64;
  if (o.k === 'step') {
    return `${grad}<div class="abs" style="left:${x}px;right:${x}px;top:${y}px">
      <div class="mono" style="font-size:26px;color:#f58220;margin-bottom:16px">${o.no} · Arbejdstrin</div>
      <div class="d fit" style="font-size:84px;line-height:.95">${o.label}</div></div>
      <div class="abs mono" style="left:${x}px;top:${top + 1350 - 86}px;font-size:20px;background:rgba(7,9,12,.7);padding:9px 13px">${o.cap}</div>`;
  }
  const size = o.k === 'hook' ? 128 : 96;
  const lines = o.l.map((s) => `<span>${s}</span>`).join('<br>');
  const em = o.em ? `<br><span class="${o.outline ? 'out' : 'o'}">${o.em}</span>` : '';
  return `${grad}<div class="abs" style="left:${x}px;right:${x}px;top:${y}px">
    <div class="ref" style="font-size:24px;margin-bottom:28px">${o.ref}</div>
    <div class="d fit" style="font-size:${o.em && o.em.length > 14 ? Math.round(size * 0.72) : size}px">${lines}${em}</div></div>`;
}

// Fast ramme for 9:16: logo øverst, kabinevindue-markering og telefon nederst.
function chrome916() {
  return `<div class="abs" style="left:64px;right:64px;top:150px;display:flex;justify-content:space-between;align-items:center">
      <div class="logo" style="font-size:52px">PD<span>Parts</span></div>
      <div class="mono" style="font-size:22px;color:#b9b6af">Freelance autolakerer</div></div>
    <div class="abs ticks" style="left:20px;right:20px;top:265px;height:1390px"><i></i><i></i><i></i><i></i></div>
    <div class="abs" style="left:64px;top:1690px;display:flex;align-items:center;gap:16px;font-family:A;font-weight:800;font-size:40px;letter-spacing:.02em">${PH_ICON(40, '#f58220')} ${PHONE}</div>`;
}

function segFilter(s, i) {
  // Skalér til 1080×1350 (beskæring ved behov); stillbilleder får en langsom zoom på 1.00 → 1.05.
  if (s.t === 'hero') return `[${i}:v]scale=1080:1350:flags=lanczos,fps=30,setsar=1,format=yuv420p[s${i}]`;
  const frames = Math.round(s.d * 30);
  return `[${i}:v]scale=2160:2700:force_original_aspect_ratio=increase:flags=lanczos,crop=2160:2700,` +
    `zoompan=z='1+0.05*on/${frames}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=1080x1350:fps=30,setsar=1,format=yuv420p[s${i}]`;
}

async function buildVideos() {
  const dir = path.join(OUT, 'video');
  fs.mkdirSync(dir, { recursive: true });
  for (const v of VIDEOS) {
    // 1) mediespor
    const args = ['-v', 'error', '-y'];
    v.segs.forEach((s) => {
      if (s.t === 'hero') args.push('-ss', String(s.a), '-t', String(s.d), '-i', HERO);
      else args.push('-i', path.join(MEDIA, s.f)); // ét billede ind; zoompan laver d billeder ud
    });
    const fc = v.segs.map(segFilter).join(';') + ';' + v.segs.map((_, i) => `[s${i}]`).join('') + `concat=n=${v.segs.length}:v=1:a=0[v]`;
    const track = path.join(TMP, `track-${v.id}.mp4`);
    execFileSync('ffmpeg', [...args, '-filter_complex', fc, '-map', '[v]', '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-an', track]);
    const total = v.segs.reduce((a, s) => a + s.d, 0);

    for (const fmt of ['9x16', '4x5']) {
      const W = 1080, Hh = fmt === '9x16' ? 1920 : 1350;
      const pngs = [];
      if (fmt === '9x16') { const p = path.join(TMP, `c916.png`); await render(chrome916(), W, Hh, p); pngs.push({ p, a: 0, b: total, chrome: true }); }
      else { const p = path.join(TMP, `c45.png`); await render(`<div class="abs" style="right:40px;bottom:36px" ><div class="logo" style="font-size:40px">PD<span>Parts</span></div></div>`, W, Hh, p); pngs.push({ p, a: 0, b: total, chrome: true }); }
      for (const [i, o] of v.ov.entries()) {
        const p = path.join(TMP, `o-${v.id}-${fmt}-${i}.png`);
        await render(overlay(o, fmt), W, Hh, p);
        pngs.push({ p, a: o.a, b: Math.min(o.b, total) });
      }
      const a2 = ['-v', 'error', '-y', '-i', track];
      pngs.forEach((x) => a2.push('-loop', '1', '-t', String(total), '-i', x.p));
      let f = fmt === '9x16' ? `color=c=0x07090c:s=1080x1920:d=${total}:r=30[bg];[bg][0:v]overlay=0:285[b0]` : `[0:v]null[b0]`;
      pngs.forEach((x, i) => {
        const n = i + 1, fi = 0.25, fo = 0.25;
        const fade = x.chrome ? '' : `,fade=t=in:st=${x.a}:d=${fi}:alpha=1,fade=t=out:st=${(x.b - fo).toFixed(2)}:d=${fo}:alpha=1`;
        f += `;[${n}:v]format=rgba${fade}[p${n}];[b${i}][p${n}]overlay=0:0:enable='between(t,${x.a},${x.b})'[b${n}]`;
      });
      const outFile = path.join(dir, `pdparts-fla-${v.id}-${fmt}.mp4`);
      execFileSync('ffmpeg', [...a2, '-filter_complex', f, '-map', `[b${pngs.length}]`, '-t', String(total), '-r', '30',
        '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-crf', '22', '-preset', 'medium', '-movflags', '+faststart', '-an', outFile]);
      console.log('video', path.relative(ROOT, outFile), total.toFixed(1) + ' s');
    }
  }
}

browser = await chromium.launch();
try {
  if (mode !== 'video') await buildGraphics();
  if (mode !== 'grafik') await buildVideos();
} finally { await browser.close(); }
