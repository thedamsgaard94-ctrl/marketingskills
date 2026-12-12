// Playwright-QA af den lokale preview. Brug: node tools/qa.mjs [url]
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
let pw; try { pw = req('playwright'); } catch { pw = req(process.env.PLAYWRIGHT_PATH || '/opt/node-tools/node_modules/playwright'); }
const { chromium } = pw;
import fs from 'node:fs';
const BASE = process.argv[2] || 'http://127.0.0.1:8765/';
const OUT = new URL('../screenshots/', import.meta.url).pathname;
fs.mkdirSync(OUT, { recursive: true });
const widths = [320, 375, 390, 430, 768, 1024, 1440, 1920, 2560];
const full = new Set([390, 1440]);
const report = [];
const browser = await chromium.launch();
for (const w of widths) {
  const h = w < 768 ? 844 : w < 1440 ? 1000 : w >= 2560 ? 1440 : 900;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: w < 1024, isMobile: w < 768 });
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}vp-${w}.png` });
  // scroll gennem siden, så reveals og scrollsekvenser udløses
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += Math.round(h * 0.6)) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(120); }
  await page.waitForTimeout(900);
  const m = await page.evaluate(() => {
    const over = [];
    document.querySelectorAll('body *').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width && (r.right > innerWidth + 1 || r.left < -1) && !el.closest('.fla-rail,.fla-lb,.fla-hp,.fla-sr,template,.fla-skip,.fla-hero__media,.fla-form')) over.push(el.className || el.tagName);
    });
    const small = [...document.querySelectorAll('a,button,input,select,summary,label.fla-chip span')].filter((el) => { const r = el.getBoundingClientRect(); return r.width && r.height && (r.height < 44 && r.width < 44) && !el.closest('.fla-hp,.fla-lb,.fla-chip') && getComputedStyle(el).visibility !== 'hidden'; }).map((el) => (el.className || el.tagName) + ':' + Math.round(el.getBoundingClientRect().height));
    return { scrollW: document.documentElement.scrollWidth, innerW: innerWidth, height: document.documentElement.scrollHeight, over: [...new Set(over)].slice(0, 8), small: [...new Set(small)].slice(0, 8), h1: document.querySelectorAll('h1').length };
  });
  if (full.has(w)) await page.screenshot({ path: `${OUT}full-${w}.png`, fullPage: true });
  report.push({ w, ...m, errs });
  await ctx.close();
}
await browser.close();
console.log(JSON.stringify(report, null, 1));
