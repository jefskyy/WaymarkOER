function normalize(value) {
  return (value ?? '').normalize('NFKC').toLowerCase()
    .replace(/['’]/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

function search({ tools, terms }, input) {
  const query = normalize(input);
  if (!query) return { direct: [], related: [] };
  const code = input.trim().match(/^wm[-\s]?(\d{6})$/i);
  if (code) {
    const exact = tools.find(tool => tool.id === 'WM-' + code[1]);
    return { exact, direct: exact ? [exact] : [], related: [] };
  }

  const concept = terms.find(t => [t.name, ...t.aliases].some(alias => normalize(alias) === query));
  const phrases = concept ? [concept.name, ...concept.aliases].map(normalize) : [query];
  const words = [...new Set(query.split(' '))];
  const ranked = [];
  const related = (concept?.related ?? []).map(topic => ({ topic, tools: [] }));
  for (const tool of tools) {
    const titles = [tool.name, ...tool.aliases].map(normalize);
    const subjects = tool.subjects.flatMap(s => [s.topic, s.discipline]).map(normalize);
    const details = [tool.outcome, tool.description, tool.author, tool.institution, tool.course].map(normalize);
    const fields = [...titles, ...subjects, ...details];
    const contains = field => phrases.some(p => (' ' + field + ' ').includes(' ' + p + ' '));
    const tokens = new Set(fields.flatMap(field => field.split(' ')));
    const count = words.filter(word => tokens.has(word)).length;
    let tier;
    if (titles.some(title => phrases.includes(title))) tier = 0;
    else if (titles.some(contains)) tier = 1;
    else if (subjects.some(contains)) tier = 2;
    else if (details.some(contains) || (!concept && count === words.length)) tier = 3;
    else {
      for (const group of related) {
        if (tool.subjects.some(s => s.topic === group.topic)) group.tools.push(tool);
      }
      continue;
    }
    ranked.push({ tool, tier, count });
  }
  const byTitle = (a, b) => a.name.localeCompare(b.name, 'en') || a.id.localeCompare(b.id);
  ranked.sort((a, b) => a.tier - b.tier || b.count - a.count || byTitle(a.tool, b.tool));
  for (const group of related) group.tools.sort(byTitle);
  return { direct: ranked.map(hit => hit.tool), related };
}

if (typeof module !== 'undefined') module.exports = { search };
if (typeof document !== 'undefined' && typeof searchCatalog !== 'undefined') {
  const form = document.querySelector('#search form');
  const input = document.querySelector('#query');
  const statusLine = document.querySelector('#search [role=status]');
  const results = document.querySelector('#matches');
  const file = tool => tool.id.toLowerCase() + '/index.html';

  function add(parent, tag, text) {
    const el = document.createElement(tag);
    el.textContent = text;
    parent.append(el);
    return el;
  }

  function showTools(tools) {
    const list = add(results, 'ul', '');
    for (const tool of tools) {
      const row = add(list, 'li', '');
      const archived = tool.status === 'archived';
      add(row, 'a', tool.name).href = file(tool);
      add(row, 'small', [archived ? 'Archived' : 'Active', tool.id,
        ...new Set(tool.subjects.map(s => s.topic))].join(' · '));
      add(row, 'p', tool.outcome);
      add(row, 'small', [tool.author, tool.institution, tool.course].filter(Boolean).join(' · '));
      const map = add(row, 'a', archived ? 'Show on Graveyard map' : 'Show on active map');
      map.href = (archived ? 'graveyard-map.html' : 'index.html') + '?tool=' + tool.id;
      map.setAttribute('aria-label', map.textContent + ' — ' + tool.name);
    }
  }

  function render(openExact) {
    const { exact, direct, related } = search(searchCatalog, input.value);
    if (exact && openExact) {
      location.assign(file(exact));
      return;
    }
    results.replaceChildren();
    statusLine.textContent = !normalize(input.value) ? '' : direct.length
      ? direct.length + (direct.length === 1 ? ' direct match' : ' direct matches')
      : 'No direct matches.';
    if (direct.length) showTools(direct);
    for (const group of related) {
      add(results, 'h2', 'Related topic · ' + group.topic);
      add(results, 'p', group.tools.length
        ? 'These tools cover the broader topic and may have different learning outcomes.'
        : 'No tools are listed for this topic yet.');
      if (group.tools.length) showTools(group.tools);
    }
  }

  form.hidden = false;
  input.addEventListener('input', () => render(false));
  form.addEventListener('submit', event => {
    event.preventDefault();
    render(true);
  });
  window.addEventListener('pageshow', () => render(false));
}
