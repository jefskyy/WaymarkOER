const test = require('node:test');
const assert = require('node:assert/strict');
const { curate } = require('../scripts/curate');
const { generate, searchData } = require('../scripts/pages');
const { forms } = require('../scripts/forms');
const { criteria } = require('../scripts/reviews');
const home = require('node:fs').readFileSync(require.resolve('../index.html'), 'utf8');
const empty = { records: [], reviews: {} };
const review = { human: true, date: '2026-12-20',
  findings: Object.fromEntries(criteria.listed.map(k => [k, 'Pass'])) };
function issue(form, fields) {
  return form.body.filter(f => f.id).map(({ id, attributes: a }) =>
    '### ' + a.label + '\n\n' + (fields[id] ?? a.options?.[0] ?? 'Sample')).join('\n\n');
}
const request = { action: 'submit', approved: true, issue: 100, review,
  body: issue(forms.submit, { topic: 'Statics', contact: 'test@example.invalid',
    url: 'https://example.invalid/tool', format: 'PDF', code: 'None' }) };

test('only a human can approve a listing with verified licenses and proofreading', () => {
  for (const key of ['proofread', 'licenses', 'freeWithoutLogin']) {
    assert.throws(() => curate(empty, { ...request,
      review: { ...review, findings: { ...review.findings, [key]: 'Not Applicable' } } }), /human/);
  }
  assert.throws(() => curate(empty, { ...request, approved: false }), /approval/);
  assert.throws(() => curate(empty, { ...request, review: { ...review, human: false } }), /human/);
});

test('issue replay preserves a unique listing across all discovery paths', () => {
  const state = curate(empty, request);
  assert.deepEqual(curate(state, request), state);
  assert.equal(state.id, 'WM-000001');
  assert.equal(curate(state, { ...request, issue: 101 }).id, 'WM-000002');
  const pages = generate(home, state.records, state.reviews);
  assert.ok(pages.has('wm-000001/index.html'));
  assert.match(pages.get('index.html'), /data-branches="[^"]*WM-000001/);
  assert.match(pages.get('sitemap.html'), /wm-000001\/index.html/);
  assert.match(searchData(state.records), /WM-000001/);
});
