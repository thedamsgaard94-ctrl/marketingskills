// Interaktionstest: behovsvælger ↔ formular, validering, honeypot, lightbox, slider, sporing, A/B-variant, kvittering.
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
let pw; try { pw = req('playwright'); } catch { pw = req('/opt/node-tools/node_modules/playwright'); }
const BASE = process.env.BASE || 'http://127.0.0.1:8765/';
const OUT = new URL('../screenshots/', import.meta.url).pathname;
const b = await pw.chromium.launch();
const res = [];
const ok = (name, cond, info = '') => res.push(`${cond ? 'OK  ' : 'FEJL'} ${name}${info ? ' – ' + info : ''}`);
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
const p = await ctx.newPage();
const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
await p.route('**/contact', (r) => r.fulfill({ status: 200, body: 'POSTED' }));
await p.goto(BASE + '?utm_source=facebook&utm_campaign=test&v=b', { waitUntil: 'networkidle' }); await p.evaluate(() => document.querySelectorAll('[data-fla-fold]').forEach(f => { f.open = true; }));
ok('Variant B via ?v=b', (await p.textContent('#fla-h1')).includes('Dokumenteret'));
ok('Hero-version i formular', (await p.inputValue('input[data-fla-variant]')) === 'B');
ok('Kampagnekilde i formular', (await p.inputValue('input[data-fla-source]')).includes('source=facebook'));
ok('Kun én H1', (await p.locator('h1').count()) === 1);
// behov
await p.click('.fla-opt[data-key="akut"]'); await p.click('.fla-opt[data-key="kabine"]');
ok('Behov → formular (akut)', await p.isChecked('input[data-need="akut"]'));
ok('Tæller = 2', (await p.textContent('[data-fla-count]')) === '2');
await p.click('.fla-opt[data-key="kabine"]');
ok('Fravalg → formular', !(await p.isChecked('input[data-need="kabine"]')));
await p.locator('input[data-need="ferie"]').check({ force: true });
ok('Formular → behov', (await p.getAttribute('.fla-opt[data-key="ferie"]', 'aria-pressed')) === 'true');
ok('Panel skifter billede', (await p.locator('.fla-needs__view img.is-on').getAttribute('data-view')) === 'ferie');
// slider
await p.locator('#fla-sammenlign').scrollIntoViewIfNeeded();
await p.locator('.fla-ba input').fill('20');
ok('Før/efter-skyder', (await p.locator('.fla-ba').getAttribute('style')).includes('--x: 20%') || (await p.evaluate(() => getComputedStyle(document.querySelector('.fla-ba')).getPropertyValue('--x'))).trim() === '20%');
// lightbox
await p.locator('#fla-projekter').scrollIntoViewIfNeeded();
await p.click('[data-fla-project="porsche-911"] [data-fla-open]');
ok('Lightbox åbner', await p.locator('dialog.fla-lb[open]').isVisible());
ok('Lightbox titel', (await p.textContent('[data-lb-title]')) === 'Porsche 911');
await p.waitForTimeout(700);
await p.screenshot({ path: OUT + 'lightbox-1440.png' });
await p.keyboard.press('ArrowRight'); await p.waitForTimeout(600);
ok('Pil højre → 02', (await p.textContent('[data-lb-count]')).startsWith('02'));
await p.keyboard.press('Escape'); await p.waitForTimeout(200);
ok('Lightbox lukker med Esc', !(await p.locator('dialog.fla-lb[open]').count()));
// validering
await p.locator('#fla-kontakt').scrollIntoViewIfNeeded();
await p.click('#fla-contact-form button[type="submit"]');
ok('Tom formular afvises', (await p.textContent('#fla-virk-e')).length > 0);
ok('Fokus på første fejl', await p.evaluate(() => document.activeElement.id === 'fla-virk'));
await p.fill('#fla-virk', 'Test Lakeri ApS'); await p.fill('#fla-tlf', '1234'); await p.fill('#fla-mail', 'forkert');
await p.click('#fla-contact-form button[type="submit"]');
ok('Kort telefonnr. afvises', (await p.textContent('#fla-tlf-e')).includes('8 cifre'));
ok('Ugyldig e-mail afvises', (await p.textContent('#fla-mail-e')).includes('gyldig'));
await p.screenshot({ path: OUT + 'form-fejl-1440.png' });
// honeypot
await p.fill('#fla-tlf', '12 34 56 78'); await p.fill('#fla-mail', 'test@example.dk');
await p.evaluate(() => { document.querySelector('[name="fla_hp"]').value = 'spam'; });
let posted = false; p.on('request', (r) => { if (r.url().endsWith('/contact') && r.method() === 'POST') posted = true; });
await p.click('#fla-contact-form button[type="submit"]'); await p.waitForTimeout(500);
ok('Honeypot stopper afsendelse', !posted);
await p.evaluate(() => { document.querySelector('[name="fla_hp"]').value = ''; });
const [r] = await Promise.all([p.waitForRequest((r) => r.url().endsWith('/contact') && r.method() === 'POST'), p.click('#fla-contact-form button[type="submit"]')]);
const body = decodeURIComponent((r.postData() || '').replace(/\+/g, ' '));
ok('Gyldig formular sendes', true);
ok('Valgte områder i POST', body.includes('contact[Opgave: Akut personalemangel]=Ja') && body.includes('contact[Opgave: Ferieafløsning]=Ja'), '');
ok('Hero-version i POST', body.includes('contact[Hero-version]=B'));
// sporing: ingen personoplysninger i dataLayer
await p.goto(BASE, { waitUntil: 'networkidle' }); await p.evaluate(() => document.querySelectorAll('[data-fla-fold]').forEach(f => { f.open = true; }));
await p.fill('#fla-virk', 'Hemmelig ApS'); await p.click('a.fla-hdr__tel', { noWaitAfter: true }).catch(() => {});
const dl = await p.evaluate(() => JSON.stringify(window.dataLayer || []));
ok('dataLayer har hændelser', dl.includes('fla_phone_click') && dl.includes('fla_form_start'), dl.slice(0, 200));
ok('Ingen formulardata i dataLayer', !dl.includes('Hemmelig'));
ok('Ingen JS-fejl', errs.length === 0, errs.join(' | '));
await ctx.close();
// kvittering
const c2 = await b.newContext({ viewport: { width: 390, height: 844 } }); const p2 = await c2.newPage();
await p2.goto(BASE + 'index-success.html', { waitUntil: 'networkidle' }); await p2.evaluate(() => document.querySelectorAll('[data-fla-fold]').forEach(f => { f.open = true; }));
const dl2 = await p2.evaluate(() => JSON.stringify(window.dataLayer || []));
ok('Kvittering vises kun ved posted_successfully', await p2.locator('.fla-ok').isVisible());
ok('fla_lead_submitted ved kvittering', dl2.includes('fla_lead_submitted'));
await p2.locator('.fla-ok').scrollIntoViewIfNeeded(); await p2.waitForTimeout(400);
await p2.screenshot({ path: OUT + 'kvittering-390.png' });
await p2.goto(BASE, { waitUntil: 'networkidle' }); await p2.evaluate(() => document.querySelectorAll('[data-fla-fold]').forEach(f => { f.open = true; }));
ok('Ingen lead-hændelse uden kvittering', !(await p2.evaluate(() => JSON.stringify(window.dataLayer || []))).includes('fla_lead_submitted'));
// mobilbjælke og Inbox-plads
await p2.evaluate(() => scrollTo(0, 2500)); await p2.waitForTimeout(600);
const bar = await p2.evaluate(() => { const e = document.querySelector('.fla-bar'); const r = e.getBoundingClientRect(); const bs = [...e.querySelectorAll('.fla-btn')].map((x) => x.getBoundingClientRect().right); return { on: e.classList.contains('is-on'), bottom: r.bottom, maxRight: Math.max(...bs) }; });
ok('Mobilbjælke vises efter hero', bar.on);
ok('Plads til chatknap (højre 76px fri)', bar.maxRight <= 390 - 76, JSON.stringify(bar));
await p2.screenshot({ path: OUT + 'mobilbjaelke-390.png' });
await p2.focus('#fla-virk'); await p2.waitForTimeout(500);
ok('Bjælke skjules ved indtastning', !(await p2.evaluate(() => document.querySelector('.fla-bar').classList.contains('is-on'))));
await c2.close();
// reduced motion
const c3 = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); const p3 = await c3.newPage();
await p3.goto(BASE, { waitUntil: 'networkidle' }); await p3.evaluate(() => document.querySelectorAll('[data-fla-fold]').forEach(f => { f.open = true; })); await p3.waitForTimeout(1500);
ok('Reduced motion: film starter ikke', await p3.evaluate(() => { const v = document.querySelector('.fla-frame video'); return !v || v.paused; }));
ok('Reduced motion: indhold synligt', await p3.evaluate(() => getComputedStyle(document.querySelector('.fla-sec__head .fla-lead')).opacity === '1'));
await c3.close();
// uden JavaScript
const c4 = await b.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false }); const p4 = await c4.newPage();
await p4.goto(BASE, { waitUntil: 'load' }); await p4.evaluate(() => document.querySelectorAll('[data-fla-fold]').forEach(f => { f.open = true; }));
ok('Uden JS: overskrifter synlige', await p4.evaluate(() => getComputedStyle(document.querySelector('#fla-chain-h')).opacity === '1'));
ok('Uden JS: formular har required', (await p4.getAttribute('#fla-virk', 'required')) !== null);
await c4.close();
await b.close();
console.log(res.join('\n'));
