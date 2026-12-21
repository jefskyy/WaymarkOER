const test = require('node:test');
const assert = require('node:assert/strict');
const { assess, criteria } = require('../scripts/reviews');
const { generate } = require('../scripts/pages');
const home = require('node:fs').readFileSync(require.resolve('../index.html'), 'utf8');

function review() {
  return {
    human: true, date: '2026-12-19',
    findings: Object.fromEntries(Object.values(criteria).flat().map(key => [key, 'Pass']))
  };
}

for (const [group, fallback] of Object.entries({
  listed: null, classroom: 'Listed', adoptable: 'Classroom Ready', access: 'Adoptable OER'
})) {
  test(group + ' requires evidence and passes for every applicable finding', () => {
    const record = review();
    for (const key of criteria[group]) {
      for (const value of ['Pass', 'Not Applicable', 'Needs Attention', 'unknown', undefined]) {
        record.findings[key] = value;
        const ok = value === 'Pass' || value === 'Not Applicable';
        assert.deepEqual(assess(record), {
          date: record.date,
          quality: ok ? 'Adoptable OER' : fallback,
          accessVerified: group !== 'access' || ok
        }, key + ' = ' + value);
      }
      record.findings[key] = 'Pass';
    }
    for (const key of criteria[group]) record.findings[key] = 'Not Applicable';
    assert.equal(assess(record).quality, fallback);
    assert.equal(assess(record).accessVerified, group !== 'access');
  });
}

test('only dated human findings count', () => {
  for (const patch of [{ human: false }, { human: undefined }, { date: undefined },
    { date: '2026-02-29' }, { date: 'yesterday' }, { date: '2026-1-2' }]) {
    assert.deepEqual(assess({ ...review(), ...patch }),
      { date: null, quality: null, accessVerified: false });
  }
  assert.equal(assess(review()).quality, 'Adoptable OER');
  assert.equal(assess({ ...review(), findings: {} }).quality, null);
});

test('card ignores self-awarded badges and dates when curator evidence is absent', () => {
  const tool = { ...require('../data/demo.json')[0], badge: 'Classroom Ready', reviewed: '2001-01-01' };
  const card = generate(home, [tool], {}).get('wm-900001/index.html');
  assert.doesNotMatch(card, /class="badge"|2001-01-01/);
  assert.match(card, /No dated human review/);
  assert.match(generate(home, [tool]).get('wm-900001/index.html'), /Classroom Ready badge/);
});
