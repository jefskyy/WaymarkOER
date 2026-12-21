const test = require('node:test');
const assert = require('node:assert/strict');
const { previewRecords, productionInputs } = require('../scripts/collections');
const { generate } = require('../scripts/pages');
const home = require('node:fs').readFileSync(require.resolve('../index.html'), 'utf8');
const demos = previewRecords();

test('only synthetic fixtures enter the preview', () => {
  assert.deepEqual(demos.map(t => t.status), ['active', 'active', 'archived', 'archived']);
  for (const patch of [{ demo: false }, { contact: 'real@example.org' }, { live_url: 'https://example.org' }]) {
    assert.throws(() => previewRecords([{ ...demos[0], ...patch }]), /Invalid preview/);
  }
});

test('production export, link checks and email exclude demos even with a lost flag', () => {
  const control = { id: 'WM-000001', demo: false, status: 'active', contactApproved: true, live_url: 'https://example.org', contact: 'test@example.org' };
  const inputs = productionInputs([...demos, ...demos.map(t => ({ ...t, demo: false })), control]);
  assert.deepEqual(inputs.exportRecords, [control]);
  assert.deepEqual(inputs.linkChecks, [{ id: control.id, url: control.live_url }]);
  assert.deepEqual(inputs.emailRecipients, [control.contact]);
});

test('collection boundaries and permanent IDs survive simulated recovery', () => {
  for (const recovered of [false, true]) {
    const records = demos.map(t => recovered && t.id === 'WM-900003' ? { ...t, status: 'active' } : t);
    const pages = generate(home, records);
    for (const t of records) {
      const file = t.id.toLowerCase() + '/index.html';
      const active = t.status === 'active';
      assert.equal(pages.get('index.html').includes(file), active);
      assert.equal(pages.get('sitemap.html').includes(file), active);
      assert.equal(pages.get('graveyard.html').includes(file), !active);
      assert.equal(pages.get(file).includes('Archived link'), !active);
      if (!active) assert.ok(pages.get(file).includes(t.contact));
    }
    for (const [file, html] of pages) {
      const permitted = file === 'licensing.html' ? [
        'https://creativecommons.org/licenses/by-nc/4.0/',
        'https://creativecommons.org/licenses/by-nc/4.0/legalcode.en',
        'https://polyformproject.org/licenses/noncommercial/1.0.0'
      ] : file === 'index.html' ? ['submit', 'update', 'retire'].map(key =>
        'https://github.com/jefskyy/WaymarkOER/issues/new?template=' + key + '.yml') : [];
      for (const [, attribute, url] of html.matchAll(/(href|src)="((?:https?:|mailto:)[^"]*)"/gi)) {
        assert.ok(attribute === 'href' && permitted.includes(url), file + ' references ' + url);
      }
    }
    assert.equal(pages.get('graveyard.html').includes('Fluid Dynamics'), !recovered);
    assert.doesNotMatch(pages.get('graveyard.html'), /Heat Transfer/);
  }
});

test('only active disciplines become branches and adding a fixture expands the network', () => {
  const branches = records => {
    const html = generate(home, records).get('index.html');
    const data = html.match(/data-branches="([^"]+)"/);
    return data ? JSON.parse(data[1].replaceAll('&quot;', '"')).map(({ id, label }) => [id, label]) : [];
  };
  const [, pancake, turbine, bridge] = demos;
  const archived = [turbine, bridge];
  assert.deepEqual(branches(archived), []);
  assert.deepEqual(branches([pancake, ...archived]), [['mechanical', 'Mechanical Engineering']]);
  const fixture = { ...bridge, id: 'WM-900005', status: 'active' };
  const expected = [['civil', 'Civil Engineering'], ['mechanical', 'Mechanical Engineering']];
  assert.deepEqual(branches([pancake, ...archived, fixture]), expected);
  assert.deepEqual(branches(demos), expected);
});

test('shared Statics routes retain their discipline and the same permanent tool', () => {
  const html = generate(home, demos).get('index.html');
  const [civil, mechanical] = JSON.parse(html.match(/data-branches="([^"]+)"/)[1].replaceAll('&quot;', '"'));
  assert.deepEqual(civil.children.map(t => t.id), ['statics']);
  assert.deepEqual(mechanical.children.map(t => t.id), ['heat-transfer', 'statics']);
  assert.deepEqual(civil.children[0], mechanical.children[1]);
  assert.deepEqual(civil.children[0].children.map(tool => tool.file), ['wm-900001/index.html']);
  assert.deepEqual(mechanical.children[0].children.map(tool => tool.file), ['wm-900002/index.html']);
});

test('topic-first and discipline-first routes preserve exactly the active pairs', () => {
  const { discoveryOrders } = require('../js/network');
  for (const records of [demos, demos.slice(1), demos.slice(2)]) {
    const html = generate(home, records).get('index.html');
    const data = html.match(/data-branches="([^"]+)"/);
    const orders = discoveryOrders(data ? JSON.parse(data[1].replaceAll('&quot;', '"')) : []);
    const expected = records.filter(t => t.status === 'active').flatMap(t =>
      t.subjects.map(s => [s.discipline, s.topic, t.id])).sort();
    for (const [order, branches] of Object.entries(orders)) {
      const routes = [];
      for (const first of branches) {
        assert.ok(first.children.length);
        for (const second of first.children) {
          assert.ok(second.children.length);
          const pair = order === 'topic' ? [second.id, first.id] : [first.id, second.id];
          for (const tool of second.children) routes.push([...pair, tool.id]);
        }
      }
      assert.deepEqual(routes.sort(), expected);
    }
    assert.equal(orders.topic.filter(t => t.id === 'statics').length, records === demos ? 1 : 0);
  }
});

test('both maps match their own HTML indexes in either order, including empty collections', () => {
  const { discoveryOrders } = require('../js/network');
  for (const records of [demos, demos.slice(0, 2), demos.slice(2), []]) {
    const pages = generate(home, records);
    for (const archived of [false, true]) {
      const map = pages.get(archived ? 'graveyard-map.html' : 'index.html');
      const index = pages.get(archived ? 'graveyard.html' : 'sitemap.html');
      const expected = records.filter(t => (t.status === 'archived') === archived);
      const branches = JSON.parse(map.match(/data-branches="([^"]+)"/)[1].replaceAll('&quot;', '"'));
      assert.equal(map.includes('class="empty"'), expected.length === 0);
      assert.equal(map.includes('class="map-stage"'), expected.length > 0);
      for (const tree of Object.values(discoveryOrders(branches))) {
        const files = tree.flatMap(a => a.children.flatMap(b => b.children.map(t => t.file)));
        for (const t of demos) {
          const file = t.id.toLowerCase() + '/index.html';
          assert.equal(files.includes(file), expected.includes(t));
          assert.equal(map.includes(file), index.includes(file));
          assert.equal(map.includes(file), expected.includes(t));
        }
      }
      if (archived) {
        assert.doesNotMatch(map, /Navigate to tool|View Source|mailto:|href="https?:/);
        assert.equal(map.match(/class="archived"/g)?.length ?? 0, expected.length);
        assert.match(index, /href="graveyard-map.html"/);
      }
    }
  }
});
