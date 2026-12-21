const { publicContact } = require('./collections');
const { current } = require('./maintenance');

function previews(records, history) {
  const result = [];
  const seen = new Set();
  for (const tool of records) {
    const entry = current(tool, history);
    const to = publicContact(tool);
    if (!entry?.streak || !to) continue;
    const run = entry.cycles[entry.latest];
    if (run.outcome !== 'failed' || run.reminder?.state !== 'pending') continue;
    const key = tool.id + '/' + entry.latest;
    if (run.reminder.key !== key || seen.has(key)) continue;
    seen.add(key);
    result.push({
      key, to,
      subject: 'WaymarkOER link check for ' + tool.id,
      text: [
        'We could not verify ' + tool.name + ' during the ' + entry.latest + ' monthly check.',
        'The listing is in the Graveyard. Please check ' + tool.live_url + '.',
        'If the address has changed, request an update through Contribute using ' + tool.id + '.',
        'If the tool is permanently withdrawn, use the retirement form. A curator will confirm your request.'
      ].join('\n')
    });
  }
  return result;
}

// No transport is configured by the preview or CLI. A future provider must
// honor the stable key. Persist a claim before any external operation.
async function processReminder(tool, history, config = {}) {
  const [message] = previews([tool], history);
  if (!message || config.enabled !== true) return message;
  const mailbox = contact => publicContact({ contact, status: 'active', contactApproved: true });
  if (!config.verified || config.verified !== config.sender || !mailbox(config.sender) ||
      config.dedicated !== true || config.monitored !== true || !mailbox(config.replyTo) ||
      typeof config.provider !== 'function' || typeof config.persist !== 'function') {
    throw Error('Require a dedicated verified sender, monitored replies and durable provider configuration');
  }
  const entry = history[tool.id];
  const reminder = entry.cycles[entry.latest].reminder;
  reminder.state = 'claimed';
  await config.persist(history);
  try {
    await config.provider({ ...message, from: config.sender, replyTo: config.replyTo });
    reminder.state = 'delivered';
    reminder.notifiedAt = new Date().toISOString();
  } catch {
    reminder.state = 'error';
    reminder.failedAt = new Date().toISOString();
  }
  await config.persist(history);
  return reminder.state;
}

module.exports = { previews, processReminder };
