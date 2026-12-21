// Local isolation check only. No listings are cleared for distribution in v0.6.0.
const fs = require('node:fs');
const path = require('node:path');
const { generate, searchData } = require('./pages');
const root = path.resolve(__dirname, '..');
const assets = [
  'css/styles.css', 'js/network.js', 'js/search.js', 'js/vendor/cytoscape.min.js',
  'js/vendor/cytoscape.LICENSE', 'assets/cairn.jpeg', 'assets/access.png',
  'assets/Gemini_Generated_Image (1).jpeg', 'assets/Gemini_Generated_Image (2).jpeg',
  'assets/Gemini_Generated_Image_f3b68b94b3dcc63a.jpeg'
];

function exportFiles() {
  const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8')
    .replace(/ *<dialog aria-labelledby="demo-title">[\s\S]*?<\/dialog>/, '')
    .replace(/ *<script defer src="js\/tool-card.js"><\/script>/, '')
    .replace(/<p id="search-help">.*?<\/p>/, '<p id="search-help">Search by topic, author, course or Waymark ID.</p>')
    .replace('This preview uses fictional tools and simulated link checks.', 'This preview contains no public listings.');
  const files = generate(home, [], {});
  files.set('js/search-data.js', searchData([]));
  for (const [file, html] of files) {
    files.set(file, html.replace(' Tools in this preview are fictional.', ''));
  }
  for (const file of assets) files.set(file, fs.readFileSync(path.join(root, file)));
  for (const [file, value] of files) {
    if (!/\.(png|jpeg)$/.test(file) &&
        /wm-9\d{5}|example\.invalid|demo-title|project[ _-]*2|external\/(voice|reasoning)\.md/i.test(String(value))) {
      throw Error('Unexpected preview or private material in ' + file);
    }
  }
  return files;
}

if (require.main === module) {
  const files = exportFiles();
  // Never overlay a previous export that could contain stale records.
  const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'waymark-export-'));
  for (const [file, value] of files) {
    const dest = path.join(dir, file);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, value);
  }
  console.log(files.size + ' files written to ' + dir);
}
module.exports = { exportFiles };
