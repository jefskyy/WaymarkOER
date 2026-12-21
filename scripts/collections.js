const demos = require('../data/demo.json');
const demoIds = new Set(demos.map(tool => tool.id));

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
  const eligible = records.filter(tool => tool.demo === false && !demoIds.has(tool.id));
  return {
    exportRecords: eligible,
    linkChecks: eligible.map(tool => ({ id: tool.id, url: tool.live_url })),
    emailRecipients: eligible.filter(tool => tool.contact).map(tool => tool.contact)
  };
}

module.exports = { previewRecords, productionInputs };
