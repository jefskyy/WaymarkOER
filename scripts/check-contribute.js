const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const site = require('node:url').pathToFileURL(require.resolve('../index.html')).href;

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    for (const javaScriptEnabled of [false, true]) {
      for (const width of [320, 1280]) {
        const page = await browser.newPage({ javaScriptEnabled, reducedMotion: 'reduce',
          viewport: { width, height: 740 }, offline: true });
        page.setDefaultTimeout(3500);
        for (const id of ['submit', 'update', 'retire']) {
          await page.goto(site + '#contribute');
          await page.locator('#contribute a[href="#' + id + '"]').press('Enter');
          await page.locator('#' + id + ':target').waitFor();
          assert.equal(await page.locator('.skip:visible').getAttribute('href'), '#' + id);
          assert.equal(await page.locator('#' + id + ' a').last().getAttribute('href'),
            'https://github.com/jefskyy/WaymarkOER/issues/new?template=' + id + '.yml');
          assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
          await page.locator('#' + id + ' a').first().press('Enter');
          await page.locator('#contribute:target').waitFor();
          console.log(width, javaScriptEnabled, id);
        }
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
})();
