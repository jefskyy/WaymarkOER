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
        const names = archived ? [...expected, 'archived'] : expected;
        assert.deepEqual(badges.map(b => b[1]), names.map(name => prefix + 'assets/' + name + '.png'));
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
