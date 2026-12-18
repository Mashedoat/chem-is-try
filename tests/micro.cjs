'use strict';
const assert=require('node:assert/strict');
require('../practice/micro.js');
const {pool,unseen}=globalThis.ChemMicro;
const ids=new Set();
function structure(q){
 assert(q.id&&q.title&&q.stem&&q.hint&&q.reactionId&&q.steps.length>=2);
 assert(!ids.has(q.id),q.id);
 ids.add(q.id);
 for(const f of q.fields){
  assert.equal(typeof f.answer,'string');
  assert(f.label&&f.hint);
  if(f.options){
   assert(f.options.includes(f.answer));
   assert.equal(new Set(f.options).size,f.options.length);
   for(const [value,kind] of Object.entries(f.evidence||{})){
    assert(f.options.includes(value)&&value!==f.answer);
    assert(kind===q.skill&&['direction','species'].includes(kind));
   }
  }else{
   assert.equal(f.mode,'number');
   assert(Number.isFinite(Number(f.answer)));
   assert(!f.evidence);
  }
 }
}
assert.deepEqual(Object.keys(pool),['direction','atoms','species','hydrogen','lcm']);
for(const [skill,bank] of Object.entries(pool)){
 assert(bank.length>=3);
 assert.equal(new Set(bank.map(x=>x.reactionId)).size,bank.length);
 for(const q of bank){
  structure(q);
  assert(q.id.startsWith('micro-'));
  assert.equal(q.kind,'micro');
  assert.equal(q.skill,skill);
  assert.equal(q.topic,'writing');
  assert(q.fields.length>=1&&q.fields.length<=2);
 }
}
const answers=q=>q.fields.map(f=>Number(f.answer));
for(const q of pool.direction){
 const [before,after]={'zn-zn2':[0,2],'fe3-fe2':[3,2],'ag-agplus':[0,1],'cu2-cu':[2,0]}[q.reactionId];
 assert.equal(q.fields[0].answer,before<after?'失电子':'得电子');
}
for(const q of pool.species){
 const wanted={'zn-cu':'Cu²⁺','cu-ag':'Cu','agplus-ag':'Ag⁺','zn-zn2':'Zn'};
 assert.equal(q.fields[0].answer,wanted[q.reactionId]);
}
for(const q of pool.atoms){
 const [n,subscript,delta]={'cl2-cl':[1,2,1],'o2-water':[1,2,2],'peroxide-water':[1,2,1],'peroxide-oxygen':[2,2,1]}[q.reactionId];
 assert.deepEqual(answers(q),[n*subscript,n*subscript*delta]);
}
for(const q of pool.hydrogen){
 // [oxygen left, hydrogen left, net charge left before H+ and e-,
 //  oxygen on fixed product, net charge on fixed product, e-]
 const [ox,h,charge,oxAfter,target,e]={
  'permanganate-mn2':[4,0,-1,0,2,5], 'peroxide-water':[2,2,0,0,0,2],
  'chlorate-clo2':[3,0,-1,2,0,1], 'nitrate-no':[3,0,-1,1,0,3]
 }[q.reactionId];
 const a=answers(q);
 const water=a.length===2?a[0]:2;
 const proton=a.at(-1);
 assert.equal(oxAfter+water,ox);
 assert.equal(2*water,h+proton);
 assert.equal(charge+proton-e,target);
}
for(const q of pool.lcm){
 const [a,b]=answers(q),[give,take]=q.reactionId.split('-').slice(1).map(Number);
 assert.equal(give*a,take*b);
 for(let n=1;n<give*a;n++)assert(n%give!==0||n%take!==0);
}
assert.equal(unseen.length,6);
const examples={
 'ni-cu':[.4,2,2], 'fe-ag':[.6,1,2], 'br-iodide':[.3,2,2],
 'm-cu':[3,2,3], 'al-ni':[.4,3,2], 'gold-cu':[.2,3,2]
};
for(const q of unseen){
 structure(q);
 assert.equal(q.kind,'unseen');assert.equal(q.topic,'transfer');
 assert(!q.reason&&!q.example);
 assert.equal(q.fields.length,1);
 assert.equal(q.fields[0].mode,'number');assert.equal(q.fields[0].unit,'mol');
 const [amount,perKnown,perAsked]=examples[q.reactionId];
 assert(q.stem.includes(amount+' mol'));
 assert(Math.abs(amount*perKnown-answers(q)[0]*perAsked)<1e-10);
 assert.equal(q.difficulty,Math.max(perKnown,perAsked)>2?2:1);
 assert(!/守恒|氧化|还原|电子|电荷|半反应|化合价|迁移|桥|配平|→/.test([q.title,q.stem,q.fields[0].label].join(' ')));
}
const target=unseen.find(q=>q.reactionId==='m-cu');
assert.equal(target.difficulty,2);assert.equal(target.fields[0].answer,'2');
console.log('Micro practice · 20 targeted checks, 6 unlabelled scenarios, conserved quantities and disclosure boundaries verified.');
