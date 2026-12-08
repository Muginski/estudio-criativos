import { chromium } from './capture-tool/node_modules/playwright-core/index.mjs';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(dir, '../..');
await mkdir(path.join(dir, 'sources'), { recursive: true });
const sources = [
  ['anata', 'https://muginski.github.io/estudio-criativos/', true],
  ['rateiohot', 'https://rateiohot.com/', true],
  ['capivaraclubhot', 'https://capivaraclubhot.com/', true],
  ['supabase', 'https://supabase.com/', true],
  ['resend', 'https://resend.com/', true],
  ['vercel', 'https://vercel.com/', true],
  ['linear', 'https://linear.app/homepage', false],
  ['raycast', 'https://www.raycast.com/', false],
  ['framer', 'https://www.framer.com/', false],
  ['spline', 'https://spline.design/', false],
  ['rive', 'https://rive.app/', false],
  ['pinterest', 'https://www.pinterest.com/search/pins/?q=dark%20green%20website%20design', false],
  ['behance', 'https://www.behance.net/gallery/243119481/Aether-Luxury-Fintech-Web-Design-UI-Concept', false],
  ['dribbble', 'https://dribbble.com/tags/dark_saas', false],
  ['awwwards', 'https://www.awwwards.com/websites/dark/', false],
];
const records = await Promise.all(sources.map(async ([id, url, screenshot]) => {
  const record = { id, url, screenshot, fetchedAt: new Date().toISOString() };
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(25000) });
    const html = await r.text();
    Object.assign(record, { status: r.status, finalUrl: r.url, bytes: Buffer.byteLength(html), title: html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] });
    await writeFile(path.join(dir, 'sources', `${id}.html`), html);
    record.stylesheets = [...html.matchAll(/<link\b[^>]*>/gi)].map(m => m[0]).filter(s => /rel=["']stylesheet["']/i.test(s)).map(s => s.match(/href=["']([^"']+)/i)?.[1]).filter(Boolean);
    if (id === 'anata') {
      record.css = [];
      for (const [i, href] of record.stylesheets.entries()) {
        const cssUrl = new URL(href, r.url).href;
        const css = await fetch(cssUrl, { signal: AbortSignal.timeout(20000) });
        const text = await css.text();
        await writeFile(path.join(dir, 'sources', `anata-published-${i}.css`), text);
        record.css.push({ url: cssUrl, status: css.status, bytes: Buffer.byteLength(text) });
      }
    }
  } catch (e) { record.fetchError = e.message; }
  console.log('FETCH', id, record.status ?? record.fetchError);
  return record;
}));
await writeFile(path.join(dir, 'fetch-manifest.json'), JSON.stringify(records, null, 2));
const browser = await chromium.launch({ headless: true, executablePath: 'C:/Users/Administrador/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe' });
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1, colorScheme: 'dark', reducedMotion: 'no-preference' });
  for (const record of records) {
    const page = await context.newPage();
    try {
      const response = await page.goto(record.url, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await page.waitForTimeout(1800);
      await page.evaluate(() => document.fonts.ready);
      record.browserStatus = response?.status();
      record.browserUrl = page.url();
      record.dom = await page.evaluate(() => {
        const style = el => { if (!el) return null; const s = getComputedStyle(el); return { tag: el.tagName, color: s.color, background: s.backgroundColor, font: s.fontFamily, position: s.position, filter: s.backdropFilter }; };
        return { title: document.title, body: style(document.body), header: style(document.querySelector('header')), headings: [...document.querySelectorAll('h1,h2,h3')].slice(0, 32).map(x => x.textContent.trim()), nav: [...document.querySelectorAll('header a,header button,nav a,nav button')].slice(0, 50).map(x => ({ text: x.textContent.trim().slice(0, 100), expanded: x.getAttribute('aria-expanded') })), footer: document.querySelector('footer')?.innerText?.slice(0, 3500), textSample: document.body.innerText.slice(0, 1100) };
      });
      if (record.screenshot && record.browserStatus < 400) {
        await page.screenshot({ path: path.join(dir, `${record.id}-hero-desktop.png`) });
        record.images = [`${record.id}-hero-desktop.png`];
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
        await page.waitForTimeout(1100);
        await page.screenshot({ path: path.join(dir, `${record.id}-footer-desktop.png`) });
        record.images.push(`${record.id}-footer-desktop.png`);
        if (record.id === 'anata') {
          await page.setViewportSize({ width: 390, height: 844 });
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.screenshot({ path: path.join(dir, 'anata-mobile.png') });
          record.images.push('anata-mobile.png');
        }
      }
      console.log('BROWSER', record.id, record.browserStatus, record.dom.title);
    } catch (e) { record.browserError = e.message; console.log('BROWSER-ERROR', record.id, e.message.slice(0, 120)); }
    await page.close();
    await writeFile(path.join(dir, 'fetch-manifest.json'), JSON.stringify(records, null, 2));
  }
} finally { await browser.close(); }
const hashes = {};
for (const name of ['index.html', 'src/main.js', 'src/styles.css']) hashes[name] = createHash('sha256').update(await readFile(path.join(root, name))).digest('hex');
await writeFile(path.join(dir, 'source-hashes.json'), JSON.stringify(hashes, null, 2));
console.log('DONE', records.length, 'sources');
