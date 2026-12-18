'use strict';
const assert = require('node:assert/strict');
require('../practice/titration.js');

// Calculate from the parameters encoded in the ID. Only round the requested final result.
const round = (n, places) => Math.round((n + Number.EPSILON) * 10**places) / 10**places;
const checks = {
  reading(i,v) {
    assert(i>=0 && v>0 && i+v<=5000);
    return [v/100, round(0.1000*(v/100)/25,4)];
  },
  sulfur(v,c) {
    const acid = v*c/2;
    return [v*c, acid, round(acid/20,4)];
  },
  rinse: i => Array(2).fill(['偏大','偏大','不变','偏小','偏大'][i]),
  sample(a,v) {
    const used = a - 0.100*v;
    assert(used>0 && used<=4);
    return [0.100*v, used, (used/2)*100/200*100];
  },
  error(i) {
    const sign = [-1,1,-1,1,0][i];
    return [sign,sign,-sign].map(x=>['偏小','不变','偏大'][x+1]);
  },
  portion(v,m) {
    const total = v*0.100/(m/100);
    assert(total>0 && total<4);
    return [v*0.100,total,(4-total)/2];
  },
  fluoride(v,n,f) {
    const salt = 2*(n/1000-v*1e-5)+f*v/1000;
    return [f,salt*1000,salt*42000];
  },
  window: (p,q) => [p,q,'下限可取，上限不可取'],
  outlet(v,c,f) {
    const limit = 0.05e-3/50;
    const mol = v*(c*1e-3/50-limit+f*1e-6);
    return [limit*1e6,f,round(mol*106000,2)];
  },
  yield: (i,j) => [i-j,100*(1-j/i),100*(1-0.1/2)],
  buffer: (i,r) => [i,round((1.8e-5/(i*1e-5))**(r===0 ? 1 : -1),2)]
};

const random = (s=72) => () => (s = (Math.imul(1664525,s)+1013904223)>>>0)/2**32;
const seen = new Map();
for (const topic of ['titration','application']) {
  const make = globalThis.ChemTitration[topic], rng = random(), replay = random();
  for (let i=0;i<1024;i++) {
    const q = make(rng);
    assert.deepEqual(q,make(replay),q.id);
    const [prefix,key,...values] = q.id.split('-');
    assert.equal(prefix,topic);
    assert.equal(q.topic,topic);
    assert(checks[key] && checks[key].length===values.length,q.id);
    assert(values.every(s=>s!=='' && Number.isFinite(+s)),q.id);
    const expected = checks[key](...values.map(Number));
    assert.equal(q.fields.length,expected.length,q.id);
    assert(q.title && q.stem && q.hint && q.steps.length && /^\d\d$/.test(q.lesson),q.id);
    q.fields.forEach((f,j)=>{
      const target = expected[j], msg = q.id+' • '+f.label+' expected '+target+', got '+f.answer;
      assert(f.hint && f.label && typeof f.answer==='string' && f.answer.trim(),msg);
      if (typeof target==='number') {
        assert(Math.abs(+f.answer-target)<1e-9,msg);
        assert(f.options || f.mode==='number',msg);
      } else assert.equal(f.answer,target,msg);
      if (f.options) assert(f.options.length>=2 && f.options.includes(f.answer) &&
        new Set(f.options).size===f.options.length,msg);
    });
    if (!seen.has(key)) seen.set(key,new Set());
    seen.get(key).add(q.id);
  }
}
for (const key of Object.keys(checks)) {
  const count = seen.get(key)?.size || 0;
  if (['rinse','error'].includes(key)) assert.equal(count,5,key);
  else assert(count>=2,key);
}
console.log('Titration and application • '+seen.size+' templates verified');
