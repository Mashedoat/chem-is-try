'use strict';
const assert = require('node:assert/strict');
for (const name of ['reactions','core','bridge','recall','balancing','extension','reverse','micro']) {
  require('../practice/' + name + '.js');
}
const R = globalThis.ChemReactions;
const byId = id => R.id({id});
const halves = id => R.parts({id});
const shared = (a,b) => halves(a).filter(x => halves(b).includes(x));

for (const [key, names] of [
  ['fe-peroxide', ['bridge-peroxide-iron', 'bridge-peroxide-iron-write', 'half-iron', 'write-iron', 'balance-iron-peroxide']],
  ['chlorate-peroxide', ['bridge-peroxide-chlorate', 'bridge-peroxide-chlorate-write', 'half-chlorate', 'write-chlorate']],
  ['zn-cu', ['write-cell', 'strength-metal', 'electrode-salt-bridge']],
  ['permanganate-iron', ['redox-iron-6', 'strength-coexist', 'write-permanganate']],
  ['mg-fluoride', ['pair-mg-175', 'transfer-fluoride-0.5-2', 'application-fluoride-1-2-3']],
  ['carbonate-back-titration', ['pair-acid-bubble', 'titration-error-0', 'transfer-acid-120-0-2']],
  ['so2-oxygen', ['rate-oxygen-2-4-0.2', 'transfer-rate-2-4-4-10', 'rate-intersection']]
]) for (const name of names) assert.equal(byId(name), key, name);

assert.deepEqual(halves('half-iron'), ['fe2-fe3', 'peroxide-water']);
assert.deepEqual(halves('write-cell'), ['cu2-cu', 'zn-zn2']);
assert.deepEqual(shared('write-iron', 'write-permanganate'), ['fe2-fe3']);
assert.deepEqual(shared('write-iron', 'redox-peroxide-gain'), ['peroxide-water']);
assert.deepEqual(shared('write-iron', 'write-chlorate'), []);
assert.deepEqual(shared('write-iron', 'write-iodide'), []);
assert.deepEqual(shared('write-cell', 'write-silver'), []);
assert.deepEqual(shared('write-iron', 'peek-redox-0'), ['fe2-fe3']);
assert.deepEqual(shared('write-cell', 'peek-redox-1'), ['cu2-cu','zn-zn2']);
assert.deepEqual(shared('write-silver', 'peek-redox-2'), ['agplus-ag']);
assert.notEqual(byId('balance-copper-conc'), byId('balance-copper-dilute'));
assert.notEqual(byId('titration-reading-20-1560'), byId('titration-portion-6-50'));
assert.notEqual(byId('redox-permanganate'), byId('redox-manganese-dioxide'));
assert.equal(byId('strength-iodide'), byId('strength-iodide-reverse'));
assert.deepEqual(R.ids({id:'strength-iodide'}), ['fe-iodide-bromine','fe-iodide','br-iron']);
assert(R.ids({id:'strength-iodide'}).includes(byId('write-iodide')));
assert.equal(R.id({id:'write-iron',reactionId:'added'}), 'added');
for (const q of [{}, null, {id:'bridge-valence'}, {id:'__proto__'}, {id:'unlisted',stem:'Fe²⁺ H₂O₂'}]) {
  assert.equal(R.id(q), '');
  assert.deepEqual(R.parts(q), []);
  assert.deepEqual(R.ids(q), []);
}

// 对照实际题库，防止插入新题、修改题号后原来的关联静默丢失。
for (const q of [...ChemBridge.samples, ...ChemBalancing.samples, ...ChemRecall.samples]) {
  if (!['bridge-valence','bridge-sulfur'].includes(q.id)) assert(R.id(q), q.id);
}
for (const q of [...ChemReverse.samples, ...ChemMicro.unseen, ...Object.values(ChemMicro.pool).flat()]) {
  assert.equal(R.id(q), q.reactionId, q.id);
  if (q.skill !== 'lcm') assert(R.parts(q).length, q.id);
}
for (let i=0; i<60; i++) {
  const rng = () => (i+0.5)/60;
  assert(R.parts(ChemCore.redox(rng)).length);
  assert(R.id(ChemExtension.electrode(rng)));
}
console.log('反应识别、半反应方向与预习线索检查通过');
