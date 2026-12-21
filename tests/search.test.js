const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { searchData } = require('../scripts/pages');
const { search } = require('../js/search');
const records = [...require('../data/demo.json'), ...require('../scripts/maintenance').publicRecords(require('../data/sources.json')).filter(t => t.status !== 'retired')];
const data = searchData(records);
const catalog = JSON.parse(data.slice(data.indexOf('{'), data.lastIndexOf('}') + 1));
const names = query => search(catalog, query).direct.map(t => t.name);

test('search catalog is current and contains public fields only', () => {
  assert.equal(fs.readFileSync(require.resolve('../js/search-data.js'), 'utf8').replaceAll('\r\n', '\n'), data);
  assert.doesNotMatch(data, /contact|example\.invalid|source_url|live_url|badge|reviewed/);
  assert.deepEqual(names('example.invalid'), []);
});

test('only a complete known ID resolves directly, including archived tools', () => {
  for (const tool of records) {
    for (const query of [tool.id, tool.id.toLowerCase().replace('-', '')]) {
      assert.equal(search(catalog, query).exact.id, tool.id);
    }
  }
  for (const query of ['WM-000001', 'WM-90000', 'Teapot Truss', 'WM-900003 extra']) {
    assert.equal(search(catalog, query).exact, undefined);
  }
});

test('searches titles, aliases, topics, disciplines and public teaching details', () => {
  for (const query of ['Teapot Truss', 'Kettle Truss', 'Jane Doe', 'CIV-201', 'supporting a suspended teapot', 'shifts between']) {
    assert.deepEqual(names(query), ['Teapot Truss']);
  }
  assert.deepEqual(names('Heat  transfer'), ['Pancake Radiator']);
  assert.deepEqual(names('Civil Engineering'), ['Marshmallow Bridge', 'Teapot Truss']);
  assert.deepEqual(names('Statics'), ['Marshmallow Bridge', 'Teapot Truss']);
  assert.equal(names('Kettle College').length, 4);
  assert.deepEqual(names('...'), []);
});

test('exact alias precedes title phrase, topic and outcome with stable tie breaks', () => {
  const fixture = (name, id, extra) => ({ ...catalog.tools[0], subjects: [], aliases: [], name, id, ...extra });
  const tools = [
    fixture('Beam', 'B', { outcome: 'Study statics' }),
    fixture('Beam', 'A', { outcome: 'Study statics' }),
    fixture('Frame', 'C', { subjects: catalog.tools[0].subjects }),
    fixture('Statics lab', 'D'),
    fixture('Truss', 'E', { aliases: ['Statics'] })
  ];
  assert.deepEqual(search({ ...catalog, tools }, 'statics').direct.map(t => t.id), ['E', 'D', 'C', 'A', 'B']);
});

test('Mohr spellings separate direct coverage from the broader topic', () => {
  const subjects = [{ discipline: 'Civil Engineering', topic: 'Strength of Materials' }];
  const direct = { ...catalog.tools[0], name: 'Mohr’s Circle', subjects };
  const beam = { ...catalog.tools[1], name: 'Beam deflection', subjects };
  for (const query of ['Mohrs circle', 'Mohr’s circle', "Mohr's circle", 'MORE  circle']) {
    const hits = search({ ...catalog, tools: [beam, direct] }, query);
    assert.deepEqual(hits.direct, [direct]);
    assert.deepEqual(hits.related, [{ topic: 'Strength of Materials', tools: [beam] }]);
    assert.deepEqual(names(query), []);
  }
});
