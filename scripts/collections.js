const demos = require('../data/demo.json');

const demoIds = new Set(demos.map(tool => tool.id));

function isPreview(tool) {
  return tool.demo !== false || demoIds.has(tool.id);
}

// Only use the curator-approved public mailbox. Never infer it from attribution.
function publicContact(tool) {
  if (!['active', 'archived'].includes(tool.status) || tool.contactApproved !== true) return '';
  const address = tool.contact;
  if (typeof address !== 'string' ||
      !/^[a-z0-9_+-]+(?:\.[a-z0-9_+-]+)*@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(address)) return '';
  return address;
}

function previewRecords(records = demos) {
  for (const tool of records) {
    if (tool.demo !== true || !/^WM-9[0-9]{5}$/.test(tool.id) ||
        !['active', 'archived'].includes(tool.status) ||
        ![tool.live_url, tool.source_url].filter(Boolean).every(url =>
          new URL(url).origin === 'https://example.invalid') ||
        (tool.contact && !/^[a-z0-9-]+@example\.invalid$/.test(tool.contact))) {
      throw Error('Invalid preview record: ' + tool.id);
    }
  }
  return records;
}

// Only explicitly non-demo records may enter downstream jobs.
function productionInputs(records) {
  const eligible = records.filter(tool => tool.status !== 'retired' && !isPreview(tool));
  return {
    exportRecords: eligible,
    linkChecks: eligible.map(tool => ({ id: tool.id, url: tool.live_url })),
    emailRecipients: eligible.map(publicContact).filter(Boolean)
  };
}

module.exports = { previewRecords, productionInputs, publicContact, isPreview };
