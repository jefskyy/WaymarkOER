// Reviewed creator names are structured explicitly. Never split a display name.
function creators(names, style) {
  const apa = style === 'apa';
  const list = names.map(({ family, initials, organization }) => {
    if (organization) return organization;
    if (!family) throw Error('A citation creator needs a family or organization name');
    if (!initials) return family;
    return apa ? family + ', ' + initials : initials + ' ' + family;
  });
  if (list.length < 2) return list[0] || '';
  if (apa && list.length > 20) return list.slice(0, 19).join(', ') + ', … ' + list.at(-1);
  if (!apa && list.length > 6) return list[0] + ' et al.';
  const separator = apa ? ', & ' : list.length === 2 ? ' and ' : ', and ';
  return list.slice(0, -1).join(', ') + separator + list.at(-1);
}

function sentence(text) {
  return !text || /[.!?]$/.test(text) ? text : text + '.';
}

function citations(tool, escape) {
  const { creators: names = [], year, version, type, publisher, preferred, doi } = tool.citation || {};
  const author = style => escape(creators(names, style) || tool.author || '');
  const title = tool.name ? '<cite>' + escape(tool.name) + '</cite>' : '';
  const date = year ? escape(year) : '';
  const id = doi?.trim().replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, '').replace(/^doi:\s*/i, '');
  const validDOI = /^10\.\d{4,9}\/\S+$/i.test(id || '');
  // Demo destinations are placeholders, never public citation URLs.
  const url = !tool.demo && /^https?:\/\/[^\s]+$/i.test(tool.live_url) ? tool.live_url : '';
  const source = validDOI ? 'https://doi.org/' + id : url;
  const publisherText = publisher ? sentence(escape(publisher)) : '';
  const work = [title, version && '(Version ' + escape(version) + ')',
    type && '[' + escape(type) + ']'].filter(Boolean).join(' ');
  const apaDate = '(' + (date || 'n.d.') + ').';
  const apaAuthor = author('apa');
  const apa = [sentence(apaAuthor || work), apaDate, apaAuthor && sentence(work),
    publisherText, source && escape(source)].filter(Boolean).join(' ');
  const edition = [version && 'Version ' + escape(version), date].filter(Boolean).join(', ');
  const ieee = ['[1]', sentence(author('ieee')), sentence(title), edition && '(' + edition + ').',
    publisherText, validDOI ? 'doi: ' + escape(id) + '.' :
      url ? '[Online]. Available: ' + escape(url) : type && '[' + escape(type) + '].']
    .filter(Boolean).join(' ');

  const entries = [];
  if (preferred?.trim()) entries.push(['Author’s preferred citation', escape(preferred)]);
  entries.push(['APA 7', apa], ['IEEE', ieee]);
  return `<div class="citations" aria-labelledby="cite-heading" role="region">
      <h2 id="cite-heading">How to cite this tool</h2>
      <div class="cite-controls" hidden>
        <label for="cite-style">Citation style</label>
        <select id="cite-style">${entries.map(([label]) => `<option>${label}</option>`).join('')}</select>
        <button type="button" class="button">Copy citation</button>
      </div>
      ${entries.map(([label, text]) => `<div class="citation"><h3>${label}</h3><p>${text}</p></div>`).join('\n      ')}
      <div role="status"></div>
    </div>`;
}

module.exports = { citations };
