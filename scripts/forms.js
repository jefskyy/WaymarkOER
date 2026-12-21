const { disciplines, topics } = require('../data/topics.json');
// JSON flow mappings are valid YAML. Keep one entry per line for review.
function serialize(form) {
  const { body, ...header } = form;
  return Object.entries(header).map(([key, value]) => key + ': ' + JSON.stringify(value) + '\n').join('') +
    'body:\n' + body.map(item => '  - ' + JSON.stringify(item) + '\n').join('');
}

function field(id, label, description, required = true, options, multiple = false) {
  const attributes = { label, description };
  if (options) Object.assign(attributes, { options, multiple });
  return { type: options ? 'dropdown' : 'input', id, attributes, validations: { required } };
}

const privacy = { type: 'markdown', attributes: { value:
  'GitHub issues are public. Your address appears on the listing and in the Graveyard. Issues and Git history can retain it after removal. A curator must approve each request.' } };
const format = ['HTML', 'PDF', 'Other non-code resource'];
const manual = 'Complete only for non-code resources';
function submission(registry = topics) {
  const choices = Object.values(registry).map(t => t.name).sort((a,b) => a.localeCompare(b, 'en'));
  return { name: 'Submit a new tool', description: 'Request human review of a freely available teaching resource.',
    title: '[Submission] ', body: [
      privacy,
      field('url', 'Public HTTPS URL', 'Use any external host with free access and no login.'),
      field('format', 'Resource format', 'HTML tools need embedded LearningResource JSON-LD with name and description.', true, format),
      field('author', 'Author', 'Give the public credit line.'),
      field('institution', 'Institution', 'Faculty from all institutions may contribute.'),
      field('contact', 'Public author contact', 'Use an institutional email or a personal address only if it is your primary contact.'),
      field('consent', 'Contact consent', 'You can request an update when your affiliation changes.', true, ['I consent to public display of this address']),
      field('course', 'Course', 'Optional course name or number.', false),
      field('outcome', 'Primary learning outcome', 'Describe one thing learners will be able to do in plain language.'),
      field('disciplines', 'Disciplines', 'Choose all that apply.', true, Object.values(disciplines), true),
      field('topic', 'Topic', 'Choose an approved subject or Create a new topic. Select is incomplete.', true, ['Select', 'Create a new topic', ...choices]),
      field('proposal', 'If you are creating a new topic, write in here.', 'A name is required for a new topic. A curator reviews suggestions before adding them.', false),
      field('content', 'Content license', 'Identify the noncommercial terms and where to verify them.'),
      field('code', 'Code license', 'Identify the noncommercial terms for code or enter None if there is no code.'),
      field('citation', 'Preferred citation', 'Give the credit and reference as you want them to appear.'),
      field('name', 'Resource title', manual, false),
      field('description', 'Resource description', manual, false)
    ] };
}

function answers(body, form = submission()) {
  const values = {};
  const sections = body.replaceAll('\r', '').split(/^### /m).slice(1);
  for (const section of sections) {
    const [label, ...lines] = section.split('\n');
    const input = form.body.find(f => f.attributes.label === label.trim());
    if (!input) continue;
    if (Object.hasOwn(values, input.id)) throw Error('Duplicate field: ' + input.attributes.label);
    const value = lines.join('\n').trim();
    values[input.id] = value === '_No response_' ? '' : value;
  }
  for (const { id, attributes, validations } of form.body) {
    if (!id) continue;
    const value = values[id] || '';
    if (validations.required && !value) throw Error('Missing ' + attributes.label);
    if (attributes.options && value) {
      const selected = attributes.multiple ? value.split(/,\s*/) : [value];
      if (selected.some(v => !attributes.options.includes(v))) throw Error('Invalid ' + attributes.label);
    }
  }
  if (values.topic === 'Select') throw Error('Choose a topic');
  if (values.topic === 'Create a new topic' && !values.proposal) throw Error('Missing proposed topic name');
  if (values.format && values.format !== 'HTML' && (!values.name || !values.description)) {
    throw Error('Non-code resources require a title and description');
  }
  return values;
}

function change(retire) {
  const name = retire ? 'Retire a tool' : 'Update a listing';
  return { name, description: 'Request confirmation through the author contact already on file.',
    title: retire ? '[Retirement] ' : '[Update] ', body: [
      { type: 'markdown', attributes: { value: 'Requests are public. Leave out private contact details. A curator must confirm through the existing author address before approval.' } },
      field('waymark', 'Waymark ID', 'Copy the permanent ID, for example WM-000001.'),
      retire ? field('withdraw', 'Permanent withdrawal', 'The citation and permanent page remain. Public contact and discovery entries are removed.', true, ['I request permanent retirement']) :
        field('changes', 'Requested changes', 'Describe each change. Include any replacement public URL or address and consent to display a new address.')
    ] };
}
const forms = { submit: submission(), update: change(false), retire: change(true) };
if (require.main === module) {
  for (const [key, form] of Object.entries(forms)) {
    require('node:fs').writeFileSync(__dirname + '/../.github/ISSUE_TEMPLATE/' + key + '.yml', serialize(form));
  }
}
module.exports = { serialize, forms, answers, submission };
