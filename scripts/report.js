const { publicContact, isPreview } = require('./collections');

function report(tool, escape) {
  const address = publicContact(tool);
  if (!address || !tool.name || !/^https:\/\/[^\s]+$/i.test(tool.live_url)) return '';
  const title = tool.name.replace(/[\r\n]+/g, ' ');
  const subject = `Broken link for ${tool.id} — ${title}`;
  const body = [
    'Hello,', '',
    `I could not open ${title} (${tool.id}) at the following address.`,
    tool.live_url, '',
    'Could you check the link or share an updated address?', '',
    'Thank you.'
  ].join('\r\n');
  const preview = isPreview(tool);
  const recipient = address.replaceAll('+', '%2B');
  const href = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return `<details class="link-report">
      <summary id="report">${preview ? 'Preview a broken link report' : 'Report a broken link'}</summary>
      ${preview ? '<p>This fictional draft stays on this page. No email app will open.</p>' :
        `<p><a href="${escape(href)}">Email author about a broken link</a></p>
      <p>Review the draft in your email app before sending. If it doesn’t open, copy the fields below into a new message.</p>`}
      <label>To<input readonly value="${escape(address)}"></label>
      <label>Subject<input readonly value="${escape(subject)}"></label>
      <label>Message<textarea rows="9" spellcheck="false">${escape(body.replaceAll('\r\n', '\n'))}</textarea></label>
    </details>`;
}

module.exports = { report };
