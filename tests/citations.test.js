const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { generate } = require('../scripts/pages');
const home = fs.readFileSync(require.resolve('../index.html'), 'utf8');
const demo = require('../data/demo.json')[0];
const tool = { ...demo, demo: false, live_url: 'https://tools.example.org/truss' };

function render(citation, patch = {}) {
  const page = generate(home, [{ ...tool, citation, ...patch }]).get('wm-900001/index.html');
  return page.split('<h2 id="cite-heading">')[1].split('</main>')[0];
}

test('credit the original creators in order and prefer the DOI over the URL', () => {
  const creators = [{ family: 'Lee', initials: 'A. B.' }, { family: 'de Silva', initials: 'C.' }];
  for (const doi of ['10.1234/AbC', 'https://doi.org/10.1234/AbC', 'doi: 10.1234/AbC']) {
    const html = render({ creators, doi, year: 2024, version: '2.1', publisher: 'Example Press',
      type: 'Computer software' });
    assert.ok(html.includes('Lee, A. B., &amp; de Silva, C. (2024). <cite>Teapot Truss</cite> (Version 2.1) [Computer software]. Example Press. https://doi.org/10.1234/AbC'));
    assert.ok(html.includes('[1] A. B. Lee and C. de Silva. <cite>Teapot Truss</cite>. (Version 2.1, 2024). Example Press. doi: 10.1234/AbC.'));
    assert.doesNotMatch(html, /Jane Doe|Waymark|tools.example/);
  }
});

test('archived and active citations retain the original URL as text when DOI is absent or malformed', () => {
  for (const doi of [undefined, 'invalid']) {
    const html = render({ doi });
    assert.equal(html, render({ doi }, { status: 'archived' }));
    assert.equal(html.split(tool.live_url).length, 3);
    assert.doesNotMatch(html, /href=|invalid/);
    assert.ok(html.includes('Dr. Jane Doe'));
  }
});

test('unknown metadata never becomes a publisher, release date or placeholder URL', () => {
  const html = render({}, { demo: true, author: undefined });
  assert.ok(html.includes('<cite>Teapot Truss</cite>. (n.d.).'));
  assert.doesNotMatch(html, /undefined|null|Version|2026|Kettle College|https:|Waymark/);
});

test('preserve the preferred citation first without interpreting it as metadata or markup', () => {
  const html = render({ preferred: 'Original <script> & Co. (1990).', creators: [{ organization: 'Bridge Lab' }] });
  assert.ok(html.includes('<option>Author’s preferred citation</option><option>APA 7</option>'));
  assert.ok(html.includes('Original &lt;script&gt; &amp; Co. (1990).'));
  assert.equal(html.match(/Bridge Lab/g).length, 2);
  assert.equal(html.match(/1990/g).length, 1);
  assert.doesNotMatch(html, /<script>/);
});
