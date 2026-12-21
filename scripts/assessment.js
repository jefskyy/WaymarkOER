const { criteria, assess } = require('./reviews');

const groups = {
  listed: 'Listed', classroom: 'Classroom Ready', adoptable: 'Adoptable OER', access: 'Access Verified'
};
const labels = {
  https: 'The tool uses HTTPS.',
  freeWithoutLogin: 'Anyone can use the tool for free without signing in.',
  clearOutcome: 'The learning outcome is clear.',
  publicContact: 'The author provides public contact information.',
  licenses: 'The reviewer verified the applicable content and code licenses.',
  noTrackingOrAds: 'The tool has no invasive tracking or ads.',
  proofread: 'A person proofread the material.',
  statedOutcome: 'The page states the learning objective.',
  reset: 'Interactive simulations have an obvious reset control.',
  guidingQuestions: 'Brief instructions include two or three guiding questions.',
  screenFit: 'The tool works on standard laptop and projector screens.',
  adaptable: 'Visible licenses allow adaptation.',
  creditAndDate: 'The page credits the author and shows the last update date.',
  editableSource: 'A working source link provides editable files.',
  dependencies: 'The tool avoids fragile plugins and dependencies.',
  keyboard: 'All controls work by keyboard.',
  contrastAndCues: 'Contrast is readable and color cues have a second cue.',
  namesAndUpdates: 'Controls have accessible names and screen readers announce changing values.',
  motionAndFlashing: 'The tool avoids rapid flashing and lets users pause or reset continuous motion.'
};

const descriptions = {
  classroom: 'Classroom Ready. A reviewer checked the learning goal, activity instructions, reset controls where applicable and classroom display.',
  adoptable: 'Adoptable OER. The tool meets Classroom Ready criteria and includes editable source files, credit and terms that allow adaptation.',
  access: 'Access Verified. A reviewer checked keyboard controls, contrast, screen reader labels and motion controls where applicable.',
  archived: 'Archived · Dead link. The tool was unavailable at its last monthly check. Its earlier review remains visible.'
};

const artwork = {
  classroom: 'Gemini_Generated_Image_f3b68b94b3dcc63a.jpeg',
  adoptable: 'Gemini_Generated_Image (2).jpeg',
  archived: 'Gemini_Generated_Image (1).jpeg',
  access: 'access.png'
};

function icon(key, prefix, style = 'badge') {
  const text = descriptions[key];
  const src = prefix + 'assets/' + encodeURIComponent(artwork[key]);
  const size = style === 'guide-icon' ? 68 : 48;
  return `<img class="${style}" src="${src}" width="${size}" height="${size}" alt="${text}" title="${text}">`;
}

function assessment(review, archived, standalone, archivedAt) {
  const { date, quality, accessVerified } = assess(review);
  const prefix = standalone ? '../' : '';
  const earned = Object.keys(groups).filter(key =>
    key === 'access' ? accessVerified : key !== 'listed' && groups[key] === quality);
  const icons = archived ? ['archived', ...earned] : earned;
  function updated(key) {
    if (key === 'archived') return archivedAt?.slice(0, 10) || '9999-12-31';
    const recorded = review.badgeDates?.[key];
    return typeof recorded === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(recorded) &&
      recorded <= date && Number.isFinite(Date.parse(recorded)) &&
      new Date(recorded).toISOString().startsWith(recorded) ? recorded : date;
  }
  // Stable ties keep the link warning first, followed by quality and access.
  const badges = icons.sort((a, b) => updated(b).localeCompare(updated(a))).map(key =>
    `<a href="${prefix}index.html#about-${key}">${icon(key, prefix)}</a>`
  ).join('');
  const results = Object.entries(criteria).map(([group, keys]) => {
    const items = keys.map(key => {
      const value = review?.findings?.[key];
      const result = ['Pass', 'Needs Attention', 'Not Applicable'].includes(value) ? value : 'Not recorded';
      return `<li>${labels[key]} <strong>${result}</strong></li>`;
    });
    return `<div class="review-group"><strong>${groups[group]}</strong><ul>${items.join('')}</ul></div>`;
  });
  const summary = [quality, accessVerified && groups.access].filter(Boolean).join(' · ');
  const details = date ? `<details class="assessment">
        <summary>Review checklist${summary ? ' · ' + summary : ''}</summary>
        ${results.join('\n        ')}
      </details>` : '';
  return {
    badges: badges ? `<span class="badges" role="group" aria-label="Tool badges, newest first">${badges}</span>` : '',
    date: date ? `Reviewed: <time datetime="${date}">${date}</time> (Human)` : 'No dated human review',
    details: `${details}<a class="rubric-link" href="${prefix}rubric.html">View review rubric</a>`
  };
}

function badgeGuide(view) {
  const rows = Object.entries(descriptions).map(([key, text]) => {
    const label = key === 'archived' ? 'Archived · Dead link' : groups[key];
    const target = view === 'about' ? ` id="about-${key}" tabindex="-1"` : '';
    return `<div class="badge-definition"${target}>
          ${icon(key, '', 'guide-icon')}
          <div><h3>${label}</h3><p>${text.slice(label.length + 2)}</p></div>
        </div>`;
  });
  return `<h2>What the badges mean</h2>
      <p>The most recently updated badge sits on the left. Swipe the strip or use Tab to reveal more. Select a badge to read its explanation on About.</p>
      <div class="badge-guide">
        ${rows.join('\n        ')}
      </div>
      <p>Listed means the tool passed the basic checks. It has no quality badge. Only the highest quality badge appears. Access Verified is independent. A dead link can keep its review badges because availability and teaching quality are checked separately.</p>
      <a href="rubric.html">Read the review rubric</a>`;
}

function rubric(header, footer) {
  const guideLink = key => `<a href="index.html#about-${key}">${icon(key, '')}</a>`;
  const sections = Object.entries(criteria).map(([key, items]) =>
    `<h2 id="${key}">${key === 'listed' ? '' : guideLink(key)}${groups[key]}</h2>
    <ul>${items.map(item => `<li>${labels[item]}</li>`).join('')}</ul>`).join('\n    ');
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Tool review rubric · WaymarkOER</title>
  <link rel="stylesheet" href="css/styles.css">
</head>
<body class="resource directory">
  <a class="skip" href="#main">Skip to content</a>
  ${header}
  <main id="main" class="wrap rubric" tabindex="-1">
    <h1>Tool review rubric</h1>
    <p>A human reviewer records Pass, Needs Attention or Not Applicable for each check. Every applicable check must pass, with at least one Pass per group. An unrecorded result leaves that group incomplete.</p>
    <p>Listed tools have no quality icon. Classroom Ready requires Listed, and Adoptable OER requires both earlier groups. Only the highest quality badge appears. Reviewers assess Access Verified separately.</p>
    ${sections}
    <h2 id="archived">${guideLink('archived')}Archived link</h2>
    <p>The tool was unavailable at its last monthly check. Its Graveyard entry keeps the earlier review and the author’s public contact information.</p>
    <a href="sitemap.html">Browse the resource index</a> · <a href="graveyard.html">Browse the Graveyard</a>
  </main>
  ${footer}
</body>
</html>
`;
}

module.exports = { assessment, rubric, badgeGuide };
