const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { generate } = require('../scripts/pages');
const { criteria } = require('../scripts/reviews');
const home = fs.readFileSync(require.resolve('../index.html'), 'utf8');
const records = require('../data/demo.json');

for (const tool of [records[0], records[2]]) {
  const archived = tool.status === 'archived';
  const map = archived ? 'graveyard-map.html' : 'index.html';
  const page = tool.id.toLowerCase() + '/index.html';
  test(tool.status + ' cards and pages show earned icons and preserve status', () => {
    for (const [exceptions, expected] of [
      [{}, ['adoptable', 'access']],
      [{ editableSource: 'Needs Attention' }, ['classroom', 'access']],
      [{ reset: 'Needs Attention' }, ['access']],
      [{ keyboard: 'Needs Attention' }, ['adoptable']],
      [{ reset: 'Needs Attention', contrastAndCues: undefined }, []]
    ]) {
      const findings = Object.fromEntries(Object.values(criteria).flat().map(k => [k, 'Pass']));
      Object.assign(findings, exceptions);
      const review = { human: true, date: '2026-12-19', findings };
      const pages = generate(home, [tool], { [tool.id]: review });
      for (const file of [map, page]) {
        const html = pages.get(file);
        const prefix = file === page ? '../' : '';
        assert.ok(html.includes('href="' + prefix + 'rubric.html"'));
        const badges = [...html.matchAll(/<img class="badge" src="([^"]+)"[^>]+alt="([^"]+)" title="([^"]+)"/g)];
        const names = archived ? ['archived', ...expected] : expected;
        const files = {
          classroom: 'Gemini_Generated_Image_f3b68b94b3dcc63a.jpeg',
          adoptable: 'Gemini_Generated_Image (2).jpeg',
          archived: 'Gemini_Generated_Image (1).jpeg',
          access: 'access.png'
        };
        assert.deepEqual(badges.map(b => decodeURIComponent(b[1])), names.map(name => prefix + 'assets/' + files[name]));
        for (const name of names) assert.ok(fs.existsSync(require.resolve('../assets/' + files[name])));
        for (const [, , alt, title] of badges) {
          assert.equal(alt, title);
          assert.ok(alt.length > 60);
        }
        assert.match(html, /<time datetime="2026-12-19">2026-12-19<\/time>/);
        if (archived) assert.match(html, /unavailable at its last monthly check/);
      }
    }
  });
}

test('public checklist includes only known findings and matches the static rubric', () => {
  const tool = records[0];
  const findings = { https: 'Pass', reset: 'Not Applicable', keyboard: 'Needs Attention',
    editableSource: '<private>', notes: 'private memo' };
  const pages = generate(home, [tool], { [tool.id]: { human: true, date: '2026-12-19', findings } });
  const rubric = pages.get('rubric.html');
  assert.doesNotMatch(rubric, /<script|undefined/);
  for (const file of ['index.html', 'wm-900001/index.html']) {
    const html = pages.get(file);
    const checklist = html.match(/<details class="assessment">([\s\S]*?)<\/details>/)[1];
    assert.doesNotMatch(checklist, /private|undefined/);
    for (const result of ['Pass', 'Not Applicable', 'Needs Attention', 'Not recorded']) {
      assert.ok(checklist.includes('<strong>' + result + '</strong>'));
    }
    const items = [...checklist.matchAll(/<li>([^<]+) <strong>/g)];
    assert.equal(items.length, Object.values(criteria).flat().length);
    for (const [, label] of items) assert.ok(rubric.includes('<li>' + label + '</li>'));
  }
});

test('the ribbon leads with the latest badge and names dead links without relying on artwork', () => {
  const tool = { ...records[2], archivedAt: '2026-12-18T12:00:00.000Z' };
  const findings = Object.fromEntries(Object.values(criteria).flat().map(k => [k, 'Pass']));
  const review = { human: true, date: '2026-12-20', findings,
    badgeDates: { adoptable: '2026-12-16', access: '2026-12-20' } };
  const pages = generate(home, [tool], { [tool.id]: review });
  for (const file of ['graveyard-map.html', 'wm-900003/index.html']) {
    const html = pages.get(file);
    const keys = [...html.matchAll(/index\.html#about-(\w+)/g)].map(m => m[1]);
    assert.deepEqual(keys, ['access', 'archived', 'adoptable']);
    for (const key of keys) assert.ok(pages.get('index.html').includes('id="about-' + key + '"'));
    assert.match(html, /alt="Archived · Dead link\./);
  }
});
