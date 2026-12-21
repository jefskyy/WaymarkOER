const fs = require('node:fs');
const path = require('node:path');
const { isPreview, publicContact } = require('./collections');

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
  if ((event.error && event.error !== 'timeout') || [401, 403, 429].includes(event.status)) return 'blocked';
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
  const elapsedMonths = monthNumber(at.slice(0, 7)) - monthNumber(cycle);
  if (elapsedMonths < 0 || elapsedMonths > (month ? 1 : 0)) return false;
  if (!month && previous && entry.cycles[previous].due) {
    const pending = entry.cycles[previous];
    // Do not start a second cycle while the original retry window is open.
    if (pending.started && time < Date.parse(pending.started) + 36 * 3600000) return false;
    pending.outcome = 'inconclusive';
    delete pending.due;
  }
  // Positive identity evidence can end a pending cycle immediately.
  if (month?.due && at < month.due && result !== 'match') return false;
  if (month?.outcome && !(month.outcome === 'failed' && result === 'match')) return false;

  if (!month && previous) {
    const prior = entry.cycles[previous].reminder;
    if (prior?.state === 'pending') prior.state = 'superseded';
  }
  const run = entry.cycles[cycle] ??= { url: tool.live_url, observations: [], failures: 0 };
  if (run.url !== tool.live_url) return false;
  history[tool.id] = entry;
  entry.latest = cycle;
  entry.lastCheck = at;
  run.observations.push({ at, result, status: Number.isInteger(event.status) ? event.status : undefined,
    error: ['blocked', 'timeout', 'outage'].includes(event.error) ? event.error : undefined });
  if (result === 'match') {
    run.outcome = 'healthy';
    delete run.due;
    entry.lastSuccess = at;
    entry.streak = 0;
    resolvePending(entry, 'recovered');
    delete entry.firstFailure;
  } else if (result === 'failure') {
    run.started ??= at;
    const minutes = offsets[run.failures++];
    if (minutes !== undefined) {
      // Keep the original offsets, but never count rapid catch-up runs as retries.
      const target = Date.parse(run.started) + minutes * 60000;
      run.due = new Date(Math.max(target, time + 120000)).toISOString();
    } else {
      delete run.due;
      run.outcome = 'failed';
      run.confirmed = at;
      const consecutive = entry.streak > 0 && entry.lastFailed &&
        monthNumber(cycle) === monthNumber(entry.lastFailed) + 1;
      entry.streak = consecutive ? entry.streak + 1 : 1;
      if (entry.streak === 1) entry.firstFailure = run.started;
      entry.lastFailed = cycle;
      if (entry.streak === 3 && !followUps([tool], history).length) {
        run.followUp = {
          reference: 'local/' + tool.id + '/' + cycle,
          state: 'open', created: at,
          title: 'Confirm continued availability of ' + tool.id,
          body: 'Three consecutive monthly checks failed. Confirm the next step with the author through the existing contact. Keep the listing archived unless recovery or withdrawal is confirmed.'
        };
      }
      if (publicContact(tool)) {
        run.reminder = { key: tool.id + '/' + cycle, state: 'pending', created: at };
      }
    }
  } else {
    // An inconclusive result consumes no failure slot.
    run.due = new Date(time + 120000).toISOString();
  }
  return true;
}

function resolvePending(entry, reason) {
  for (const run of Object.values(entry.cycles)) {
    if (run.reminder?.state === 'pending') run.reminder.state = 'cancelled';
    if (run.followUp?.state === 'open') run.followUp.state = reason;
    if (run.due) {
      delete run.due;
      run.outcome = 'cancelled';
    }
  }
}

function followUps(records, history) {
  const seen = new Set();
  return records.flatMap(tool => {
    if (seen.has(tool.id)) return [];
    seen.add(tool.id);
    const entry = current(tool, history);
    return entry ? Object.values(entry.cycles).map(run => run.followUp)
      .filter(item => item?.state === 'open') : [];
  });
}

function publicRecords(records, history = require('../data/link-history.json')) {
  return records.map(tool => {
    const entry = current(tool, history);
    if (!entry) return tool;
    const status = entry.streak ? 'archived' : entry.lastSuccess ? 'active' : tool.status;
    const verified = entry.lastSuccess?.slice(0, 10);
    const archivedAt = entry.cycles[entry.lastFailed]?.confirmed;
    return { ...tool, status, archivedAt, verified: verified > tool.verified ? verified : tool.verified };
  });
}

function schedule(records, history) {
  return records.filter(eligible).map(tool => {
    const entry = current(tool, history);
    const cycle = entry?.latest;
    const due = entry?.cycles[cycle].due;
    if (!cycle) return { id: tool.id, due: 'initial' };
    const started = entry.cycles[cycle].started;
    const windowEnd = started && Date.parse(started) + 36 * 3600000;
    if (due && (due.slice(0, 7) === cycle || Date.parse(due) <= windowEnd)) {
      return { id: tool.id, cycle, due };
    }
    const next = new Date(cycle + '-01T00:00:00.000Z');
    next.setUTCMonth(next.getUTCMonth() + 1);
    const nextCycle = next.toISOString().slice(0, 7);
    const earliest = new Date(Math.max(Date.parse(entry.lastCheck) + 1, due ? Date.parse(due) : 0));
    return { id: tool.id, cycle: nextCycle, due: (next < earliest ? earliest : next).toISOString() };
  });
}

function save(history, file = path.join(__dirname, '../data/link-history.json')) {
  fs.writeFileSync(file + '.tmp', JSON.stringify(history, null, 2) + '\n');
  fs.renameSync(file + '.tmp', file);
}

module.exports = { observe, schedule, save, current, publicRecords, resolvePending, followUps };

if (require.main === module) {
  const records = require('../data/sources.json');
  const history = require('../data/link-history.json');
  if (process.argv[2]) {
    const event = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
    const tool = records.find(t => t.id === event.id);
    if (!tool || !observe(tool, history, event)) throw Error('Ineligible, duplicate or out-of-schedule observation');
    const output = require('./pages').build(records, require('../data/reviews.json'), history);
    save(history);
    require('./pages').write(output);
  }
  const { previews } = require('./reminders');
  console.log(JSON.stringify({ schedule: schedule(records, history), reminders: previews(records, history), followUps: followUps(records, history) }, null, 2));
}
