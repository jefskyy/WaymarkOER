const { report } = require('./report');
const { citations } = require('./citations');
const { assessment, rubric, badgeGuide } = require('./assessment');
const reviews = require('../data/reviews.json');
const { previewRecords, publicContact } = require('./collections');
const fs = require('node:fs');
const path = require('node:path');

function escape(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

const { resolveSubjects } = require('./topics');

function card(tool, subjects, standalone, review) {
  const t = Object.fromEntries(Object.entries(tool).map(([k,v]) => [k, escape(v)]));
  const heading = standalone ? 'h1' : 'h2';
  function action(label, url, style) {
    if (!url || tool.status !== 'active') return '';
    if (tool.demo) {
      if (standalone) return '';
      return `<button hidden type="button" class="${style}">${label}</button>`;
    }
    if (new URL(url).protocol !== 'https:') throw Error('Expected HTTPS for ' + t.id);
    return `<a class="${style}" href="${escape(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  }
  const actions = [
    action('Navigate to tool', tool.live_url, 'button'),
    action('View Source / Remix', tool.source_url, 'secondary')
  ].join('');
  const display = assessment(review, tool.status === 'archived', standalone, tool.archivedAt);
  return `<article class="tool-card">
    <div class="card-top">
      <span class="media">${t.media}</span>
      <code>${t.id}</code>
      ${display.badges}
    </div>
    ${tool.status === 'archived' ? '<strong class="archived">Archived link · Graveyard</strong>' : tool.status === 'retired' ? '<strong>Retired</strong>' : ''}
    <${heading}>${t.name}</${heading}>
    <p class="subjects">${subjects}</p>
    <p>${t.description}</p>
    <div class="outcome"><strong>Learning outcome</strong><div>${t.outcome}</div></div>
    ${actions ? `<div class="actions">${actions}</div>` : ''}
    <div class="details">
      ${tool.status === 'archived' && publicContact(tool) ? `<div>Author contact: ${t.contact}</div>` : ''}
      <strong>${t.author} · ${t.institution}</strong>
      <div>${t.code ? 'Code: ' + t.code + ' | ' : ''}Content: ${t.content}</div>
      <div>${tool.status === 'archived' ? 'Last verified' : 'Link verified'}: ${t.verified} · ${display.date}</div>
      ${display.details}
    </div>
  </article>`.replace(/ +$/gm, '');
}

function generate(home, records, assessments = reviews) {
  const example = records.find(t => t.demo && t.status === 'active' && publicContact(t));
  for (const view of ['about', 'using']) {
    const region = new RegExp('<!-- ' + view + ':start -->[\\s\\S]*?<!-- ' + view + ':end -->');
    const link = example ? `<a href="${example.id.toLowerCase()}/index.html#report">See a fictional broken link report</a>` : '';
    home = home.replace(region, () => `<!-- ${view}:start -->
      ${badgeGuide(view)}
      <h2>Report a dead link</h2>
      <p>Find the tool in the <a href="sitemap.html">resource index</a> or the <a href="graveyard.html">Graveyard</a>. Open its permanent page and expand the broken link report. Include the Waymark ID and the address that failed. A report alone does not change a listing.</p>
      ${link}
      <!-- ${view}:end -->`);
  }
  const pages = new Map();
  const active = new Map();
  const archived = new Map();
  const shared = home.match(/<header>[\s\S]*?<\/header>/)[0];
  const header = shared
    .replaceAll('href="#', 'href="../index.html#').replace('src="assets/', 'src="../assets/');
  const footer = home.match(/<footer>[\s\S]*?<\/footer>/)[0];
  const links = [];
  const archivedCards = [];
  for (const tool of records) {
    const review = assessments[tool.id];
    if (!/^WM-[0-9]{6}$/.test(tool.id)) throw Error('Invalid ID: ' + tool.id);
    const file = tool.id.toLowerCase() + '/index.html';
    if (pages.has(file)) throw Error('Duplicate ID: ' + tool.id);
    const retired = tool.status === 'retired';
    const inGraveyard = tool.status === 'archived';
    const branches = inGraveyard ? archived : active;
    const pairs = resolveSubjects(tool);
    const subjects = pairs
      .map(({ topic, discipline }) => escape(topic + ' in ' + discipline))
      .join('<br>');
    pages.set(file, `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(tool.name)} · ${tool.id} · WaymarkOER</title>
  <link rel="stylesheet" href="../css/styles.css">
  <script defer src="../js/citations.js"></script>
</head>
<body class="resource">
  <a class="skip" href="#main">Skip to content</a>
  ${header}
  <main id="main" class="wrap" tabindex="-1">
    ${inGraveyard ? '<a href="../graveyard-map.html">← Graveyard map</a>' : '<a href="../index.html#home">← Engineering map</a>'}
    ${card(tool, subjects, true, review)}
    ${inGraveyard ? '<a href="../graveyard.html">Browse the Graveyard</a>' : '<a href="../sitemap.html">Browse the resource index</a>'}
    ${tool.demo ? '<p class="preview-note">Fictional example. No external tool or source files are available.</p>' : ''}
    ${report(tool, escape)}
    ${citations(tool, escape)}
  </main>
  ${footer}
</body>
</html>
`);
    if (retired) continue;
    for (const [i, { discipline, topic }] of pairs.entries()) {
      if (!branches.has(discipline)) branches.set(discipline, new Map());
      const topics = branches.get(discipline);
      if (!topics.has(topic)) topics.set(topic, []);
      topics.get(topic).push({ tool, file, disciplineId: tool.subjects[i].discipline, topicId: tool.subjects[i].topic });
    }
    (inGraveyard ? archivedCards : links).push(`<div class="selection">${card(tool, subjects, false, review)}
      <a class="permalink" href="${file}">View permanent page →</a></div>`);
  }
  const region = /<!-- selection:start -->[\s\S]*?<!-- selection:end -->/;
  if (!region.test(home)) throw Error('Missing selection markers');
  pages.set('index.html', home.replace(region, () =>
    '<!-- selection:start -->\n' + network(active, false) + '\n' + links.join('\n') + '\n<!-- selection:end -->'));
  const indexHeader = shared.replaceAll('href="#', 'href="index.html#');
  pages.set('rubric.html', rubric(indexHeader, footer));
  const guide = fs.readFileSync(path.join(__dirname, '../docs/licensing-body.html'), 'utf8')
    .replaceAll('\r\n', '\n').trimEnd();
  pages.set('licensing.html', `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Licensing your teaching tool · WaymarkOER</title>
  <link rel="stylesheet" href="css/styles.css">
</head>
<body class="resource directory">
  <a class="skip" href="#main">Skip to content</a>
  ${indexHeader}
  <main id="main" class="wrap licensing" tabindex="-1">
${guide}
  </main>
  ${footer}
</body>
</html>
`);
  pages.set('sitemap.html', resourceIndex(active, indexHeader, footer, false));
  pages.set('graveyard.html', resourceIndex(archived, indexHeader, footer, true));
  pages.set('graveyard-map.html', `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Graveyard map · WaymarkOER</title>
  <link rel="stylesheet" href="css/styles.css">
  <script defer src="js/vendor/cytoscape.min.js"></script>
  <script defer src="js/network.js"></script>
</head>
<body class="graveyard">
  <a class="skip" href="#main">Skip to content</a>
  ${indexHeader}
  <main id="main" class="wrap" tabindex="-1">
    <div id="map">
      <h1>Graveyard map</h1>
      ${network(archived, true)}
      ${archivedCards.join('\n')}
    </div>
  </main>
  ${footer}
</body>
</html>
`);
  return pages;
}

function network(branches, inGraveyard) {
  const byLabel = (a, b) => a.label.localeCompare(b.label, 'en');
  const tree = [...branches].map(([label, topics]) => ({
    id: topics.values().next().value[0].disciplineId, label,
    children: [...topics].map(([topic, tools]) => ({
      id: tools[0].topicId,
      label: topic,
      children: tools.map(({ tool, file }) => ({ id: tool.id, label: tool.name, file })).sort(byLabel)
    })).sort(byLabel)
  })).sort(byLabel);
  return `<div class="collections" role="group" aria-label="Collection">
      ${inGraveyard
        ? '<a href="index.html">Active</a><strong>Graveyard</strong>'
        : '<strong>Active</strong><a href="graveyard-map.html">Graveyard</a>'}
    </div>
    <a class="index-link" href="${inGraveyard ? 'graveyard.html' : 'sitemap.html'}">${inGraveyard ? 'Browse the archived index' : 'Browse the active index'} →</a>
    <div id="network" hidden data-branches="${escape(JSON.stringify(tree))}">
      <fieldset class="map-order">
        <legend>Start with</legend>
        <label><input type="radio" name="order" value="discipline" checked> Discipline</label>
        <label><input type="radio" name="order" value="topic"> Topic</label>
      </fieldset>
      ${tree.length ? `<div class="map-bar"><button type="button" hidden>← Back</button><span id="map-path" aria-live="polite" aria-atomic="true"></span></div>
      <div class="map-stage"><div class="graph" aria-hidden="true"></div><div class="choices" role="group" aria-labelledby="map-path" aria-describedby="map-help"></div></div>`
        : ''}
    </div>
${tree.length ? '' : `<p class="empty">No ${inGraveyard ? 'archived' : 'active'} tools are currently listed.</p>`}
    <p id="map-help" class="map-help" hidden>Use the arrow keys to move, Enter to select and Esc to go back. Tools in this preview are fictional.</p>`;
}

function resourceIndex(branches, header, footer, inGraveyard) {
  const title = inGraveyard ? 'Graveyard' : 'Resource index';
  const lines = [];
  const alphabetical = ([a], [b]) => a.localeCompare(b, 'en');
  for (const [discipline, topics] of [...branches].sort(alphabetical)) {
    lines.push(`<h2>${escape(discipline)}</h2>`);
    for (const [topic, tools] of [...topics].sort(alphabetical)) {
      lines.push(`<h3>${escape(topic)}</h3>`, '<ul>');
      tools.sort((a, b) => a.tool.name.localeCompare(b.tool.name, 'en'));
      for (const { tool, file } of tools) {
        lines.push(`  <li><a href="${file}">${escape(tool.name)}</a><br>${escape(tool.outcome)}</li>`);
      }
      lines.push('</ul>');
    }
  }
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} · WaymarkOER</title>
  <link rel="stylesheet" href="css/styles.css">
</head>
<body class="resource directory">
  <a class="skip" href="#main">Skip to content</a>
  ${header}
  <main id="main" class="wrap" tabindex="-1">
    <h1>${title}</h1>
    <p class="preview-note">${inGraveyard ? 'These fictional tools have simulated broken links. Their author contacts are examples only.' : 'Active fictional tools grouped by discipline and topic.'}</p>
    ${inGraveyard ? '<a href="graveyard-map.html">Explore the Graveyard map</a> · <a href="sitemap.html">Browse active tools</a>' : '<a href="graveyard.html">Browse archived tools in the Graveyard</a>'}
    ${lines.length ? lines.join('\n    ') : '<p>No tools are currently listed.</p>'}
  </main>
  ${footer}
</body>
</html>
`;
}

function searchData(records) {
  const { topics, concepts } = require('../data/topics.json');
  const tools = records.filter(tool => tool.status !== 'retired').map(tool => {
    const { id, name, status, aliases = [], course, author, institution, description, outcome } = tool;
    return { id, name, status, aliases, course, author, institution, description, outcome,
      subjects: resolveSubjects(tool) };
  });
  const terms = concepts.map(({ name, aliases, related }) => ({
    name, aliases, related: related.map(id => topics[id].name)
  }));
  return '// Generated by scripts/pages.js\nconst searchCatalog = ' +
    JSON.stringify({ tools, terms }, null, 2) + ';\n';
}

function build(sources, assessments, history) {
  const root = path.resolve(__dirname, '..');
  const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const approved = require('./curate').approvedRecords(sources, assessments);
  const records = [...previewRecords(), ...require('./maintenance').publicRecords(approved, history)];
  const pages = generate(home, records, assessments);
  pages.set('js/search-data.js', searchData(records));
  return pages;
}

if (require.main === module) write(build(require('../data/sources.json'), reviews));

function write(pages) {
  const root = path.resolve(__dirname, '..');
  for (const [file, html] of pages) {
    const dest = path.join(root, file);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, html);
  }
}
module.exports = { generate, searchData, write, build };
