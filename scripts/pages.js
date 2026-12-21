const fs = require('node:fs');
const path = require('node:path');

function escape(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

const { resolveSubjects } = require('./topics');

function card(tool, subjects, standalone) {
  const t = Object.fromEntries(Object.entries(tool).map(([k,v]) => [k, escape(v)]));
  const heading = standalone ? 'h1' : 'h2';
  function action(label, url, style) {
    if (!url) return '';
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
  const badge = 'Classroom Ready badge: Ready to use in class today. Includes a clear learning objective, a reset button, and brief notes or guiding questions so another instructor can adopt it without guesswork.';
  return `<article class="tool-card">
    <div class="card-top">
      <span class="media">${t.media}</span>
      <code>${t.id}</code>
      ${tool.badge === 'Classroom Ready' ? `<span class="badge" role="img" title="${badge}" aria-label="${badge}">✓</span>` : ''}
    </div>
    <${heading}>${t.name}</${heading}>
    <p class="subjects">${subjects}</p>
    <p>${t.description}</p>
    <div class="outcome"><strong>Learning outcome</strong><div>${t.outcome}</div></div>
    ${actions ? `<div class="actions">${actions}</div>` : ''}
    <div class="details">
      <strong>${t.author} · ${t.institution}</strong>
      <div>${t.code ? 'Code: ' + t.code + ' | ' : ''}Content: ${t.content}</div>
      <div>Link verified: ${t.verified} · Reviewed: ${t.reviewed} (Human)</div>
    </div>
  </article>`.replace(/ +$/gm, '');
}

function generate(home, records) {
  const pages = new Map();
  const branches = new Map();
  const shared = home.match(/<header>[\s\S]*?<\/header>/)[0];
  const header = shared
    .replaceAll('href="#', 'href="../index.html#').replace('src="assets/', 'src="../assets/');
  const footer = home.match(/<footer>[\s\S]*?<\/footer>/)[0];
  const links = [];
  for (const tool of records) {
    if (!/^WM-[0-9]{6}$/.test(tool.id)) throw Error('Invalid ID: ' + tool.id);
    const file = tool.id.toLowerCase() + '/index.html';
    if (pages.has(file)) throw Error('Duplicate ID: ' + tool.id);
    const pairs = resolveSubjects(tool);
    for (const { discipline, topic } of pairs) {
      if (!branches.has(discipline)) branches.set(discipline, new Map());
      const topics = branches.get(discipline);
      if (!topics.has(topic)) topics.set(topic, []);
      topics.get(topic).push({ tool, file });
    }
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
</head>
<body class="resource">
  <a class="skip" href="#main">Skip to content</a>
  ${header}
  <main id="main" class="wrap" tabindex="-1">
    <a href="../index.html#home">← Engineering map</a>
    ${card(tool, subjects, true)}
    <a href="../sitemap.html">Browse the resource index</a>
    ${tool.demo ? '<p class="preview-note">Fictional example. No external tool or source files are available.</p>' : ''}
  </main>
  ${footer}
</body>
</html>
`);
    links.push(`<div class="selection">${card(tool, subjects, false)}
      <a class="permalink" href="${file}">View permanent page →</a></div>`);
  }
  const region = /<!-- selection:start -->[\s\S]*?<!-- selection:end -->/;
  if (!region.test(home)) throw Error('Missing selection markers');
  pages.set('index.html', home.replace(region, () =>
    '<!-- selection:start -->\n' + links.join('\n') + '\n<!-- selection:end -->'));
  pages.set('sitemap.html', resourceIndex(branches, shared.replaceAll('href="#', 'href="index.html#'), footer));
  return pages;
}

function resourceIndex(branches, header, footer) {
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
  <title>Resource index · WaymarkOER</title>
  <link rel="stylesheet" href="css/styles.css">
</head>
<body class="resource directory">
  <a class="skip" href="#main">Skip to content</a>
  ${header}
  <main id="main" class="wrap" tabindex="-1">
    <h1>Resource index</h1>
    ${lines.length ? lines.join('\n    ') : '<p>No tools are currently listed.</p>'}
  </main>
  ${footer}
</body>
</html>
`;
}

if (require.main === module) {
  const root = path.resolve(__dirname, '..');
  const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const pages = generate(home, require('../data/demo.json'));
  for (const [file, html] of pages) {
    const dest = path.join(root, file);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, html);
  }
}
module.exports = { generate };
