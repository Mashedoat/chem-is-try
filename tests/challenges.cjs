const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('../practice/challenges.js');
const pairs = globalThis.ChemPairs;
assert.deepEqual(pairs.map(p => p.id), ['mg', 'acid', 'rate']);
const seen = new Set();
for (const pair of pairs) {
  assert.equal(pair.questions.length, 2);
  for (const q of pair.questions) {
    assert(!seen.has(q.id));
    seen.add(q.id);
    assert.equal(q.topic, 'challenge');
    assert(fs.existsSync(path.join(__dirname,'..','lessons',q.lesson+'.html')));
    assert(q.title && q.hint && q.stem && q.steps.length >= 3);
    assert(q.fields.length > 0 && q.fields.length <= 3);
    for (const f of q.fields) {
      assert(f.label && f.hint && typeof f.answer === 'string');
      if (f.options) assert(f.options.includes(f.answer) && new Set(f.options).size === f.options.length);
      else assert(f.mode === 'number' && f.unit && Number.isFinite(Number(f.answer)));
    }
  }
}
for (const i of [0, 1]) {
  const answers = pairs.map(p => p.questions[i].fields.map(f => f.answer));
  const [free, bound, total] = answers[0].map(Number);
  const target = 7e-5 / (i ? 4 : 1);
  const residual = 2.14 - bound / 2;
  assert(Math.abs(residual / 2000 - target) < 1e-12);
  assert(Math.abs(target * (free / 2000) ** 2 / 7e-11 - 1) < 1e-10);
  assert(Math.abs(free + bound - total) < 1e-10);
  const [reading, acid, percent] = answers[1].map(Number);
  assert.equal(reading, 10 + i * 0.20);
  assert(Math.abs(reading * 0.100 - acid) < 1e-10);
  assert(Math.abs(percent / 100 * 0.2 / 100 * 2000 + acid - 4) < 1e-10);
  const ca = i ? 400 : 100;
  const fraction = [(1-60/ca)*100, (1-2/10)*100];
  assert.deepEqual(answers[2].slice(0,2).map(Number), fraction);
  const winner = (a,b) => a > b ? 'Ca²⁺' : 'Mg²⁺';
  assert.equal(answers[2][2], [winner(ca-60,10-2),winner(...fraction)].join('、'));
}
console.log('3 challenge pairs verified · 6 question IDs, units, mass balance and Ksp');
