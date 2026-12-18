// No DOM needed. Exercise the chemistry, not just answer formatting.
const assert = require('node:assert/strict');
require('../practice/core.js');
const {redox,conservation,ion} = globalThis.ChemCore;
function draw(gen,i,n,r=.42){
  let first=true;
  return gen(()=> { if(first){first=false; return (i+.5)/n} return r; });
}
const bank=new Map();
for(const [topic,gen,n] of [['redox',redox,11],['conservation',conservation,8],['ion',ion,9]]){
  for(let i=0;i<n;i++){
    for(const seed of [0,.11,.26,.36,.47,.53,.64,.72,.86,.999]){
      const q=draw(gen,i,n,seed);
      assert.equal(q.topic,topic);
      assert.deepEqual(q,draw(gen,i,n,seed));
      assert.ok(q.fields.length>=1 && q.fields.length<=3);
      assert.ok(q.hint && q.steps.length>=2 && q.steps.every(Boolean));
      for(const f of q.fields){
        assert.ok(f.label&&f.hint&&typeof f.answer==='string');
        if(f.options){
          assert.ok(f.options.includes(f.answer));
          assert.equal(new Set(f.options).size,f.options.length);
          assert.ok(f.options.length<=4);
        }else assert.ok(f.mode==='number' && Number.isFinite(+f.answer));
      }
      if(bank.has(q.id))assert.equal(q.stem,bank.get(q.id).stem);
      bank.set(q.id,q);
    }
  }
}
const ans=q=>q.fields.map(f=>f.answer);
function inventory(side){
  const totals={charge:0};
  for(const token of side.split(' + ')){
    const [,coeff,body,qty,sign]=token.match(/^(\d*)(.*?)([²³]?)([⁺⁻]?)$/u);
    const n=+(coeff||1);
    totals.charge+=n*({'':0,'⁺':1,'⁻':-1})[sign]*({'':1,'²':2,'³':3})[qty];
    for(const [,el,k] of body.matchAll(/([A-Z][a-z]?)([₀-₉]?)/gu)){
      totals[el]=(totals[el]||0)+n*(k?'₀₁₂₃₄₅₆₇₈₉'.indexOf(k):1);
    }
  }
  return totals;
}
for(let i=0;i<8;i++){
  const q=draw(redox,i,11);
  const eq=q.stem.split('\n').at(-1).replace(/[abc]/g,c=>{
    const n=ans(q)['abc'.indexOf(c)];return n==='1'?'':n;
  });
  assert.equal(eq,q.steps.at(-1));
  const [lhs,rhs]=eq.split(' → ');
  assert.deepEqual(inventory(lhs),inventory(rhs),q.id);
}
const solutions = [
  ['sodium-carbonate',['2','2']],['sodium-bicarbonate',['2','1']],['phosphate',['2','3','2']],
  ['ammonium',['[NH₃·H₂O]']],['acetate',['[CH₃COOH]','[CH₃COOH]']],
  ['phosphate-proton',['1','2']],['carbon-proton',['1','2']]
];
for(const [id,expected] of solutions)assert.deepEqual(ans(bank.get('conservation-'+id)),expected);
for(const [id,q] of bank){
  const a=ans(q), parts=id.split('-'), last=+parts.at(-1);
  if(id.startsWith('redox-iron-'))assert.equal(+a[1],last*5);
  if(id.startsWith('redox-iodide-'))assert.deepEqual(a.map(Number),[last/2,last]);
  if(id.startsWith('redox-zinc-'))assert.deepEqual(a.map(Number),[last/2,last]);
  if(id.startsWith('conservation-mixture-')){
    const n=+parts.at(-2); assert.deepEqual(a.map(Number),[(2*n+2)/last,(n+2)/last]);
  }
  if(id.startsWith('ion-weak-acid-'))assert.equal(+a[0]*last,2);
  if(id.startsWith('ion-weak-base-'))assert.ok(Math.abs(+a[0]/last-1.8)<1e-10);
  if(id.startsWith('ion-neutral-')){
    const [,acidV,molarity,baseV]=q.stem.match(/将 (\d+) mL ([.\d]+) mol\/L 盐酸与 (\d+) mL/);
    assert.equal(a[0],'OH⁻');
    const target=1000*molarity*(baseV-acidV)/(Number(baseV)+Number(acidV));
    assert.ok(Math.abs(+a[1]-target)<=q.fields[1].tolerance);
  }
  if(id.startsWith('ion-dilution-'))assert.equal(+a[1],+parts.at(-2)+Math.log10(last));
}
assert.deepEqual(ans(bank.get('ion-hot-water')),['6','中性']);
assert.deepEqual(ans(bank.get('ion-common')),['减小','增大','不变']);
assert.deepEqual(ans(bank.get('ion-dilution')),['增大','减小','不变']);
console.log('Core chemistry · 28 templates verified, including charge and atoms in all 8 half-reactions.');
