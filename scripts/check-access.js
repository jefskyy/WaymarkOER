// Optional browser checks. See docs/handoffs/12.md for setup.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const site = pathToFileURL(path.resolve(__dirname, '..') + path.sep);
const records = require('../data/demo.json');
const { disciplines, topics } = require('../data/topics.json');

async function visibleFocus(page, selector) {
  const target = page.locator(selector + ':focus-visible');
  await target.waitFor();
  const visible = await target.evaluate(el => {
    const rect = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    return rect.top >= 0 && rect.bottom <= innerHeight && rect.left >= 0 &&
      rect.right <= innerWidth && style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 2;
  });
  assert.ok(visible, 'Focus hidden on ' + await target.textContent());
}

async function readIndex(browser, map, index, viewport) {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport });
  try {
    await page.goto(new URL(map, site).href);
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab'); // Other collection
    await page.keyboard.press('Tab'); // Linear index
    assert.equal(await page.locator('a:focus').getAttribute('href'), index);
    await page.keyboard.press('Enter');
    await page.waitForURL(new URL(index, site).href);
    const links = page.locator('main li a');
    const ids = new Set();
    for (const link of await links.all()) {
      await link.press('Enter');
      await page.locator('.tool-card code').waitFor();
      ids.add(await page.locator('.tool-card code').innerText());
      await page.goBack();
    }
    assert.ok(ids.size > 0);
    return ids;
  } finally {
    await page.close();
  }
}

async function checkMap(page, map, order, tools, touch) {
  const press = key => page.keyboard.press(key);
  const nodes = page.locator('.choices button');
  const ids = new Set();
  for (const tool of tools) {
    for (const pair of tool.subjects) {
      const route = [disciplines[pair.discipline], topics[pair.topic].name];
      if (order === 'topic') route.reverse();
      route.push(tool.name);
      await page.goto(new URL(map, site).href);
      await nodes.first().waitFor();
      if (touch) {
        await page.locator('.map-order label').filter({ has: page.locator('input[value="' + order + '"]') }).tap();
      } else {
        await press('Tab');
        await press('Enter');
        for (let i = 0; i < 8 && !await page.locator('.map-order input:focus').count(); i++) await press('Tab');
        if (order === 'topic') await press('ArrowRight');
        assert.equal(await page.locator('.map-order input:checked').getAttribute('value'), order);
        await press('Tab');
        for (const key of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']) {
          await press(key);
          await visibleFocus(page, '.choices button');
        }
      }
      for (const label of route) {
        const node = nodes.filter({ hasText: label });
        await node.waitFor();
        if (touch) {
          await node.tap();
        } else {
          await visibleFocus(page, '.choices button');
          for (let i = 0; i < await nodes.count() && !await node.evaluate(el => el.matches(':focus')); i++) {
            await press('ArrowRight');
          }
          assert.ok(await node.evaluate(el => el.matches(':focus-visible')), label);
          await press('Enter');
        }
      }
      const panel = page.locator('.tool-panel[open]');
      await panel.waitFor();
      const id = await panel.locator('code').innerText();
      assert.equal(id, tool.id);
      ids.add(id);
      assert.equal(await panel.evaluate(el => getComputedStyle(el).animationName), 'none');
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      if (touch) {
        await panel.locator('summary').tap();
      } else {
        await visibleFocus(page, '.close-panel');
        for (let i = 0; i < 5 && !await panel.locator('summary:focus').count(); i++) await press('Tab');
        await visibleFocus(page, '.tool-panel[open] summary');
        await press('Enter');
      }
      await panel.locator('details[open] li').first().waitFor();
      assert.equal(await panel.locator('.rubric-link').getAttribute('href'), 'rubric.html');
      assert.ok(await panel.evaluate(el => el.scrollWidth <= el.clientWidth));
      if (touch) {
        await panel.locator('.close-panel').tap();
        await page.locator('.map-bar button').tap();
        await page.waitForFunction(label => document.querySelector('.map-bar span').textContent.endsWith(label), route[0]);
        await page.locator('.map-bar button').tap();
        await page.locator('.map-bar button').waitFor({ state: 'hidden' });
      } else {
        await press('Tab');
        await visibleFocus(page, '.tool-panel[open] .rubric-link');
        for (const label of [...route].reverse()) {
          await press('Escape');
          await visibleFocus(page, '.choices button');
          assert.equal(await page.locator('.choices button:focus').textContent(), label);
        }
      }
    }
  }
  return ids;
}

async function run() {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    for (const [width, height, touch] of [[568, 320, false], [1280, 800, false], [320, 640, true], [768, 1024, true]]) {
      const viewport = { width, height };
      const page = await browser.newPage({ viewport, hasTouch: touch, isMobile: touch, reducedMotion: 'reduce' });
      page.setDefaultTimeout(3500);
      for (const archived of [false, true]) {
        const map = archived ? 'graveyard-map.html' : 'index.html';
        const tools = records.filter(t => (t.status === 'archived') === archived);
        const expected = await readIndex(browser, map, archived ? 'graveyard.html' : 'sitemap.html', viewport);
        for (const order of ['discipline', 'topic']) {
          console.log(width, touch ? 'touch' : 'keyboard', map, order);
          assert.deepEqual(await checkMap(page, map, order, tools, touch), expected);
        }
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
