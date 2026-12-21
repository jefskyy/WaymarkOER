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
