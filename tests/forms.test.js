const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { serialize, forms, answers, submission } = require('../scripts/forms');

for (const [key, form] of Object.entries(forms)) {
  test(key + ' form matches generator', () => {
    const file = require.resolve('../.github/ISSUE_TEMPLATE/' + key + '.yml');
    assert.equal(fs.readFileSync(file, 'utf8').replaceAll('\r', ''), serialize(form));
  });
}

function issue(changes) {
  return forms.submit.body.filter(f => f.id).map(({ id, attributes: a }) =>
    '### ' + a.label + '\n\n' + (changes[id] ?? a.options?.[0] ?? 'example')).join('\n\n');
}

test('topic suggestions and contact consent require explicit answers', () => {
  const topic = 'Create a new topic';
  assert.throws(() => answers(issue({})), /Choose/);
  assert.throws(() => answers(issue({ topic, proposal: '_No response_' })), /name/);
  assert.throws(() => answers(issue({ topic, consent: '' })), /consent/);
  assert.equal(answers(issue({ topic, proposal: 'Optics' })).proposal, 'Optics');
  assert.equal(answers(issue({ topic: 'Statics' })).topic, 'Statics');
});

test('approved registry additions sort after the two fixed choices', () => {
  const form = submission({ z: { name: 'Zoology' }, a: { name: 'Acoustics' } });
  assert.deepEqual(form.body.find(f => f.id === 'topic').attributes.options,
    ['Select', 'Create a new topic', 'Acoustics', 'Zoology']);
});

test('issue parser rejects missing manual metadata before URL checking', () => {
  const pdf = { format: 'PDF', topic: 'Statics', description: '_No response_' };
  assert.throws(() => answers(issue(pdf)), /title and description/);
  assert.equal(answers(issue({ ...pdf, format: 'HTML' })).format, 'HTML');
});
