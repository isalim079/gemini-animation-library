import { chromium } from '/Users/salim/flow-mcp/node_modules/playwright-core/index.mjs';
const browser = await chromium.connectOverCDP('http://127.0.0.1:9333', {isLocal:true});
try {
  for (const context of browser.contexts()) for (const page of context.pages()) {
    if (!/flow.google.com|labs.google/.test(page.url())) continue;
    console.log('URL',page.url());
    if (process.argv.includes('--accept-upload-rights')) {
      const {acceptUploadRights} = await import('../../flow-mcp/dist/flow.js');
      console.log('Upload rights accepted:',await acceptUploadRights(page));
    }
    console.log((await page.locator('body').innerText()).slice(-16000));
    await page.screenshot({path: 'tiny-transistor/flow-status.png', fullPage:false});
  }
} finally { await browser.close(); }
