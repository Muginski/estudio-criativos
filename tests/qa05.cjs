const fs = require('node:fs');
const assert = require('node:assert/strict');
const { chromium, launch } = require('./browser.cjs');

(async () => {
  const phase = process.env.QA_PHASE || 'qa05-after';
  const browser = await chromium.launch(launch);
  const results = [];
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto((process.env.QA05_URL || 'http://127.0.0.1:5204/') + '#ocr');
    await page.locator('#oc-drop').waitFor();
    const png = await page.evaluate(async () => {
      const canvas = document.createElement('canvas');
      canvas.width = 300; canvas.height = 100;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = 'white'; ctx.fillRect(0, 0, 300, 100);
      ctx.fillStyle = 'black'; ctx.font = '24px sans-serif'; ctx.fillText('QA-05 canvas', 10, 50);
      window.qa05Blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      return { type: qa05Blob.type, size: qa05Blob.size, name: qa05Blob.name ?? null,
        bytes: [...new Uint8Array(await qa05Blob.arrayBuffer())] };
    });
    await page.locator('#oc-input').setInputFiles({ name: 'canvas.png', mimeType: png.type, buffer: Buffer.from(png.bytes) });
    await page.waitForFunction(() => !document.querySelector('#oc-run').disabled);
    results.push({ name: 'same canvas PNG via input', pass: true });
    for (const mode of ['blob', 'file']) {
      await page.reload(); await page.locator('#oc-drop').waitFor();
      const event = await page.evaluate(async ({ bytes, mode }) => {
        const blob = new Blob([new Uint8Array(bytes)], { type: 'image/png' });
        const dt = new DataTransfer();
        dt.items.add(new File([blob], '', { type: blob.type }));
        const target = document.querySelector('#oc-drop');
        const transfer = mode === 'blob' ? { files: [blob] } : dt;
        const fire = type => {
          const event = new Event(type, { bubbles: true, cancelable: true });
          Object.defineProperty(event, 'dataTransfer', { value: transfer });
          target.dispatchEvent(event);
          return event.defaultPrevented;
        };
        return { dragoverPrevented: fire('dragover'), dropPrevented: fire('drop'), type: blob.type,
          size: blob.size, filename: mode === 'blob' ? null : dt.files[0].name };
      }, { bytes: png.bytes, mode });
      const enabled = await page.waitForFunction(() => !document.querySelector('#oc-run').disabled, null, { timeout: 1500 }).then(() => true).catch(() => false);
      results.push({ name: `canvas PNG ${mode} without filename via drop`, pass: enabled && event.dragoverPrevented && event.dropPrevented, enabled, ...event });
      if (mode === 'blob') await page.screenshot({ path: `.obs/EV-fix-QA05-${phase.includes('before') ? 'before' : 'after'}.png` });
    }
    await page.reload(); await page.locator('#oc-drop').waitFor();
    await page.evaluate(() => {
      const event = new Event('drop', { bubbles: true, cancelable: true });
      Object.defineProperty(event, 'dataTransfer', { value: { files: [new Blob(['invalid'], { type: 'text/plain' })] } });
      document.querySelector('#oc-drop').dispatchEvent(event);
    });
    results.push({ name: 'invalid MIME remains rejected', pass: await page.locator('#oc-run').isDisabled() });
    await page.locator('#oc-input').setInputFiles({ name: 'canvas.png', mimeType: png.type, buffer: Buffer.from(png.bytes) });
    await page.waitForFunction(() => !document.querySelector('#oc-run').disabled);
    await page.evaluate(() => {
      window.Tesseract = { createWorker: async () => ({ recognize: () => new Promise(() => {}) }) };
      window.qa05Reads = 0;
      const create = URL.createObjectURL.bind(URL);
      URL.createObjectURL = blob => { window.qa05Reads++; return create(blob); };
    });
    await page.locator('#oc-run').click();
    await page.evaluate(bytes => {
      const event = new Event('drop', { bubbles: true, cancelable: true });
      Object.defineProperty(event, 'dataTransfer', { value: { files: [new Blob([new Uint8Array(bytes)], { type: 'image/png' })] } });
      document.querySelector('#oc-drop').dispatchEvent(event);
    }, png.bytes);
    results.push({ name: 'busy OCR ignores replacement drop', pass: await page.evaluate(() => qa05Reads === 0 && document.querySelector('#oc-run').disabled) });
    fs.writeFileSync(`.obs/QA05-${phase}.json`, JSON.stringify({ browser: 'Chromium-1255', results, pass: results.filter(r => r.pass).length, total: results.length }, null, 2));
    console.log(JSON.stringify(results, null, 2));
    assert.ok(results.every(r => r.pass), 'OCR input and both canvas drops must enable extraction');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
