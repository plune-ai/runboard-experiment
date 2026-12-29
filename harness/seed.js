// Builds variants/<id>: a copy of app with exactly one regression. node harness/seed.js
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
for (const b of require('./bugs.json')) {
  const d = path.join(root, 'variants', b.id); fs.cpSync(path.join(root, 'app'), d, { recursive: true, filter: f => !/data.*\.json$/.test(f) });
  const f = path.join(d, b.file), s = fs.readFileSync(path.join(root, 'app', b.file), 'utf8');
  if (s.split(b.from).length !== 2) throw new Error(`${b.id}: pattern found ${s.split(b.from).length - 1} times`);
  fs.writeFileSync(f, s.replace(b.from, () => b.to));
}
console.log('variants:', require('./bugs.json').length);
