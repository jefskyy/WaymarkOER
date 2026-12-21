const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { generate, searchData } = require('../scripts/pages');
const { productionInputs } = require('../scripts/collections');
const demos = require('../data/demo.json');
const home = fs.readFileSync(require.resolve('../index.html'), 'utf8');
const tool = { ...demos[0], id: 'WM-000042', demo: false, source_url: null,
  contact: 'a+reports@example.org', contactApproved: true,
  name: 'Débit & pressure? #1 <test>', live_url: 'https://example.org/a%20b?q=1&x=a+b#part' };
const file = 'wm-000042/index.html';

for (const status of ['active', 'archived']) {
  test(status + ' report opens only an addressed draft with a matching manual fallback', () => {
    const page = generate(home, [{ ...tool, status }]).get(file);
    const block = page.match(/<details class="link-report">([\s\S]*?)<\/details>/)[1];
    const href = block.match(/href="(mailto:[^"]+)"/)[1].replaceAll('&amp;', '&');
    const draft = new URL(href);
    assert.equal(decodeURIComponent(draft.pathname), tool.contact);
    assert.deepEqual([...draft.searchParams.keys()], ['subject', 'body']);
    const subject = draft.searchParams.get('subject');
    const body = draft.searchParams.get('body');
    for (const text of [subject, body]) {
      assert.ok(text.includes(tool.name) && text.includes(tool.id));
    }
    assert.ok(body.includes('\r\n' + tool.live_url + '\r\n'));
    const plain = block.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
    assert.ok(plain.includes('value="' + tool.contact + '"'));
    assert.ok(plain.includes('value="' + subject + '"'));
    assert.ok(plain.includes(body.replaceAll('\r\n', '\n')));
    assert.doesNotMatch(block, /<form|<script|<test>|onclick|onsubmit/);
  });
}

test('unapproved, missing and unsafe mailboxes cannot create reports or recipients', () => {
  for (const patch of [{ contactApproved: false }, { contactApproved: undefined },
    { contact: null }, { contact: 'a@example.org?bcc=b@example.org' },
    { contact: 'a@example.org\r\nBcc: b@example.org' }, { contact: 'a@example.org,b@example.org' }]) {
    const record = { ...tool, status: 'archived', ...patch };
    const pages = generate(home, [record]);
    for (const html of pages.values()) assert.doesNotMatch(html, /mailto:|link-report|Author contact:/);
    assert.deepEqual(productionInputs([record]).emailRecipients, []);
  }
});

test('retirement keeps attribution and citation but removes contact and discovery', () => {
  const retired = { ...tool, status: 'retired' };
  const pages = generate(home, [retired]);
  assert.match(pages.get(file), /Retired/);
  assert.ok(pages.get(file).includes(tool.author));
  assert.match(pages.get(file), /How to cite this tool/);
  for (const [path, html] of pages) {
    assert.ok(!html.includes(tool.contact));
    assert.doesNotMatch(html, /mailto:|link-report|Navigate to tool/);
    if (path !== file) assert.ok(!html.includes(file));
  }
  assert.ok(!searchData([retired]).includes(tool.id));
  assert.deepEqual(productionInputs([retired]), { exportRecords: [], linkChecks: [], emailRecipients: [] });
});

test('demo reports remain inert even if the demo flag is lost', () => {
  for (const item of demos) {
    for (const demo of [true, false]) {
      const page = generate(home, [{ ...item, demo }]).get(item.id.toLowerCase() + '/index.html');
      assert.match(page, /Preview a broken link report/);
      assert.ok(page.includes(item.contact) && page.includes(item.live_url));
      assert.doesNotMatch(page, /mailto:|<form/);
    }
  }
});
