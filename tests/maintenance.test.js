const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { observe, schedule, save } = require('../scripts/maintenance');
const tool = { ...require('../data/demo.json')[0], demo: false, id: 'WM-000001', issues: [1] };
const dates = [0, 2, 720, 1440, 2160];
function event(minutes, cycle = '2027-01', extra = {}) {
  const at = new Date(Date.parse(cycle + '-01T00:00:00Z') + minutes * 60000).toISOString();
  return { id: tool.id, url: tool.live_url, cycle, at, status: 404, ...extra };
}
const healthy = { status: 200, finalUrl: tool.live_url, title: tool.name };
function fail(history, month) {
  for (const minute of dates) assert.ok(observe(tool, history, event(minute, month)));
}

test('due times survive separate runs and reruns count once', t => {
  const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'waymark-links-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'history.json');
  let history = {};
  for (const minute of dates) {
    if (minute) assert.equal(schedule([tool], history)[0].due, event(minute).at);
    assert.ok(observe(tool, history, event(minute)));
    save(history, file);
    history = JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.equal(observe(tool, history, event(minute)), false);
    assert.equal(history[tool.id].streak, minute === 2160 ? 1 : 0);
  }
  assert.equal(observe(tool, history, event(2200)), false);
  assert.equal(schedule([tool], history)[0].cycle, '2027-02');
});

test('blocked checks, outages, early runs and retry recovery never confirm a failure', () => {
  const h = {};
  observe(tool, h, event(0));
  assert.equal(observe(tool, h, event(1)), false);
  observe(tool, h, event(2, undefined, { status: 403 }));
  observe(tool, h, event(4, undefined, { error: 'outage' }));
  assert.equal(h[tool.id].cycles['2027-01'].failures, 1);
  observe(tool, h, event(6, undefined, healthy));
  assert.equal(h[tool.id].streak, 0);
  assert.equal(schedule([tool], h)[0].cycle, '2027-02');
  assert.equal(observe(tool, h, event(2160)), false);
});

const { publicRecords } = require('../scripts/maintenance');
const { generate, searchData } = require('../scripts/pages');
const home = fs.readFileSync(require.resolve('../index.html'), 'utf8');
function checkViews(history, status) {
  const records = publicRecords([tool], history);
  const pages = generate(home, records);
  const archived = status === 'archived';
  for (const file of ['index.html', 'graveyard-map.html']) {
    const tree = pages.get(file).match(/data-branches="([^"]*)"/)[1];
    assert.equal(tree.includes(tool.id), archived === file.startsWith('graveyard'));
  }
  for (const file of ['sitemap.html', 'graveyard.html']) {
    assert.equal(pages.get(file).includes('wm-000001/index.html'), archived === file.startsWith('graveyard'));
  }
  const page = pages.get('wm-000001/index.html');
  assert.equal(page.includes('Archived link · Graveyard'), archived);
  assert.equal(page.includes('Navigate to tool'), !archived);
  assert.ok(searchData(records).includes('"status": "' + status + '"'));
}

test('only a confirmed failure archives and only the original resource restores all views', () => {
  const h = {};
  for (const minute of dates) {
    observe(tool, h, event(minute));
    checkViews(h, minute === 2160 ? 'archived' : 'active');
  }
  for (const change of [{ title: 'Parking page' }, { finalUrl: 'https://example.invalid/other' },
    { resourceId: 'WM-000002' }]) {
    observe(tool, h, event(2161, undefined, { ...healthy, ...change }));
    checkViews(h, 'archived');
  }
  observe(tool, h, event(2162, undefined, healthy));
  checkViews(h, 'active');
  assert.equal(h[tool.id].streak, 0);
  assert.equal(tool.verified, '2026-12-19');
  const retired = { ...tool, status: 'retired' };
  assert.equal(observe(retired, h, event(0, '2027-02', healthy)), false);
  assert.equal(publicRecords([retired], h)[0].status, 'retired');
  assert.deepEqual(schedule([retired], h), []);
});

const { previews } = require('../scripts/reminders');
test('inert draft data excludes demos, retired and unapproved contacts and suppresses repeats', () => {
  const h = {};
  fail(h, '2027-01');
  const run = h[tool.id].cycles['2027-01'];
  const drafts = () => previews([tool], h);
  assert.equal(drafts()[0].key, 'WM-000001/2027-01');
  assert.match(drafts()[0].text, /Graveyard/);
  assert.equal(JSON.stringify(h).includes(tool.contact), false);
  for (const patch of [{ demo: true }, { status: 'retired' }, { contactApproved: false },
    { contact: 'invalid' }, { id: 'WM-900001', demo: false }]) {
    assert.deepEqual(previews([{ ...tool, ...patch }], h), []);
  }
  for (const state of ['claimed', 'delivered', 'error']) {
    run.reminder.state = state;
    assert.deepEqual(drafts(), []);
  }
  run.reminder.state = 'pending';
  observe(tool, h, event(2165, undefined, healthy));
  assert.equal(run.reminder.state, 'cancelled');
  assert.deepEqual(drafts(), []);
});

const { followUps } = require('../scripts/maintenance');
const { curate } = require('../scripts/curate');
test('January through March produces one follow-up, then recovery clears the streak', () => {
  const h = {};
  const open = () => followUps([tool], h);
  for (const cycle of ['2027-01', '2027-02']) {
    fail(h, cycle);
    assert.deepEqual(open(), []);
  }
  for (const minute of dates) {
    observe(tool, h, event(minute, '2027-03'));
    assert.equal(open().length, minute === 2160 ? 1 : 0);
  }
  const ref = open()[0].reference;
  assert.equal(observe(tool, h, event(2200, '2027-03')), false);
  fail(h, '2027-04');
  assert.deepEqual(open().map(item => item.reference), [ref]);
  observe(tool, h, event(2201, '2027-04', healthy));
  assert.deepEqual(open(), []);
  checkViews(h, 'active');
  fail(h, '2027-05');
  assert.equal(h[tool.id].streak, 1);
  fail(h, '2027-07');
  assert.equal(h[tool.id].streak, 1);
  assert.deepEqual(open(), []);
});

test('confirmed retirement after escalation is permanent and preserves identity', () => {
  const h = {};
  for (const cycle of ['2027-01', '2027-02', '2027-03']) fail(h, cycle);
  const result = curate({ records: [tool], reviews: {}, history: h }, {
    issue: 2, action: 'retire', approved: true,
    body: '### Waymark ID\n\n' + tool.id + '\n\n### Permanent withdrawal\n\nI request permanent retirement',
    confirmation: { manual: true, issue: 2, address: tool.contact }
  });
  assert.equal(result.id, tool.id);
  assert.equal(result.history[tool.id].cycles['2027-03'].followUp.state, 'retired');
  assert.deepEqual(followUps(result.records, result.history), []);
  assert.deepEqual(previews(result.records, result.history), []);
  assert.equal(observe(result.records[0], result.history, event(0, '2027-04', healthy)), false);
  const page = generate(home, result.records).get('wm-000001/index.html');
  assert.match(page, /Retired/);
  assert.ok(!page.includes(tool.contact));
  assert.deepEqual(result.records[0].citation, tool.citation);
});

test('a retry spanning New Year stays in December and a blocked cycle does not extend a streak', () => {
  const h = {};
  const start = Date.parse('2026-12-31T23:59:00Z');
  for (const minute of dates) {
    const at = new Date(start + minute * 60000).toISOString();
    assert.ok(observe(tool, h, event(minute, '2026-12', { at })));
  }
  assert.equal(h[tool.id].streak, 1);
  assert.equal(schedule([tool], h)[0].cycle, '2027-01');
  observe(tool, h, event(2400, '2027-01', { status: 429 }));
  checkViews(h, 'archived');
  fail(h, '2027-02');
  assert.equal(h[tool.id].streak, 1);
  assert.deepEqual(followUps([tool], h), []);
});

test('separate CLI processes rebuild the temporary site and leave curator sources untouched', t => {
  const root = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'waymark-month-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  for (const name of ['scripts', 'data', 'docs/licensing-body.html', 'index.html']) {
    fs.cpSync(path.resolve(__dirname, '..', name), path.join(root, name), { recursive: true });
  }
  const write = (name, value) => fs.writeFileSync(path.join(root, name), JSON.stringify(value));
  const read = name => fs.readFileSync(path.join(root, name), 'utf8');
  const source = { ...tool, citation: { preferred: 'Example reference' } };
  write('data/sources.json', [source]);
  write('data/link-history.json', {});
  write('data/reviews.json', { [tool.id]: { human: true, date: tool.verified,
    findings: Object.fromEntries(require('../scripts/reviews').criteria.listed.map(k => [k, 'Pass'])) } });
  function run(observation) {
    write('observation.json', observation);
    const output = require('node:child_process').execFileSync(process.execPath,
      ['scripts/maintenance.js', 'observation.json'], { cwd: root, encoding: 'utf8' });
    return JSON.parse(output);
  }
  for (const minute of dates) run(event(minute));
  assert.match(read('graveyard.html'), /wm-000001/);
  assert.doesNotMatch(read('sitemap.html'), /wm-000001/);
  assert.equal(run(event(2200, undefined, healthy)).reminders.length, 0);
  assert.match(read('sitemap.html'), /wm-000001/);
  assert.doesNotMatch(read('graveyard.html'), /wm-000001/);
  assert.deepEqual(JSON.parse(read('data/sources.json')), [source]);
});

test('late checks cannot consume missed retries in a burst or revive stale cycles', () => {
  const h = {};
  observe(tool, h, event(0));
  observe(tool, h, event(2160));
  assert.equal(schedule([tool], h)[0].due, event(2162).at);
  for (const minute of [2160.1, 2160.2, 2161]) {
    assert.equal(observe(tool, h, event(minute)), false);
  }
  assert.equal(observe(tool, h, event(0, '2027-01', { at: event(0, '2027-03').at })), false);
  checkViews(h, 'active');
});

test('identified recovery during a long retry window immediately restores an archived listing', () => {
  const h = {};
  fail(h, '2027-01');
  observe(tool, h, event(0, '2027-02'));
  observe(tool, h, event(2, '2027-02'));
  assert.equal(observe(tool, h, event(4, '2027-02', { ...healthy, title: 'Unrelated' })), false);
  checkViews(h, 'archived');
  assert.ok(observe(tool, h, event(5, '2027-02', healthy)));
  checkViews(h, 'active');
  assert.equal(schedule([tool], h)[0].cycle, '2027-03');
  assert.equal(h[tool.id].streak, 0);
});

test('duplicate input rows produce one inert draft and mismatched monthly keys are excluded', () => {
  const h = {};
  fail(h, '2027-01');
  assert.equal(previews([tool, tool], h).length, 1);
  h[tool.id].cycles['2027-01'].reminder.key = 'WM-000001/2026-12';
  assert.deepEqual(previews([tool], h), []);
});

test('blocked checks roll over without trapping the schedule in a past month', () => {
  const h = {};
  const at = '2027-01-31T23:59:00.000Z';
  observe(tool, h, event(0, '2027-01', { at, status: 429 }));
  const [next] = schedule([tool], h);
  assert.equal(next.cycle, '2027-02');
  assert.ok(observe(tool, h, event(0, next.cycle, { at: next.due, ...healthy })));
  assert.equal(h[tool.id].cycles['2027-01'].outcome, 'inconclusive');
  checkViews(h, 'active');
});

test('one open follow-up survives a gap and closes before a new failure streak', () => {
  const h = {};
  for (const month of ['01', '02', '03', '05', '06', '07']) fail(h, '2027-' + month);
  const open = () => followUps([tool, tool], h).map(item => item.reference);
  assert.deepEqual(open(), ['local/WM-000001/2027-03']);
  observe(tool, h, event(2165, '2027-07', healthy));
  assert.deepEqual(open(), []);
  for (const month of ['08', '09', '10']) fail(h, '2027-' + month);
  assert.deepEqual(open(), ['local/WM-000001/2027-10']);
});
