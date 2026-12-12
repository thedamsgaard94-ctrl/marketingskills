// Renderer de rigtige Shopify Liquid-filer lokalt (liquidjs + stubs for Shopify-filtre),
// så kampagnesiden kan testes med Playwright uden at blive offentliggjort.
// Brug: node tools/render-preview.mjs  →  preview/index.html (+ index-success.html, index-error.html)
import { Liquid, Tag, Hash } from 'liquidjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const THEME = path.join(ROOT, 'shopify');
const OUT = path.join(ROOT, 'preview');
const MEDIA = path.join(OUT, 'media');

// Alt-tekster som i Shopify Files (hentet via Admin API)
const ALT = {
  'pdparts-fla-patrick.jpg': 'Patrick Damsgaard, udlært autolakerer hos PDParts, på et værksted',
  'pdparts-fla-hero-poster.webp': 'Rød højglans med lysrefleksioner fra sprøjtekabinen på Ford Mustang-karrosseridel',
  'pdparts-fla-afrensning.webp': 'Ford Mustang afrenset til bart stål',
  'pdparts-fla-bmw-side.webp': 'BMW i rød højglans fotograferet i dagslys inden slutmontering',
  'pdparts-fla-datsun-groen.webp': 'Mørkegrøn Datsun Z i sprøjtekabinen efter lakering',
  'pdparts-fla-datsun-nedslibning.webp': 'Datsun Z bagskærm under nedslibning omkring tankåbningen',
  'pdparts-fla-gm-perlemor.webp': 'Hvid 3-lags perlemor på karrosseriflade på GM i sprøjtekabinen',
  'pdparts-fla-jetski-grunder.webp': 'Sea-Doo jetski efter nedslibning med grå grunder',
  'pdparts-fla-mustang-efter.webp': 'Ford Mustang bagskærm med påført spartel til profilslibning',
  'pdparts-fla-mustang-foer.webp': 'Ford Mustang bagskærm i epoxygrunder med pletspartel',
  'pdparts-fla-mustang-roed.webp': 'Ford Mustang i rød højglans efter klarlak',
  'pdparts-fla-udl-46v-faerdig.webp': 'Forskærm efter 3-lagslakering i Soul Red Crystal Metallic 46V',
  'pdparts-fla-udl-46v-klargjort.webp': 'Afdækket forskærm klargjort til 3-lagslakering',
  'pdparts-fla-udl-46v-kofanger.webp': 'Afmonteret forkofanger lakeret på stativ i Soul Red Crystal Metallic 46V',
  'pdparts-fla-udl-metalramme.webp': 'Lakeret metalramme med stolper og tværstivere',
  'pdparts-fla-udl-stationcar.webp': 'Hvid stationcar i sprøjtekabinen under lakering af karrosseriside',
  'pdparts-fla-udl-vw-afdaekket.webp': 'Grå Volkswagen afdækket til lakering af højre bagdør og bagskærm',
  'pdparts-fla-udl-vw-farve.webp': 'Grå Volkswagen bagskærm efter farve og klarlak',
  'pdparts-fla-veteran-grundet.webp': 'Klassisk veteranbil med fylder i sprøjtekabinen',
  'pdparts-fla-veteran-sort.webp': 'Klassisk veteranbil lakeret i sort uni',
};
const VIDEO_MAP = {
  'pdparts-fla-hero-4x5.mp4': 'pdparts-fla-hero-4x5.mp4',
  'pdparts-udlejning-46v-16x9.mp4': 'film-udlejning-46v.mp4',
  'pdparts-freelance-porsche-911.mp4': 'film-porsche.mp4',
  'pdparts-freelance-ford-mustang.mp4': 'film-mustang.mp4',
  'pdparts-freelance-datsun-z.mp4': 'film-datsun.mp4',
  'pdparts-freelance-toyota-mr2.mp4': 'film-mr2.mp4',
  'pdparts-freelance-gm-hvid-perlemor.mp4': 'film-gm.mp4',
  'pdparts-freelance-veteranbil.mp4': 'film-veteran.mp4',
  'pdparts-jetski-grunder.mp4': 'film-jetski.mp4',
};

function dims(file) {
  // læs bredde/højde fra WebP-header (VP8/VP8L/VP8X)
  const b = fs.readFileSync(file);
  const t = b.toString('ascii', 12, 16);
  if (t === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (t === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (t === 'VP8L') { const bits = b.readUInt32LE(21); return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1]; }
  return [1000, 750];
}
function imageObj(name) {
  let local = name.replace(/\.jpe?g$/i, '.webp');
  const p = path.join(MEDIA, local);
  if (!fs.existsSync(p)) { console.warn('MANGLER billede:', name); return null; }
  const [w, h] = dims(p);
  return { __img: true, src: 'media/' + local, width: w, height: h, aspect_ratio: w / h, alt: ALT[name] || '' , toString() { return 'media/' + local; } };
}
function videoObj(name) {
  const local = VIDEO_MAP[name];
  if (!local) { console.warn('MANGLER video:', name); return null; }
  return { __video: true, alt: '', sources: [{ format: 'mp4', height: 720, url: 'media/' + local }], preview_image: null };
}
function resolveSetting(v) {
  if (typeof v !== 'string') return v;
  if (v.startsWith('shopify://shop_images/')) return imageObj(v.slice(22));
  if (v.startsWith('shopify://files/videos/')) return videoObj(v.slice(23));
  return v;
}
function schemaOf(src) {
  const m = src.match(/{%\s*schema\s*%}([\s\S]*?){%\s*endschema\s*%}/);
  return m ? JSON.parse(m[1]) : {};
}
function defaults(list = []) {
  const o = {};
  for (const s of list) if (s.id && s.default !== undefined) o[s.id] = s.default;
  return o;
}

const engine = new Liquid({ root: [path.join(THEME, 'snippets')], extname: '.liquid', strictFilters: true, jsTruthy: false });

// --- Shopify-tags ---
engine.registerTag('schema', { parse(tk, remain) { this.tpls = []; const s = this.liquid.parser.parseStream(remain); s.on('tag:endschema', () => s.stop()).on('template', () => {}).on('end', () => { throw new Error('schema'); }); s.start(); }, * render() { return ''; } });
engine.registerTag('form', class extends Tag {
  constructor(tk, remain, liquid) {
    super(tk, remain, liquid);
    this.args = tk.args; this.tpls = [];
    const s = liquid.parser.parseStream(remain);
    s.on('tag:endform', () => s.stop()).on('template', (t) => this.tpls.push(t)).on('end', () => { throw new Error('form'); });
    s.start();
    this.hash = new Hash(this.args.replace(/^\s*'[^']*'\s*,?/, ''));
  }
  * render(ctx, emitter) {
    const h = yield this.hash.render(ctx);
    const state = CURRENT_FORM;
    ctx.push({ form: { 'posted_successfully?': !!state.ok, errors: state.errors || null, email: '', name: '', phone: '', body: '' } });
    emitter.write(`<form method="post" action="/contact#${h.id}" id="${h.id}" accept-charset="UTF-8" class="${h.class || ''}"><input type="hidden" name="form_type" value="contact"><input type="hidden" name="utf8" value="✓">`);
    yield this.liquid.renderer.renderTemplates(this.tpls, ctx, emitter);
    emitter.write('</form>');
    ctx.pop();
  }
});
// --- Shopify-filtre (forenklede) ---
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
engine.registerFilter('image_url', (img, ...a) => {
  if (!img) return '';
  const s = new String(img.src || img); s.__img = img; return s;
});
engine.registerFilter('image_tag', function (url, ...args) {
  const img = url && url.__img; if (!img) return '';
  const o = {}; for (const [k, v] of args) o[k] = v;
  const attrs = [`src="${img.src}"`, `alt="${esc(o.alt ?? img.alt)}"`, `width="${img.width}"`, `height="${img.height}"`];
  if (o.loading) attrs.push(`loading="${o.loading}"`);
  if (o.fetchpriority) attrs.push(`fetchpriority="${o.fetchpriority}"`);
  if (o.sizes) attrs.push(`sizes="${o.sizes}"`);
  if (o.class) attrs.push(`class="${o.class}"`);
  return `<img ${attrs.join(' ')}>`;
});
engine.registerFilter('asset_url', (f) => 'assets/' + f);
engine.registerFilter('stylesheet_tag', (u) => `<link rel="stylesheet" href="${u}">`);
engine.registerFilter('json', (v) => JSON.stringify(v ?? null));
engine.registerFilter('handleize', (s) => String(s ?? '').toLowerCase().normalize('NFKD').replace(/æ/g, 'ae').replace(/ø/g, 'oe').replace(/å/g, 'aa').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''));
engine.registerFilter('default_errors', (e) => e ? '<ul><li>' + [].concat(e).join('</li><li>') + '</li></ul>' : '');
engine.registerFilter('font_face', () => '');
engine.registerFilter('font_url', () => 'fonts/archivo_n8.woff2');
engine.registerFilter('font_modify', (f) => f);

async function renderSection(id, conf, globals) {
  const src = fs.readFileSync(path.join(THEME, 'sections', conf.type + '.liquid'), 'utf8');
  const schema = schemaOf(src);
  const settings = Object.fromEntries(Object.entries({ ...defaults(schema.settings), ...(conf.settings || {}) }).map(([k, v]) => [k, resolveSetting(v)]));
  const blocks = (conf.block_order || []).map((bid) => {
    const b = conf.blocks[bid]; const bs = (schema.blocks || []).find((x) => x.type === b.type) || {};
    return { id: bid, type: b.type, shopify_attributes: '', settings: Object.fromEntries(Object.entries({ ...defaults(bs.settings), ...b.settings }).map(([k, v]) => [k, resolveSetting(v)])) };
  });
  const html = await engine.parseAndRender(src, { ...globals, section: { id, settings, blocks } });
  const cls = ['shopify-section', schema.class].filter(Boolean).join(' ');
  return `<div id="shopify-section-${id}" class="${cls}">${html}</div>`;
}

let CURRENT_FORM = {};
async function build(file, formState) {
  CURRENT_FORM = formState;
  const tplRaw = fs.readFileSync(path.join(THEME, 'templates', 'page.freelance-autolakerer.json'), 'utf8').replace(/^\/\*[\s\S]*?\*\//, '');
  const tpl = JSON.parse(tplRaw);
  const images = new Proxy({}, { get: (_, k) => (typeof k === 'string' && fs.existsSync(path.join(MEDIA, k)) ? imageObj(k) : null) });
  const globals = {
    __formState: formState, routes: { root_url: '/' }, shop: { url: 'https://pdparts.dk', privacy_policy: { url: '/policies/privacy-policy' } },
    canonical_url: 'https://pdparts.dk/pages/freelance-autolakerer', page: { title: 'Freelance autolakerer', handle: 'freelance-autolakerer' },
    page_title: 'Lej en autolakerer til jeres lakafdeling | PDParts', page_description: '', images,
    settings: { type_heading_font: {}, type_body_font: {} },
  };
  engine.options.globals = globals; // som i Shopify: globale objekter (page, shop …) kan ses i snippets
  let body = '';
  for (const id of tpl.order) body += await renderSection(id, tpl.sections[id], globals) + '\n';
  const layout = fs.readFileSync(path.join(THEME, 'layout', tpl.layout + '.liquid'), 'utf8');
  const fonts = `@font-face{font-family:Archivo;font-weight:800;font-display:swap;src:url(fonts/archivo_n8.woff2) format("woff2")}@font-face{font-family:Inter;font-weight:400;font-display:swap;src:url(fonts/inter_n4.woff2) format("woff2")}@font-face{font-family:Inter;font-weight:600;font-display:swap;src:url(fonts/inter_n6.woff2) format("woff2")}:root{--font-heading:Archivo,sans-serif;--font-body:Inter,sans-serif}`;
  let html = await engine.parseAndRender(layout, { ...globals, content_for_header: `<style>${fonts}</style>`, content_for_layout: body });
  fs.writeFileSync(path.join(OUT, file), html);
  console.log('skrev', file, (html.length / 1024).toFixed(0) + ' kB');
}

fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
for (const f of ['pdparts-fla.css', 'pdparts-fla.js']) fs.copyFileSync(path.join(THEME, 'assets', f), path.join(OUT, 'assets', f));
await build('index.html', {});
await build('index-success.html', { ok: true });
await build('index-error.html', { errors: ['E-mail kan ikke være tom.'] });
