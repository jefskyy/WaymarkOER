const fs = require('node:fs');
const path = require('node:path');
const { answers, forms } = require('./forms');
const { assess, criteria } = require('./reviews');
const { resolveSubjects } = require('./topics');
const { publicContact } = require('./collections');
const { disciplines, topics } = require('../data/topics.json');

function validate(tool, review) {
  if (!assess(review).quality || !criteria.listed.every(k => review.findings[k] === 'Pass')) {
    throw Error('Require a dated human review with all listing checks passed');
  }
  if (tool.status !== 'retired' && !publicContact(tool)) throw Error('Verify public contact and consent');
  for (const key of ['name', 'description', 'author', 'institution', 'media', 'outcome', 'content']) {
    if (typeof tool[key] !== 'string' || !tool[key].trim()) throw Error('Missing ' + key);
  }
  if (!tool.live_url || !tool.citation?.preferred?.trim()) throw Error('Require URL and citation');
  for (const value of [tool.live_url, tool.source_url].filter(v => v !== undefined)) {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password) throw Error('Expected HTTPS');
  }
  resolveSubjects(tool);
}

function approvedRecords(records, reviews) {
  const seen = new Set();
  for (const tool of records) {
    if (!/^WM-[0-8]\d{5}$/.test(tool.id) || tool.id === 'WM-000000' || tool.demo !== false ||
        !['active', 'archived', 'retired'].includes(tool.status) || !Array.isArray(tool.issues) ||
        !tool.issues.length) throw Error('Invalid curated record');
    for (const issue of tool.issues) {
      if (!Number.isSafeInteger(issue) || issue < 1 || seen.has(issue)) throw Error('Invalid or duplicate issue');
      seen.add(issue);
    }
    if (tool.status === 'retired' && ('contact' in tool || 'contactApproved' in tool)) {
      throw Error('Remove retired contact');
    }
    validate(tool, reviews[tool.id]);
  }
  return records;
}

function allocate(records) {
  const taken = new Set(records.map(t => t.id));
  for (let n = 1; n < 900000; n++) {
    const id = 'WM-' + String(n).padStart(6, '0');
    if (!taken.has(id)) return id;
  }
  throw Error('No Waymark IDs available');
}

function curate(state, decision) {
  const { records, reviews, history = {} } = structuredClone(state);
  const { issue, body, review } = decision;
  if (!Number.isSafeInteger(issue) || issue < 1 || decision.approved !== true) {
    throw Error('Require curator approval and a GitHub issue number');
  }
  const prior = records.find(t => t.issues.includes(issue));
  if (prior) return { records, reviews, history, id: prior.id };
  if (['update', 'retire'].includes(decision.action)) {
    const fields = answers(body, forms[decision.action]);
    const tool = records.find(t => t.id === fields.waymark);
    if (!tool || tool.status === 'retired') throw Error('Unknown or retired Waymark ID');
    const confirmation = decision.confirmation;
    if (!publicContact(tool) || confirmation?.manual !== true ||
        confirmation.address !== tool.contact || confirmation.issue !== issue) {
      throw Error('Require manual confirmation through existing contact for this issue');
    }
    tool.issues.push(issue);
    if (decision.action === 'retire') {
      if (history[tool.id]) require('./maintenance').resolvePending(history[tool.id], 'retired');
      tool.status = 'retired';
      delete tool.contact;
      delete tool.contactApproved;
    } else {
      const patch = decision.changes;
      const allowed = ['name', 'description', 'author', 'institution', 'course', 'outcome',
        'media', 'subjects', 'live_url', 'source_url', 'content', 'code', 'citation', 'contact'];
      if (!patch || !Object.keys(patch).length || Object.keys(patch).some(k => !allowed.includes(k))) {
        throw Error('Expected editable listing fields');
      }
      if (Object.hasOwn(patch, 'contact') && decision.contactConsent !== true) {
        throw Error('Require consent for replacement address');
      }
      const entry = history[tool.id];
      if (entry && patch.live_url && patch.live_url !== tool.live_url) {
        require('./maintenance').resolvePending(entry, 'replaced');
        entry.url = patch.live_url;
        entry.streak = 0;
        delete entry.firstFailure;
        delete entry.lastSuccess;
        delete entry.lastFailed;
      }
      Object.assign(tool, patch, { verified: review?.date });
      validate(tool, review);
      reviews[tool.id] = review;
    }
    return { records, reviews, history, id: tool.id };
  }
  if (decision.action !== 'submit') throw Error('Unknown request');
  const fields = answers(body);
  const topic = fields.topic === 'Create a new topic' ? decision.approvedTopic :
    Object.keys(topics).find(key => topics[key].name === fields.topic);
  const subjects = fields.disciplines.split(/,\s*/).map(label => ({
    topic, discipline: Object.keys(disciplines).find(key => disciplines[key] === label)
  }));
  const metadata = fields.format === 'HTML' ? decision.metadata : fields;
  const id = allocate(records);
  const tool = {
    id, issues: [issue], demo: false, status: 'active', subjects,
    name: metadata?.name, description: metadata?.description, media: fields.format,
    author: fields.author, institution: fields.institution, course: fields.course,
    outcome: fields.outcome, live_url: fields.url, content: fields.content,
    code: fields.code === 'None' ? '' : fields.code, citation: { preferred: fields.citation },
    contact: fields.contact, contactApproved: true, verified: review?.date
  };
  validate(tool, review);
  records.push(tool);
  reviews[id] = review;
  return { records, reviews, history, id };
}

module.exports = { curate, approvedRecords };

if (require.main === module) {
  const root = path.resolve(__dirname, '..');
  const state = { history: require('../data/link-history.json'), records: require('../data/sources.json'), reviews: require('../data/reviews.json') };
  const result = curate(state, JSON.parse(fs.readFileSync(process.argv[2], 'utf8')));
  const pages = require('./pages');
  const output = pages.build(result.records, result.reviews, result.history);
  for (const [key, value] of [['reviews', result.reviews], ['sources', result.records], ['link-history', result.history]]) {
    const file = path.join(root, 'data', key + '.json');
    const original = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (JSON.stringify(original) === JSON.stringify(value)) continue;
    fs.writeFileSync(file + '.tmp', JSON.stringify(value, null, 2) + '\n');
    fs.renameSync(file + '.tmp', file);
  }
  pages.write(output);
  console.log(result.id);
}
