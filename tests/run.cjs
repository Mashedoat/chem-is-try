const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const vm = require('node:vm');
process.chdir(path.join(__dirname, '..'));
const entries = fs.readdirSync('lessons').filter(name => name.endsWith('.html'));
for (const name of entries) {
  const html = fs.readFileSync(path.join('lessons', name), 'utf8');
  assert(!/data:image|libfile_|file_0{5}|<img\b|<script[^>]+src[= ]/i.test(html), name+' needs a media and privacy review');
  for (const [, code] of html.matchAll(/<script>([\s\S]*?)<\/script>/gi)) new vm.Script(code, {filename:name});
}
for (const file of ['catalog-lab', 'study', 'handbook', 'lessons', 'core', 'extension', 'transfer', 'titration', 'peek', 'challenges', 'equation', 'bridge', 'balancing', 'recall', 'reverse', 'micro', 'reactions', 'practice', 'adapt', 'ui']) require('./'+file+'.cjs');
console.log('Checked '+entries.length+' lesson files.');
