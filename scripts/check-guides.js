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
        page.setDefaultTimeout(5000);
        for (const id of ['about', 'using']) {
          await page.goto(site + '#' + id);
          const view = page.locator('#' + id);
          await view.waitFor();
          assert.equal(await view.locator('.guide-icon').count(), 4);
          assert.ok(await view.locator('.guide-icon').evaluateAll(images =>
            images.every(img => img.naturalWidth && img.alt.length > 60)));
          assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
          for (const href of ['sitemap.html', 'graveyard.html', 'rubric.html', '#contribute']) {
            assert.ok(await view.locator('a[href="' + href + '"]').first().isVisible());
          }
          await view.locator('a[href$="#report"]').press('Enter');
          await page.locator('summary#report:target').waitFor();
          assert.ok(!await page.locator('a[href^="mailto:"]').count());
        }
        for (const [id, key] of [['WM-900001', 'classroom'], ['WM-900003', 'archived']]) {
          const map = key === 'classroom' ? site : new URL('graveyard-map.html', site).href;
          await page.goto(map + '?tool=' + id);
          if (javaScriptEnabled) await page.locator('.choices button:focus').press('Enter');
          const badge = page.locator((javaScriptEnabled ? 'dialog[open] ' : '') + '.badges a').first();
          await badge.press('Enter');
          await page.locator('#about-' + key + ':target').waitFor();
          assert.ok(!await page.locator('#home').isVisible());
          assert.equal(await page.locator('dialog[open]').count(), 0);
          assert.equal(await page.locator('.skip:visible').getAttribute('href'), '#about');
        }
        console.log(width, javaScriptEnabled, 'guide and badge paths passed');
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
})();
