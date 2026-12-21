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

test('confirm against the existing contact, retain identity and permanently retire', () => {
  const state = curate(empty, request);
  const update = { action: 'update', approved: true, issue: 101, review, contactConsent: true,
    body: issue(forms.update, { waymark: state.id }),
    changes: { contact: 'new@example.invalid', live_url: 'https://example.invalid/new' },
    confirmation: { manual: true, issue: 101, address: 'test@example.invalid' } };
  assert.throws(() => curate(state, { ...update, confirmation: undefined }), /confirmation/);
  assert.throws(() => curate(state, { ...update,
    confirmation: { ...update.confirmation, address: update.changes.contact } }), /confirmation/);
  assert.throws(() => curate(state, { ...update, changes: { id: 'WM-000005' } }), /editable/);
  const edited = curate(state, update);
  assert.equal(edited.id, state.id);
  assert.equal(edited.records[0].live_url, update.changes.live_url);
  edited.records[0].status = 'archived';
  const retire = { action: 'retire', approved: true, issue: 102,
    body: issue(forms.retire, { waymark: state.id }),
    confirmation: { ...update.confirmation, issue: 102 } };
  assert.throws(() => curate(edited, retire), /confirmation/);
  retire.confirmation.address = update.changes.contact;
  const retired = curate(edited, retire);
  assert.deepEqual(curate(retired, retire), retired);
  assert.deepEqual(retired.records[0].citation, state.records[0].citation);
  assert.ok(!Object.hasOwn(retired.records[0], 'contact'));
  const pages = generate(home, retired.records, retired.reviews);
  const page = pages.get('wm-000001/index.html');
  assert.match(page, /Retired/);
  assert.match(page, /How to cite/);
  assert.doesNotMatch(page, /@example|mailto:/);
  for (const file of ['index.html', 'sitemap.html', 'graveyard.html', 'graveyard-map.html']) {
    assert.doesNotMatch(pages.get(file), /wm-000001/i);
  }
  assert.doesNotMatch(searchData(retired.records), /WM-000001/);
  assert.deepEqual(require('../scripts/collections').productionInputs(retired.records).linkChecks, []);
  assert.throws(() => curate(retired, { ...update, issue: 103 }), /retired/);
});

test('curator CLI regenerates a temporary preview and leaves no retired contact', t => {
  const fs = require('node:fs');
  const path = require('node:path');
  const { execFileSync } = require('node:child_process');
  const root = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'waymark-curate-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  for (const file of ['scripts', 'data', 'docs/licensing-body.html', 'index.html']) {
    fs.cpSync(path.resolve(__dirname, '..', file), path.join(root, file), { recursive: true });
  }
  const read = file => fs.readFileSync(path.join(root, file), 'utf8');
  const write = (file, value) => fs.writeFileSync(path.join(root, file), JSON.stringify(value));
  write('data/sources.json', []);
  function run(decision) {
    write('decision.json', decision);
    return execFileSync(process.execPath, ['scripts/curate.js', 'decision.json'],
      { cwd: root, encoding: 'utf8' }).trim();
  }
  const id = run(request);
  assert.equal(run(request), id);
  assert.equal(JSON.parse(read('data/sources.json')).length, 1);
  assert.match(read('js/search-data.js'), /WM-000001/);
  assert.match(read('sitemap.html'), /wm-000001/);
  run({ issue: 101, action: 'retire', approved: true,
    body: issue(forms.retire, { waymark: id }),
    confirmation: { manual: true, address: 'test@example.invalid', issue: 101 } });
  assert.match(read('wm-000001/index.html'), /Retired/);
  for (const file of ['data/sources.json', 'index.html', 'wm-000001/index.html', 'js/search-data.js']) {
    assert.doesNotMatch(read(file), /test@example/);
  }
});

test('regeneration rejects missing reviews, duplicate issues and retired contacts', () => {
  const { approvedRecords } = require('../scripts/curate');
  const { records, reviews } = curate(empty, request);
  assert.throws(() => approvedRecords(records, {}), /human/);
  assert.throws(() => approvedRecords([...records, ...records], reviews), /duplicate issue/);
  assert.throws(() => approvedRecords([{ ...records[0], status: 'retired' }], reviews), /contact/);
});

test('a proposed topic needs an approved registry pair before discovery', () => {
  const proposal = { ...request, body: issue(forms.submit, {
    topic: 'Create a new topic', proposal: 'Structural statics', contact: 'test@example.invalid',
    url: 'https://example.invalid/tool', format: 'HTML' }),
    metadata: { name: 'Beam', description: 'Compare reactions' } };
  assert.throws(() => curate(empty, proposal), /Unknown topic/);
  assert.throws(() => curate(empty, { ...proposal, approvedTopic: 'heat-transfer' }), /Unapproved pair/);
  const state = curate(empty, { ...proposal, approvedTopic: 'statics' });
  const pages = generate(home, state.records, state.reviews);
  assert.match(pages.get('sitemap.html'), /Beam/);
  assert.doesNotMatch(pages.get('sitemap.html'), /Heat Transfer|Structural statics/);
});
