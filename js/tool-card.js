function renderToolCard(tool) {
  const card = document.createElement('article');
  card.className = 'tool-card';
  function add(parent, tag, text, className) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    parent.append(element);
    return element;
  }

  const top = add(card, 'div', '', 'card-top');
  add(top, 'span', tool.media, 'media');
  add(top, 'code', tool.id);
  if (tool.badge === 'Classroom Ready') {
    const badge = add(top, 'span', '✓', 'badge');
    badge.title = 'Classroom Ready badge: Ready to use in class today. Includes a clear learning objective, a reset button, and brief notes or guiding questions so another instructor can adopt it without guesswork.';
    badge.setAttribute('role', 'img');
    badge.setAttribute('aria-label', badge.title);
  }
  add(card, 'h2', tool.name);
  add(card, 'p', [tool.topic, ...tool.disciplines].join(' · '), 'subjects');
  add(card, 'p', tool.description);
  const outcome = add(card, 'div', '', 'outcome');
  add(outcome, 'strong', 'Learning outcome');
  add(outcome, 'div', tool.outcome);

  const actions = add(card, 'div', '', 'actions');
  function action(label, url, style) {
    if (!url) return;
    if (tool.demo) {
      const button = add(actions, 'button', label, style);
      button.type = 'button';
      button.addEventListener('click', () => document.querySelector('#home dialog').showModal());
    } else if (/^https:\/\//i.test(url)) {
      const link = add(actions, 'a', label, style);
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
  }
  action('Navigate to tool', tool.live_url, 'button');
  action('View Source / Remix', tool.source_url, 'secondary');

  const details = add(card, 'div', '', 'details');
  add(details, 'strong', [tool.author, tool.institution].join(' · '));
  add(details, 'div', [tool.code && 'Code: ' + tool.code, 'Content: ' + tool.content].filter(Boolean).join(' | '));
  add(details, 'div', 'Link verified: ' + tool.verified + '  ·  Reviewed: ' + tool.reviewed + ' (Human)');
  return card;
}

const demo = JSON.parse(document.getElementById('demo-record').textContent);
document.getElementById('selection').replaceChildren(renderToolCard(demo));
