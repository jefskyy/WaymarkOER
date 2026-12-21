const fs = require('node:fs');
const path = require('node:path');
const { isPreview } = require('./collections');

const offsets = [2, 720, 1440, 2160]; // minutes from the first failure
const monthNumber = month => Number(month.slice(0, 4)) * 12 + Number(month.slice(5));

function eligible(tool) {
  return !isPreview(tool) && /^WM-[0-8]\d{5}$/.test(tool.id) &&
    ['active', 'archived'].includes(tool.status);
}

function current(tool, history) {
  const entry = history[tool.id];
  return eligible(tool) && entry?.url === tool.live_url ? entry : undefined;
}

function classify(tool, event) {
  if (['blocked', 'outage'].includes(event.error) || [401, 403, 429].includes(event.status)) return 'blocked';
  if (event.error === 'timeout' || [404, 410, 500, 502, 503, 504].includes(event.status)) return 'failure';
  if (event.status === 200 && event.finalUrl === tool.live_url &&
      (event.resourceId ? event.resourceId === tool.id : event.title === tool.name)) return 'match';
  return 'unconfirmed';
}

// Events are supplied by a local fixture. A scheduled month belongs to the
// original observation even when its last retry falls in the next month.
function observe(tool, history, event) {
  if (!eligible(tool) || event.id !== tool.id || event.url !== tool.live_url) return false;
  const { cycle, at } = event;
  const time = Date.parse(at);
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(cycle) || !Number.isFinite(time) ||
      new Date(time).toISOString() !== at) throw Error('Expected UTC ISO timestamp and YYYY-MM cycle');
  const entry = current(tool, history) || { url: tool.live_url, cycles: {}, streak: 0 };
  const previous = entry.latest;
  if (previous && (cycle < previous || at <= entry.lastCheck)) return false;
  const result = classify(tool, event);
  const month = entry.cycles[cycle];
  if (!month && (cycle !== at.slice(0, 7) || (previous && entry.cycles[previous].due))) return false;
  if (month?.due && at < month.due) return false;
  if (month?.outcome && !(month.outcome === 'failed' && result === 'match')) return false;

  const run = entry.cycles[cycle] ??= { observations: [], failures: 0 };
  history[tool.id] = entry;
  entry.latest = cycle;
  entry.lastCheck = at;
  run.observations.push({ at, result, status: event.status, error: event.error });
  if (result === 'match') {
    run.outcome = 'healthy';
    delete run.due;
    entry.lastSuccess = at;
    entry.streak = 0;
    delete entry.firstFailure;
  } else if (result === 'failure') {
    run.started ??= at;
    const minutes = offsets[run.failures++];
    if (minutes !== undefined) {
      run.due = new Date(Date.parse(run.started) + minutes * 60000).toISOString();
    } else {
      delete run.due;
      run.outcome = 'failed';
      run.confirmed = at;
      const consecutive = previous && entry.lastFailed &&
        monthNumber(cycle) === monthNumber(entry.lastFailed) + 1;
      entry.streak = consecutive ? entry.streak + 1 : 1;
      if (entry.streak === 1) entry.firstFailure = run.started;
      entry.lastFailed = cycle;
    }
  } else {
    // An inconclusive result consumes no failure slot.
    run.due = new Date(time + 120000).toISOString();
  }
  return true;
}

function schedule(records, history) {
  return records.filter(eligible).map(tool => {
    const entry = current(tool, history);
    const cycle = entry?.latest;
    const due = entry?.cycles[cycle].due;
    if (!cycle) return { id: tool.id, due: 'initial' };
    if (due) return { id: tool.id, cycle, due };
    const next = new Date(cycle + '-01T00:00:00.000Z');
    next.setUTCMonth(next.getUTCMonth() + 1);
    return { id: tool.id, cycle: next.toISOString().slice(0, 7), due: next.toISOString() };
  });
}

function save(history, file = path.join(__dirname, '../data/link-history.json')) {
  fs.writeFileSync(file + '.tmp', JSON.stringify(history, null, 2) + '\n');
  fs.renameSync(file + '.tmp', file);
}

if (require.main === module) {
  const records = require('../data/sources.json');
  const history = require('../data/link-history.json');
  if (process.argv[2]) {
    const event = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
    const tool = records.find(t => t.id === event.id);
    if (!tool || !observe(tool, history, event)) throw Error('Ineligible, duplicate or out-of-schedule observation');
    save(history);
  }
  console.log(JSON.stringify(schedule(records, history), null, 2));
}
module.exports = { observe, schedule, save, current };
