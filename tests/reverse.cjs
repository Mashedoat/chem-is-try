'use strict';
// Independently count atoms and charges in the displayed question, including deliberately incorrect lines.
const assert=require('node:assert/strict');
require('../practice/reverse.js');
const {samples,byId}=globalThis.ChemReverse;
const e='e⁻';
function charge(symbol){
  const mark=symbol.match(/([²³⁴]?)(⁺|⁻)$/u);
  return mark?Number(mark[1].normalize('NFKC')||1)*(mark[2]==='⁺'?1:-1):0;
}
function add(target,k,v){target[k]=(target[k]||0)+v}
function parse(line,valid=true){
  const sides=line.split(' → '),counts={},balance={charge:0};
  assert.equal(sides.length,2,line);
  for(const [i,side] of sides.entries()){
    for(const term of side.split(' + ')){
      const m=term.match(/^(\d*)(e⁻|(?:[A-Z][a-z]?[₀-₉]*)+(?:[²³⁴]?[⁺⁻])?)$/u);
      assert(m,term);
      const v=Number(m[1]||1)*(i===0?-1:1),id=m[2];
      assert(!Object.hasOwn(counts,id)&&v!==0,id);
      counts[id]=v;
      add(balance,'charge',v*charge(id));
      for(const [,element,n] of id.matchAll(/([A-Z][a-z]?)([₀-₉]*)/gu)){
        add(balance,element,v*Number(n.normalize('NFKC')||1));
      }
    }
  }
  assert.equal(Object.values(balance).every(x=>x===0),valid,line);
  assert.equal(Object.values(counts).map(Math.abs).reduce(gcd),1,line);
  return {counts,balance};
}
function gcd(a,b){return b?gcd(b,a%b):a}
const ids=new Set();
for(const q of samples){
  assert(!ids.has(q.id));ids.add(q.id);
  assert.deepEqual(byId(q.id),q);
  assert(q.reactionId && q.title && q.hint && q.steps.length>=2 && q.steps.every(s=>s.trim()));
  assert.equal(q.lesson,'00');
  assert.equal(q.topic,'writing');
  const lines=q.stem.split('\n'),fields=q.fields;
  for(const f of fields){
    assert(f.hint&&f.label&&typeof f.answer==='string'&&f.answer.length);
    if(f.options){
      assert(f.options.includes(f.answer));
      assert.equal(new Set(f.options).size,f.options.length);
    }
    if(f.tokens){
      const counts=parse(f.answer).counts;
      assert.deepEqual([...f.tokens].sort(),Object.keys(counts).filter(x=>x!==e).sort());
      assert(q.steps.at(-1).includes(f.answer));
    }
  }
  if(q.kind==='roles'){
    const {counts}=parse(lines[1]);
    const [giver,receiver,n]=q.flow;
    assert.equal(fields.length,2);
    assert.deepEqual(fields.map(f=>f.answer),[giver,receiver]);
    for(const [j,id] of [giver,receiver].entries()){
      assert(counts[id]<0);
      const element=id.match(/^[A-Z][a-z]?/)[0];
      const ending=Object.keys(counts).find(x=>counts[x]>0&&x.match(/^[A-Z][a-z]?/)[0]===element);
      assert(ending);
      const delta=charge(id)*counts[id]+charge(ending)*counts[ending];
      assert.equal(delta,j?-n:n);
      assert.deepEqual(new Set(fields[j].options),new Set(Object.keys(counts)));
    }
  }else if(q.kind==='synthesize'){
    const half=lines.slice(1,3).map(line=>parse(line.slice(2)).counts);
    const [a,b]=half.map(x=>x[e]);
    assert(a*b<0);
    const lcm=Math.abs(a*b)/gcd(Math.abs(a),Math.abs(b));
    assert.equal(fields.length,2);
    assert.equal(fields[0].mode,'number');
    assert.equal(+fields[0].answer,lcm);
    assert.equal(fields[1].mode,'net');
    const total={};
    for(const h of half){
      const multiplier=lcm/Math.abs(h[e]);
      for(const [k,v] of Object.entries(h))add(total,k,v*multiplier);
    }
    assert.equal(total[e],0);
    for(const k of Object.keys(total))if(total[k]===0)delete total[k];
    assert.deepEqual(parse(fields[1].answer).counts,total,q.id);
  }else{
    assert.equal(q.kind,'repair');
    assert.equal(fields.length,4);
    const {counts,balance}=parse(lines[1],false);
    const corrected=parse(fields[3].answer).counts;
    assert.equal(fields[3].mode,'equation');
    const atom={铁:'Fe',锌:'Zn',铜:'Cu',碘:'I',氢:'H'}[fields[0].label[0]];
    assert(Object.hasOwn(balance,atom));
    for(const [k,v] of Object.entries(counts))if(k!==e)assert(v*corrected[k]>0,'转化方向不应改变');
    const checks=[balance[atom]===0,balance.charge===0,counts[e]*corrected[e]>0];
    assert.deepEqual(fields.slice(0,3).map(f=>f.answer),checks.map(ok=>ok?'是':'否'),q.id);
    if(q.id==='repair-fe2-fe3'){
      assert.equal(lines[1],'Fe²⁺ + e⁻ → Fe³⁺');
      assert.deepEqual({...counts,[e]:-counts[e]},corrected);
    }
  }
}
for(const [kind,min] of [['roles',2],['synthesize',4],['repair',4]])assert(samples.filter(x=>x.kind===kind).length>=min);
assert(byId('repair-fe2-fe3'));
console.log('Reverse practice · '+samples.length+' cases checked for roles, electron cancellation, net reactions and error diagnoses.');
