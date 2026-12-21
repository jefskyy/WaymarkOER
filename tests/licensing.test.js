const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const read = file => fs.readFileSync(require.resolve('../' + file), 'utf8');
const guide = read('licensing.html');
const cc = 'https://creativecommons.org/licenses/by-nc/4.0/';
const polyform = 'https://polyformproject.org/licenses/noncommercial/1.0.0';

test('Contribute links to a static guide with review status and a return path', () => {
  const contribute = read('index.html').split('id="contribute"')[1].split('</section>')[0];
  assert.match(contribute, /href="licensing.html"/);
  assert.match(guide, /href="index.html#contribute"/);
  assert.match(guide, /Legal review is pending/);
  assert.doesNotMatch(guide, /<script/);
});

for (const id of ['document', 'simulation']) {
  test(id + ' notice identifies its materials and links only applicable terms', () => {
    const notice = guide.split('data-example="' + id + '">')[1].split('</blockquote>')[0];
    assert.ok(guide.includes('href="#' + id + '"') && guide.includes('id="' + id + '"'));
    const links = [...notice.matchAll(/href="([^"]+)"/g)].map(match => match[1]);
    assert.deepEqual(links, id === 'document' ? [cc] : [cc, polyform]);
    assert.match(notice, /diagrams/);
    assert.match(notice, /\[creator\]/);
    if (id === 'simulation') {
      assert.match(notice, /embedded JavaScript/);
      assert.match(notice, /Required Notice: Copyright/);
    }
  });
}
