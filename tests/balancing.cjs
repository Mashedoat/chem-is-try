'use strict';
const assert=require('node:assert/strict');
require('../practice/balancing.js');
const {samples,byId,balance}=globalThis.ChemBalancing;
const gcd=(a,b)=>b?gcd(b,a%b):a;
function chargeOf(species){
 const m=species.match(/([²³]?)([⁻⁺])$/u);
 return m?Number(m[1].normalize('NFKC')||1)*(m[2]==='⁻'?-1:1):0;
}
function parseAtoms(species){
 const formula=species.replace(/[²³]?[⁻⁺]$/u,'').normalize('NFKC');
 const counts={};
 const pattern=/([A-Z][a-z]?|\([A-Za-z0-9]+\))(\d*)/g;
 const matches=Array.from(formula.matchAll(pattern));
 assert.equal(matches.map(m=>m[0]).join(''),formula);
 for(const [,group,n] of matches){
  const atoms=group[0]==='('?parseAtoms(group.slice(1,-1)):{[group]:1};
  for(const [el,c] of Object.entries(atoms))counts[el]=(counts[el]||0)+c*Number(n||1);
 }
 return counts;
}
function side(s){
 const total={charge:0},amounts={};
 for(const term of s.split(' + ')){
  const [,n,species]=term.replace(/↑/g,'').match(/^(\d*)([^\d].*)$/u);
  const k=Number(n||1);
  assert(k>0&&Number.isInteger(k));assert(!Object.hasOwn(amounts,species));
  amounts[species]=k;
  for(const [atom,count] of Object.entries(parseAtoms(species)))total[atom]=(total[atom]||0)+count*k;
  total.charge+=k*chargeOf(species);
 }
 return {amounts,total};
}
// Derive field values from the independently parsed equation and oxidation-state changes.
const check={
 carbon:m=>[4-0,m['NO₂'],m['H₂O']],
 'copper-conc':m=>[m['NO₂'],(m['HNO₃']-m['NO₂'])/m['Cu'],m['HNO₃']],
 'copper-dilute':m=>[m['Cu'],m['NO'],m['HNO₃']],
 pyrite:m=>[(3-2)+2*(4-(-1)),m['FeS₂'],m['O₂']],
 chlorine:m=>[m['KCl'],m['Cl₂'],m['KOH']],
 'iron-peroxide':m=>[m['Fe²⁺'],'H⁺',m['H⁺']],
 oxalate:m=>[m['MnO₄⁻'],m['C₂O₄²⁻'],m['H⁺']],
 'permanganate-peroxide':m=>['还原剂',m['H₂O₂'],m['H⁺']],
 ferrate:m=>[m['ClO⁻'],m['OH⁻'],m['H₂O']],
 dichromate:m=>[m['Cl₂'],2*m['Cl₂']/m['K₂Cr₂O₇'],m['HCl']]
};
assert.equal(samples.length,10);
assert.equal(new Set(samples.map(q=>q.id)).size,samples.length);
for(const [i,q] of samples.entries()){
 assert.equal(q.topic,'balance');assert.equal(q.lesson,'00');
 assert(q.title&&q.hint&&q.stem&&q.steps.length>=3);
 assert.equal(q.fields.length,3);
 assert.deepEqual(q,balance(()=>(i+0.5)/samples.length));
 assert.deepEqual(q,byId(q.id));
 const [left,right]=q.steps.at(-1).split(' → ').map(side);
 assert.deepEqual(left.total,right.total,q.id);
 const all={...left.amounts,...right.amounts};
 assert.equal(Object.values(all).reduce(gcd),1,q.id);
 const stem=q.stem.split('\n').at(-1).replace('□','H⁺').replaceAll('↑','').split(/ → | \+ /);
 assert.deepEqual(Object.keys(all),stem,q.id);
 const want=check[q.id.replace(/^balance-/,'')](all).map(String);
 assert.deepEqual(q.fields.map(f=>f.answer),want,q.id);
 for(const f of q.fields){
  assert(f.label&&f.hint);
  if(f.options)assert(f.options.includes(f.answer));
  else assert(f.mode==='number'&&Number.isInteger(+f.answer));
 }
}
const copy=byId('balance-iron-peroxide');
copy.fields[1].options.reverse();
assert.notDeepEqual(copy,byId(copy.id));
assert.equal(byId('not-present'),undefined);
console.log('4.1.2 · 10 equations independently checked for atoms, charge, minimal coefficients and 30 answers.');
