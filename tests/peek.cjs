const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('../practice/peek.js');
const bank = globalThis.ChemPeek;
const expected = ['bridge','redox','strength','balance','rate','ion','conservation','titration','ksp','application','electrode'];
assert.deepEqual(Object.keys(bank), expected);
const prompts = new Set();
for (const subject of expected) {
  assert.equal(bank[subject].length,2);
  for (const tuple of bank[subject]) {
    assert.equal(tuple.length,7);
    const [lesson,title,example,stem,answer,options,explanation] = tuple;
    assert(/^\d{2}$/.test(lesson));
    assert(fs.existsSync(path.join(__dirname,'..','lessons',lesson+'.html')));
    for (const t of [title,example,stem,answer,...options,explanation]) {
      assert(typeof t === 'string' && t.trim().length && !/[<>\r\n]/.test(t));
    }
    assert(example.endsWith('。') && stem.endsWith('？') && explanation.endsWith('。'));
    assert(!prompts.has(stem));
    prompts.add(stem);
    assert(options.length >= 2 && options.length <= 4);
    assert(new Set(options).size === options.length && options.includes(answer));
  }
}
assert.equal(prompts.size,22);
assert.equal(bank.rate[1][4],(5-2)/5*100+'%');
assert.equal(bank.application[0][4],(8-2)/8*100+'%');
assert.equal(bank.titration[0][4],(21.40-1.30).toFixed(2)+' mL');
assert.equal(bank.electrode[1][4],2*3+' mmol');
console.log('22 additional previews verified · 11 topics, lesson links, unique prompts and answer choices');
