const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { exportFiles } = require('../scripts/export');
const { generate } = require('../scripts/pages');
const demos = require('../data/demo.json');
const root = path.resolve(__dirname, '..');

function checkLinks(files) {
  let count = 0;
  for (const [file, html] of files) {
    if (!file.endsWith('.html')) continue;
    for (const [, raw] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const url = new URL(raw, 'https://local.invalid/' + file);
      if (url.origin !== 'https://local.invalid') {
        assert.equal(url.protocol, 'https:');
        continue;
      }
      const target = decodeURIComponent(url.pathname.slice(1));
      assert.ok(files.has(target), file + ' → ' + raw);
      if (url.hash) assert.ok(files.get(target).includes('id="' + url.hash.slice(1) + '"'), raw);
      count++;
    }
  }
  return count;
}

test('isolated export contains only the static shell and required public assets', t => {
  const files = exportFiles();
  for (const [file, value] of files) {
    assert.match(file, /^(?:index|sitemap|graveyard(?:-map)?|licensing|rubric)\.html$|^(?:js|css|assets)\/[^.]/);
    if (file.endsWith('.html') || file === 'js/search-data.js') {
      for (const tool of demos) {
        for (const field of ['name','id','contact','institution','author','course','outcome']) {
          if (tool[field]) assert.ok(!value.includes(tool[field]), file + ' leaked ' + field);
        }
      }
    }
  }
  assert.match(files.get('js/search-data.js'), /"tools": \[\]/);
  assert.match(files.get('index.html'), /No active tools/);
  assert.match(files.get('graveyard-map.html'), /No archived tools/);
  t.diagnostic(checkLinks(files) + ' internal export references');
});

test('all preview links, fragments, scripts and images resolve locally', t => {
  const files = generate(fs.readFileSync(path.join(root, 'index.html'), 'utf8'), demos);
  for (const folder of ['js', 'assets', 'css']) {
    for (const name of fs.readdirSync(path.join(root, folder), { recursive: true })) {
      const file = path.join(root, folder, name);
      if (fs.statSync(file).isFile()) files.set(folder + '/' + name.replaceAll('\\', '/'), '');
    }
  }
  t.diagnostic(checkLinks(files) + ' internal preview references');
});
