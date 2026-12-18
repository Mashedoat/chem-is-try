'use strict';
const assert=require('node:assert/strict');
require('../practice/bridge.js');
const {ChemBridge:bank}=globalThis;
const ids=new Set(),titles=new Set();
for (const topic of ['bridge','strength']) {
  const cases=bank.samples.filter(q=>q.topic===topic);
  assert(cases.length>=6);
  for(const [i,sample] of cases.entries()){
    const rng=()=>(i+0.5)/cases.length;
    const q=bank[topic](rng);
    assert.deepEqual(q,sample);
    assert.equal(q.lesson,'00');
    assert(q.id.startsWith(topic+'-'));
    assert(!ids.has(q.id)&&!titles.has(q.title));
    ids.add(q.id);titles.add(q.title);
    assert(q.hint&&q.stem&&q.steps.length>=2&&q.fields.length>=1&&q.fields.length<=3);
    for (const f of q.fields){
      assert(f.label&&f.hint&&typeof f.answer==='string'&&f.answer.length);
      if (f.options){
        assert.equal(new Set(f.options).size,f.options.length);
        assert(f.options.length>=2&&f.options.length<=4&&f.options.includes(f.answer));
        f.options.reverse();
      }else assert(f.mode==='number'&&Number.isFinite(Number(f.answer)));
    }
    // Drawing and reshuffling an exercise cannot mutate a future set.
    q.steps[0]='changed';q.fields[0].answer='changed';
    assert.deepEqual(bank[topic](rng),sample);
  }
}
assert.equal(ids.size,bank.samples.length);
const get=id=>bank.samples.find(q=>q.id===id);
const answers=id=>get(id).fields.map(f=>f.answer);
const check=(id,values)=>assert.deepEqual(answers(id),values.map(String),id);

// Read coefficients from the visible equation. Independently count elements and charge.
function counts(side){
  const bag={charge:0};
  for(const term of side.replaceAll('↑','').replaceAll('（浓）','').split(' + ')){
    const [,mult='1',formula,mag,sign]=term.match(/^(\d+)?([A-Za-z₀-₉]+)([²³]?)([⁺⁻]?)$/);
    bag.charge+=Number(mult)*({'²':2,'³':3,'':1}[mag])*({'⁺':1,'⁻':-1,'':0}[sign]);
    for(const [,element,num] of formula.matchAll(/([A-Z][a-z]?)([₀-₉]?)/g)){
      const quantity=num?'₀₁₂₃₄₅₆₇₈₉'.indexOf(num):1;
      bag[element]=(bag[element]||0)+Number(mult)*quantity;
    }
  }
  return bag;
}
const change={
  'bridge-mno2':[[2,-1,0],[1,4,2],2],
  'bridge-nf3':[[1,3,5],[2,3,2],2],
  'bridge-so2':[[1,4,6],[2,0,-1],1],
  'bridge-peroxide-iron':[[2,2,3],[2,-1,-2],2],
  'bridge-peroxide-chlorate':[[2,-1,0],[2,5,4],2],
  'bridge-cl-total':[[10,-1,0],[2,7,2],2],
  'bridge-peroxide-split':[[2,-1,0],[2,-1,-2],2]
};
const diff=([n,before,after])=>n*(after-before);
for (const [id,[donor,recipient,index]] of Object.entries(change)){
  const [left,right]=get(id).stem.split('\n')[0].split(' → ');
  assert.deepEqual(counts(left),counts(right),id);
  assert.equal(diff(donor),-diff(recipient));
  assert.equal(Number(answers(id)[index]),diff(donor));
}
check('bridge-mno2',[4,4-2,4-2]);
check('bridge-nf3',['既是氧化剂又是还原剂','HNO₃',5-3]);
check('bridge-so2',['S → I',6-4,'I₂']);
check('bridge-peroxide-iron',['氧化剂','Fe → O',2*(3-2)]);
check('bridge-peroxide-chlorate',['还原剂','O → Cl',2*(5-4)]);
check('bridge-cl-total',[2*5,2+2*2,2*(7-2)]);
const num=s=>Number(s.replace('−','-'));
const [ammonium,nitrate]=answers('bridge-valence').map(num);
assert.equal(ammonium+4,1);assert.equal(nitrate-6,-1);
assert.equal(2+2*num(answers('bridge-sulfur')[0])-6,0);
check('bridge-peroxide-split',['O','既是氧化剂又是还原剂',2]);
const reductions=['I⁻','Fe²⁺','Br⁻'];
const oxidants=['Cl₂','Fe³⁺','Cu²⁺','Fe²⁺'];
check('strength-iodide',[reductions[0],reductions.join(' ＞ ')]);
check('strength-iodide-reverse',['Fe³⁺',['I₂','Fe³⁺','Br₂'].join(' ＜ ')]);
check('strength-metal',['Zn²⁺','Cu²⁺','Zn']);
check('strength-chain',[oxidants[0],oxidants.slice(2).join(' ＞ ')]);
check('strength-mixture',[reductions[0],'I₂']);
check('strength-bromide',[reductions[1],2/2,1.5-2/2]);
check('strength-direction',['Br₂ + 2I⁻ → 2Br⁻ + I₂','不可行']);
check('strength-coexist',['Fe²⁺、H⁺、MnO₄⁻','Fe²⁺']);
console.log('4.1.1 · '+ids.size+' questions checked for answer consistency, transfer counts and relative strength.');
