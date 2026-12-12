// Skærmbilleder pr. sektion. Brug: node tools/shots.mjs [bredde ...]
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
let pw; try { pw = req('playwright'); } catch { pw = req('/opt/node-tools/node_modules/playwright'); }
import fs from 'node:fs';
const OUT = new URL('../screenshots/sections/', import.meta.url).pathname; fs.mkdirSync(OUT, { recursive: true });
const BASE = process.env.BASE || 'http://127.0.0.1:8765/';
const widths = process.argv.slice(2).map(Number).filter(Boolean); if (!widths.length) widths.push(390, 1440);
const b = await pw.chromium.launch();
for (const w of widths) {
  const p = await b.newPage({ viewport: { width: w, height: w < 768 ? 844 : 900 } });
  await p.goto(BASE + (process.env.PAGE || ''), { waitUntil: 'networkidle' });
  const total = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += 400) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(60); }
  await p.waitForTimeout(1200);
  const ids = await p.evaluate(() => [...document.querySelectorAll('.shopify-section')].map((s) => s.id));
  const vh = w < 768 ? 844 : 900;
  for (const id of ids) {
    const top = await p.evaluate((id) => { const e = document.getElementById(id); return { y: e.getBoundingClientRect().top + scrollY, h: e.offsetHeight }; }, id);
    const n = Math.min(4, Math.max(1, Math.ceil(top.h / vh - 0.25)));
    for (let k = 0; k < n; k++) {
      await p.evaluate((y) => scrollTo(0, y), Math.max(0, top.y - (id.endsWith('header') ? 0 : 0) + k * vh));
      await p.waitForTimeout(700);
      await p.screenshot({ path: `${OUT}${w}-${id.replace('shopify-section-', '')}-${k + 1}.png` });
    }
  }
  await p.close();
}
await b.close();
