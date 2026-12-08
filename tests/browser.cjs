const path = require('node:path');
const { chromium } = require('playwright-core');
module.exports = {
  chromium,
  launch: { headless: true, executablePath: process.env.QA_CHROMIUM || path.join(process.env.LOCALAPPDATA, 'ms-playwright/chromium-1255/chrome-win64/chrome.exe') },
  url: process.env.QA_URL || 'http://127.0.0.1:5199/',
};
