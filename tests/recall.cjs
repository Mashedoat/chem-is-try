'use strict';
// Verify the chemistry directly from the printed formulas, independently of the answer matcher.
const assert=require('node:assert/strict');
require('../practice/recall.js');
const {samples,writing,byId}=globalThis.ChemRecall;
const gcd=(x,y)=>y?gcd(y,x%y):x;
const electron='e⁻';
const add=(ledger,k,v)=>{ledger[k]=(ledger[k]||0)+v};
function parse(equation){
  const halves=equation.split(' → ');
  assert.equal(halves.length,2,equation);
  const amounts={},delta={charge:0};
  for(const [i,side] of halves.entries()){
    for(const token of side.split(' + ')){
      const m=/^(\d*)(e⁻|(?:[A-Z][a-z]?[₀-₉]*)+(?:[²³]?[⁺⁻])?)$/u.exec(token);
      assert(m,'Unexpected term '+token);
      const [,coefficient,species]=m;
      const count=(i?1:-1)*Number(coefficient||1);
      assert(count&&!Object.hasOwn(amounts,species),equation);
      amounts[species]=count;
      const charge=/([²³]?)([⁺⁻])$/u.exec(species);
      if(charge)add(delta,'charge',count*(charge[2]==='⁺'?1:-1)*Number(charge[1].normalize('NFKC')||1));
      for(const [,element,n] of species.matchAll(/([A-Z][a-z]?)([₀-₉]*)/gu)){
        add(delta,element,count*Number(n.normalize('NFKC')||1));
      }
    }
  }
  for(const [key,n] of Object.entries(delta))assert.equal(n,0,equation+' · '+key);
  assert.equal(Object.values(amounts).map(Math.abs).reduce(gcd),1,equation);
  return amounts;
}
assert.equal(samples.length,6);
assert.deepEqual(new Set(samples.map(q=>q.id)),new Set(['cell','iron','chlorate','iodide','silver','permanganate'].map(id=>'write-'+id)));
for(const [index,q] of samples.entries()){
  assert.equal(q.topic,'writing');assert.equal(q.lesson,'00');
  assert.equal(q.fields.length,2);assert(q.title&&q.stem&&q.hint&&q.steps.length>=3);
  assert.deepEqual(writing(()=>(index+0.5)/samples.length),q);
  assert.deepEqual(byId(q.id.slice('write-'.length)),q);
  const half=q.fields.map(f=>{
    assert.equal(f.mode,'equation');
    assert(f.label&&f.hint&&f.tokens.length);
    const eq=parse(f.answer);
    assert(eq[electron],f.answer);
    assert.deepEqual(f.tokens.slice().sort(),Object.keys(eq).filter(x=>x!==electron).sort());
    return eq;
  });
  const loss=half.find(h=>h[electron]>0),gain=half.find(h=>h[electron]<0);
  assert(loss&&gain,q.id);
  const [donor,acceptor,transfer]=q.flow;
  assert(loss[donor]<0&&gain[acceptor]<0,q.id);
  const a=loss[electron],b=-gain[electron];
  const lcm=a*b/gcd(a,b);
  assert.equal(transfer,lcm,q.id);
  // Scale each half to the same electron count and cancel all species common to both sides.
  const sum={};
  for(const h of half){
    const mult=lcm/Math.abs(h[electron]);
    for(const [species,n] of Object.entries(h))add(sum,species,n*mult);
  }
  assert.equal(sum[electron],0);
  for(const k of Object.keys(sum))if(!sum[k])delete sum[k];
  const match=q.steps.at(-1).match(/得到\s+([^。]*→[^。]*)。/u);
  assert(match,q.id+' needs the net reaction');
  const net=parse(match[1]);
  assert(!Object.hasOwn(net,electron));
  assert.deepEqual(net,sum,q.id+' · net equation disagrees with the two half-reactions');
}
console.log('Recall · 6 pairs, 12 half-reactions and 6 net equations verified for atoms, charge, transfer direction and electron counts.');
