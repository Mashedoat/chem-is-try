'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('../practice/transfer.js');

// Read the variant parameters from its ID, independently of the displayed solution.
const saturation = (x, limit) =>
  x < limit ? '低于饱和' : x === limit ? '恰好饱和' : '将有沉淀析出';
const third = x => Number(x.toFixed(3));
const names = ['甲', '乙', '丙'];
const checks = {
  'ksp-ion': (a,b) => [a*b/10, saturation(a*b, 18)],
  'ksp-mix': (a,b) => [a*b/4, saturation(a*b, 4)],
  'ksp-sol': s => [s, 2*s],
  'ksp-order': (a,b,x,y) => {
    assert(x>0 && y>0);
    return [a, b, a < b ? 'AX' : a > b ? 'A₂Y' : '同时开始'];
  },
  'ksp-common': f => [f, 2*f].map(x => 4e-11 / (x*1e-3)**2 / 1e-6),
  'ksp-replace': (a,b) => [a*1e-8/(b*1e-10), b*1e-10/(a*1e-8)],
  'ksp-ph': p => [p, p+2],
  'transfer-acid': (u,e,j) => {
    const residual = (300-u+[-j,j,0][e])/100;
    const percent = ((3-residual)/2)*0.1/0.100*100;
    assert(residual>0 && percent>0 && percent<=100);
    return [residual, percent, ['偏大','偏小','不变'][e]];
  },
  'transfer-fluoride': (v,n) => {
    const solid = n/1000 - 1e-5*v;
    const free = Math.sqrt(7e-11/1e-5)*v;
    assert(solid>0);
    return [2000*solid, third(1000*free), third(42*(2*solid+free))];
  },
  'transfer-rate': (v,t,d,o) => [d/(2*v*t), 50*d/o],
  'transfer-curves': (t,k) => ['不能', 2*t, 2*k],
  'transfer-removal': (i,j,k) => {
    assert.notEqual(i,j);
    return [names[i], names[j], k];
  },
  'transfer-ratio': (a,b,d) => {
    assert(a>d && b>d && d>0);
    return [a-d, b-d, a===b ? '不能' : '能'];
  }
};

function random(seed) {
  return () => (seed = (Math.imul(seed,1664525)+1013904223)>>>0) / 4294967296;
}
function nonempty(s,id) {
  assert(typeof s==='string' && s.trim() && !/NaN|Infinity|undefined/.test(s), id);
}
const counts = new Map();
const variants = new Map();
for (const topic of ['ksp','transfer']) {
  const make = globalThis.ChemTransfer[topic];
  const rng = random(100), replay = random(100);
  for (let i=0;i<2048;i++) {
    const q = make(rng);
    assert.deepEqual(make(replay), q, 'Seed must replay '+q.id);
    assert.equal(q.topic,topic);
    const [prefix, template, ...values] = q.id.split('-');
    assert.equal(prefix, topic, q.id);
    const kind = prefix+'-'+template;
    const model = checks[kind];
    assert(model && values.length===model.length, q.id);
    assert(values.every(x=>x!=='' && Number.isFinite(Number(x))), q.id);
    const expected = model(...values.map(Number));
    assert.equal(q.fields.length, expected.length, q.id);
    assert(Array.isArray(q.steps) && q.steps.length>0, q.id);
    for (const s of [q.title,q.stem,q.hint,...q.steps]) nonempty(s,q.id);
    assert.match(q.lesson,/^[0-9]{2}$/);
    assert(fs.existsSync(path.join(__dirname,'../lessons',q.lesson+'.html')), q.id);
    q.fields.forEach((f,j) => {
      const context = q.id+' • '+f.label+' expected '+expected[j]+', got '+f.answer;
      for (const s of [f.label, f.hint, f.answer]) nonempty(s,context);
      if (f.options) {
        assert(f.options.length>=2 && f.options.length<=4, context);
        assert.equal(new Set(f.options).size,f.options.length,context);
        for (const s of f.options) nonempty(s,context);
        assert(f.options.includes(f.answer),context);
      } else assert.equal(f.mode,'number',context);
      if (typeof expected[j]==='number') {
        assert(Math.abs(Number(f.answer)-expected[j])<1e-9,context);
        if (f.tolerance!==undefined) assert(Number.isFinite(f.tolerance) && f.tolerance>=0,context);
      } else assert.equal(f.answer,expected[j],context);
    });
    const signature = JSON.stringify([q.stem,q.fields.map(f=>[f.label,f.answer])]);
    if (variants.has(q.id)) assert.equal(variants.get(q.id),signature,q.id);
    else {
      variants.set(q.id,signature);
      counts.set(kind,(counts.get(kind)||0)+1);
    }
  }
}
for (const k of Object.keys(checks)) assert(counts.get(k)>=2,'Missing variation in '+k);
console.log('Ksp and transfer • '+counts.size+' templates, '+variants.size+' reproducible variants checked');
