import { chromium } from './capture-tool/node_modules/playwright-core/index.mjs';
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const dir = path.dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch({ headless: true, executablePath: 'C:/Users/Administrador/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe' });
const evidence = { at: new Date().toISOString(), environment: 'Chromium headless; dark emulado; no-preference emulado; sessão isolada', menus: [] };
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, colorScheme: 'dark', reducedMotion: 'no-preference' });
  const failed = [];
  page.on('response', r => { if (r.status() >= 400 && r.url().includes('muginski.github.io')) failed.push({ url: r.url(), status: r.status() }); });
  await page.goto('https://muginski.github.io/estudio-criativos/');
  await page.waitForTimeout(1000);
  evidence.anata = await page.evaluate(() => ({ images: [...document.images].map(x => ({ src: x.src, complete: x.complete, naturalWidth: x.naturalWidth })), fonts: [...document.fonts].map(x => ({ family: x.family, status: x.status })), headerHeight: document.querySelector('header').getBoundingClientRect().height, reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches }));
  evidence.anata.failedRequests = failed;
  await page.locator('#ferramentas').scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.join(dir, 'anata-cards-desktop.png') });
  evidence.assets = [];
  for (const url of ['https://muginski.github.io/assets/moeda-neon.webp','https://muginski.github.io/estudio-criativos/assets/moeda-neon.webp','https://muginski.github.io/assets/fonts/Anybody-VF.ttf','https://muginski.github.io/estudio-criativos/assets/fonts/Anybody-VF.ttf']) {
    const response = await fetch(url);
    evidence.assets.push({ url, status: response.status });
  }
  for (const [id, url, label] of [['supabase','https://supabase.com/','Product'],['vercel','https://vercel.com/','Products']]) {
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1200);
    const trigger = page.getByRole('button', { name: label, exact: true }).first();
    await trigger.hover();
    await page.waitForTimeout(650);
    const before = await trigger.getAttribute('aria-expanded');
    if (before !== 'true') await trigger.click();
    await page.waitForTimeout(350);
    await page.screenshot({ path: path.join(dir, `${id}-dropdown-desktop.png`) });
    evidence.menus.push({ id, expanded: await trigger.getAttribute('aria-expanded'), hoverExpanded: before, trigger: await trigger.evaluate(x => x.outerHTML.slice(0, 1500)) });
  }
  await page.goto('https://rateiohot.com/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1800);
  evidence.rateioButtons = await page.locator('button').evaluateAll(xs => xs.filter(x => x.getBoundingClientRect().width > 0).slice(-35).map(x => ({ text: x.innerText.slice(0,70), label: x.getAttribute('aria-label'), title: x.getAttribute('title'), id: x.id })));
  const close = page.getByRole('button', { name: 'Fechar guia', exact: true });
  if (await close.count()) {
    await close.click();
    await page.waitForTimeout(400);
    const dismiss = page.getByText('Agora não', { exact: true });
    if (await dismiss.isVisible()) { await dismiss.click(); await page.waitForTimeout(400); evidence.rateioNotificationsDismissed = true; }
    await page.screenshot({ path: path.join(dir, 'rateiohot-sem-guia-desktop.png') });
    const footer = page.locator('#rh-footer');
    evidence.rateioFooterVisible = await footer.isVisible();
    if (evidence.rateioFooterVisible) await footer.scrollIntoViewIfNeeded();
    else {
      evidence.rateioFooterLimitation = 'Footer #rh-footer não visível nesta sessão; captura registra somente tentativa/região final.';
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    }
    await page.waitForTimeout(900);
    const lateDismiss = page.getByText('Agora não', { exact: true });
    if (await lateDismiss.isVisible()) { await lateDismiss.click(); await page.waitForTimeout(300); }
    await page.screenshot({ path: path.join(dir, 'rateiohot-footer-sem-guia-desktop.png') });
    evidence.rateioGuideClosed = true;
  }
} catch (e) { evidence.error = e.message; } finally { await browser.close(); }

function luminance(hex) { return hex.replace('#','').match(/../g).map(x => parseInt(x,16)/255).map(x => x <= .04045 ? x/12.92 : ((x+.055)/1.055)**2.4).reduce((a,x,i) => a+x*[.2126,.7152,.0722][i],0); }
function contrast(a,b) { const x=luminance(a),y=luminance(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); }
assert.equal(contrast('#ffffff','#000000'),21);
assert.equal(contrast('#35ff8f','#35ff8f'),1);
evidence.contrasts = [
 ['text','#edf6ef','#0f1622'],['muted','#a6b2c2','#0f1622'],['subtle','#8795a9','#0f1622'],['accent','#35ff8f','#0f1622'],['on-accent','#05130b','#35ff8f'],['silver','#c4cedd','#0f1622'],['control-border','#596b83','#0f1622'],['old-footer','#52685b','#05070c'],['old-footer-link','#8da596','#05070c'],['old-card-label','#65806f','#0a0f0d']
].map(([role,foreground,background]) => ({role,foreground,background,ratio:+contrast(foreground,background).toFixed(2)}));
const before = JSON.parse(await readFile(path.join(dir,'source-hashes.json'),'utf8'));
evidence.sourceUnchanged = {};
for (const [name,hash] of Object.entries(before)) evidence.sourceUnchanged[name] = createHash('sha256').update(await readFile(path.resolve(dir,'../..',name))).digest('hex') === hash;
assert.ok(Object.values(evidence.sourceUnchanged).every(Boolean));
await writeFile(path.join(dir,'detail-evidence.json'), JSON.stringify(evidence,null,2));
console.log(JSON.stringify(evidence,null,2));
