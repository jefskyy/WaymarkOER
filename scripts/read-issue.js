const { answers } = require('./forms');
try {
  process.stdout.write(JSON.stringify(answers(require('node:fs').readFileSync(0, 'utf8'))));
} catch (error) {
  process.stdout.write('Incomplete submission. ' + error.message + '. Human review required.');
  process.exitCode = 1;
}
