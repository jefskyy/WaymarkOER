const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { generate } = require('../scripts/pages');
const records = [...require('../data/demo.json'), ...require('../scripts/maintenance').publicRecords(require('../data/sources.json'))];
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8').replaceAll('\r\n', '\n');
const home = read('index.html');
const tool = { ...records[0], demo: false };
const address = tool.id.toLowerCase() + '/index.html';

test('static output is current and readable without scripts', () => {
  for (const [file, html] of generate(home, records)) {
    assert.equal(read(file), html);
    if (file !== 'index.html' && file !== 'graveyard-map.html') {
      const archived = records.find(t => t.status === "archived" && file === t.id.toLowerCase() + "/index.html");
      const publicPage = html.replace(/<details class="link-report">[\s\S]*?<\/details>/, '');
      const checked = archived ? publicPage.replace("Author contact: " + archived.contact, "") : publicPage;
      const enhancement = '<script defer src="../js/citations.js"></script>';
      if (file.startsWith('wm-')) {
        assert.ok(checked.includes(enhancement));
        assert.match(checked, /<h3>APA 7<\/h3>.*<h3>IEEE<\/h3>/s);
      }
      assert.doesNotMatch(checked.replace(enhancement, ''), /<script|example\.invalid/);
      if (records.some(t => t.status === 'retired' && file === t.id.toLowerCase() + '/index.html')) continue;
      assert.ok([home, read('graveyard.html')].some(page => page.includes('href="' + file + '"')));
    }
  }
});
test('moving a resource updates its destination and citation URLs', () => {
  const original = { ...tool, live_url: 'https://example.org/old' };
  const first = generate(home, [original]).get(address);
  const moved = generate(home, [{ ...original, live_url: 'https://example.org/new' }]).get(address);
  assert.equal(first.replaceAll(original.live_url, 'https://example.org/new'), moved);
  assert.ok(moved.includes('href="' + tool.source_url + '"'));
});
test('reject duplicate and malformed IDs before writing', () => {
  assert.throws(() => generate(home, [tool, tool]), /Duplicate ID/);
  assert.throws(() => generate(home, [{ ...tool, id: '../' }]), /Invalid ID/);
});
test('multiple records, optional fields and text escaping', () => {
  const second = { ...tool, id: 'WM-900002', name: '<Test>', source_url: null, badge: null };
  const pages = generate(home, [tool, second]);
  const html = pages.get('wm-900002/index.html');
  assert.match(html, /&lt;Test&gt;/);
  assert.doesNotMatch(html, /View Source|class="badge"/);
  assert.match(pages.get(address), /View Source/);
});

test('one Teapot Truss card per view describes both Statics paths', () => {
  for (const [file, html] of generate(home, [records[0]])) {
    if (file !== 'index.html' && !file.startsWith('wm-')) continue;
    assert.equal(html.match(/<article class="tool-card">/g)?.length, 1);
    assert.match(html, />Teapot Truss<\/h[12]>/);
    assert.match(html, /Statics in Civil Engineering<br>Statics in Mechanical Engineering/);
  }
});

test('a tool lists only its selected pairs, even for shared topics', () => {
  const subjects = [
    { discipline: 'civil', topic: 'statics' },
    { discipline: 'mechanical', topic: 'heat-transfer' }
  ];
  for (const [file, html] of generate(home, [{ ...tool, subjects }])) {
    if (file !== 'index.html' && !file.startsWith('wm-')) continue;
    assert.match(html, /Statics in Civil Engineering<br>Heat Transfer in Mechanical Engineering/);
    assert.doesNotMatch(html, /Statics in Mechanical|Heat Transfer in Civil/);
  }
});

test('reject missing, unknown, unapproved and repeated subjects', () => {
  const civil = { discipline: 'civil', topic: 'statics' };
  const build = subjects => generate(home, [{ ...tool, subjects }]);
  assert.throws(() => build([]), /Missing subjects/);
  assert.throws(() => build([{ ...civil, topic: 'constructor' }]), /Unknown topic/);
  assert.throws(() => build([{ ...civil, discipline: 'unknown' }]), /Unknown discipline/);
  assert.throws(() => build([{ ...civil, topic: 'heat-transfer' }]), /Unapproved pair/);
  assert.throws(() => build([civil, civil]), /Duplicate pair/);
});

test('both Statics branches link to the same page and empty branches disappear', () => {
  const index = generate(home, [tool]).get('sitemap.html');
  assert.deepEqual(index.match(/<h[23]>.*?<\/h[23]>/g), [
    '<h2>Civil Engineering</h2>', '<h3>Statics</h3>',
    '<h2>Mechanical Engineering</h2>', '<h3>Statics</h3>'
  ]);
  const link = `<a href="${address}">Teapot Truss</a>`;
  for (const branch of index.split('<h3>Statics</h3>').slice(1)) {
    assert.equal(branch.split(link).length, 2);
  }
  const empty = generate(home, []).get('sitemap.html');
  assert.doesNotMatch(empty, /<h[23]>|<ul>/);
  assert.match(empty, /No tools/);
});

test('map cards distinguish external actions from permanent links and demo controls', () => {
  const external = { ...tool, live_url: 'https://example.org/test-tool' };
  const html = generate(home, [external]).get('index.html');
  assert.ok(html.includes('<a class="button" href="https://example.org/test-tool" target="_blank" rel="noopener noreferrer">Navigate to tool</a>'));
  assert.ok(html.includes('class="permalink" href="' + address + '"'));
  assert.match(home, /<button hidden type="button" class="button">Navigate to tool/);
});
