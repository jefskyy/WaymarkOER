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
