'use strict';
const assert=require('node:assert/strict');
require('../practice/equation.js');
const {check,matches}=globalThis.ChemEquation;
const bank=[
 ['Fe²⁺ → Fe³⁺ + e⁻','Fe2+=Fe3++e-','Fe²⁺−e⁻＝Fe³⁺','2Fe^2+ - 2e^- == 2Fe^{3+}','Fe2+->e-+Fe3+'],
 ['Zn → Zn²⁺ + 2e⁻','Zn-2e-=Zn2+','１Ｚｎ－２ｅ－＝１Ｚｎ２＋','Zn==2e^-+Zn^2+','Zn-2e-->Zn2+'],
 ['Cu²⁺ + 2e⁻ → Cu','2e-+Cu2+=Cu','2Cu2++4e-->2Cu','1Cu^{2+} + 2e^{-} = 1Cu'],
 ['ClO₃⁻ + 2H⁺ + e⁻ → ClO₂ + H₂O','ClO3-+2H++e-=ClO2+H2O','e- + 2H^+ + ClO3^- -> H₂O + ClO₂','2ClO3-+2e-+4H+=2H2O+2ClO2'],
 ['H₂O₂ → O₂ + 2H⁺ + 2e⁻','H2O2-2e-=2H++O2','H2O2=O2+2H++2e-'],
 ['H₂O₂ + 2H⁺ + 2e⁻ → 2H₂O','H2O2+2H++2e-=2H2O','2e-+2H++H₂O2⟶2H₂O'],
 ['2I⁻ → I₂ + 2e⁻','2I--2e-=I2','2I^- = I2 + 2e^-'],
 ['Ag⁺ + e⁻ → Ag','e-+Ag+=Ag','2Ag++2e-=2Ag'],
 ['Mg → Mg²⁺ + 2e⁻','Mg-2e-=Mg2+','Mg=Mg2++2e-'],
 ['Cl₂ + 2e⁻ → 2Cl⁻','Cl2+2e-=2Cl-','2e-+Cl2=2Cl-'],
 ['MnO₄⁻ + 8H⁺ + 5e⁻ → Mn²⁺ + 4H₂O','MnO4-+8H++5e-=Mn2++4H2O','8H++5e-+MnO4^-→4H2O+Mn^2+'],
 ['Cr₂O₇²⁻ + 14H⁺ + 6e⁻ → 2Cr³⁺ + 7H₂O','Cr2O7^2-+14H++6e-=2Cr3++7H2O','6e-+14H++Cr2O72-=7H2O+2Cr3+'],
 ['O₂ + 2H₂O + 4e⁻ → 4OH⁻','4e-+O2+2H2O=4OH-'],
 ['Cu → Cu²⁺ + 2e⁻','Cu=Cu2++2e-']
];
for(const [answer,...forms] of bank){
 for(const raw of [answer, ...forms]){
  assert.deepEqual(check(answer,raw),{ok:true,hint:''},raw);
  assert(matches(answer,raw));
 }
 for(const raw of [answer.split(' → ').reverse().join(' → '),answer.replace('e⁻','e⁺'),answer+' + H⁺',answer+' + e⁻',answer+' + Zn',answer.replace('→',''),null,'','  ', 'x'.repeat(9999)]){
  const result=check(answer,raw);assert(!result.ok&&result.hint,raw);
 }
}
const rejected=[
 [0,'Fe2+=Fe2++e-','Fe2+=Fe3+','Fe2+=Fe3++2e-','Fe3++e-=Fe2+','Fe₂⁺ → Fe³⁺ + e⁻','fe2+=fe3++e-','Fe2+=Fe3+e-','Fe^2++e-=Fe^3+','0Fe2+=0Fe3++0e-','Fe2+=Fe3++e-+'],
 [1,'Zn=Zn2++e-','Zn-2e+=Zn2+','Zn-2e=Zn2+','Zn-2e-=Zn+','Zn-2e-=Zn₂⁺','Zn+2e-=Zn2+','2Zn=2Zn2++2e-','Zn=Zn2++2e-=2'],
 [2,'Cu2+=Cu-2e-','Cu2+-2e-=Cu','Cu2++2e-=cu','Cu2+2e-=Cu','Cu2++2e-=Cu+'],
 [3,'ClO3-+2H++e-=ClO3+H2O','ClO3-+2H++e-=ClO2','ClO3+2H++e-=ClO2+H2O','ClO³⁻+2H++e-=ClO2+H2O'],
 [5,'H2O2+2e-=2H2O','H2O2+2H++2e-=H2O','H2O2+2H++2e-=2H2O2','H2O2+2H++2e-=2H²O'],
 [7,'Ag+e-=Ag','Ag++e-=Ag+'],[8,'Mg=Mg2++2e-+Mg'],
 [10,'MnO4-+8H++5e-=Mn2++3H2O','MnO4-+8H++4e-=Mn2++4H2O'],
 [11,'Cr2O7^-+14H++6e-=2Cr3++7H2O']
];
for(const [index,...wrong] of rejected)for(const value of wrong){
 const result=check(bank[index][0],value);
 assert(!result.ok&&result.hint&&!result.hint.includes(bank[index][0]),value);
}
assert.match(check(bank[1][0],'Zn+2e-=Zn2+').hint,/哪一侧/);
assert.match(check(bank[1][0],'Zn=Zn2++e-').hint,/电子数/);
assert.match(check(bank[5][0],'H2O2+2e-=2H2O').hint,/酸碱/);
assert.match(check(bank[0][0],'Fe2+=Fe3+').hint,/电子/);
console.log('Half-equation input · 14 reactions, keyboard and school notation, coefficient multiples, invalid products/charges and focused feedback checked.');

// Net equations are checked against their own key without using the half-equation
// path. Electron bookkeeping must disappear in the final answer.
const {checkNet,matchesNet}=globalThis.ChemEquation;
const net=[
 ['Zn + Cu²⁺ → Zn²⁺ + Cu','Zn+Cu2+=Zn2++Cu','Cu²⁺ + Zn → Cu + Zn²⁺','2Cu^2++2Zn=2Cu+2Zn^{2+}'],
 ['Cu + 2Ag⁺ → Cu²⁺ + 2Ag','Cu+2Ag+=Cu2++2Ag','４Ａｇ＋＋２Ｃｕ＝４Ａｇ＋２Ｃｕ２＋'],
 ['2Fe³⁺ + 2I⁻ → 2Fe²⁺ + I₂','2I-+2Fe3+=I2+2Fe2+','2Fe3++2I-->2Fe2++I2'],
 ['2Fe²⁺ + H₂O₂ + 2H⁺ → 2Fe³⁺ + 2H₂O','2H++H2O2+2Fe2+=2H2O+2Fe3+'],
 ['H₂O₂ + 2ClO₃⁻ + 2H⁺ → O₂ + 2ClO₂ + 2H₂O','H2O2+2ClO3-+2H+=O2+2ClO2+2H2O'],
 ['MnO₄⁻ + 8H⁺ + 5Fe²⁺ → Mn²⁺ + 4H₂O + 5Fe³⁺','5Fe2++MnO4-+8H+=4H2O+5Fe3++Mn2+']
];
for(const [answer,...forms] of net){
 for(const raw of [answer,...forms]){
  assert.deepEqual(checkNet(answer,raw),{ok:true,hint:''},raw);
  assert(matchesNet(answer,raw));
  assert(!check(answer,raw).ok);
 }
 for(const raw of [answer.split(' → ').reverse().join(' → '),answer+' + e⁻',answer+' + Na⁺',answer.replace('→',''),null,'','  ','x'.repeat(9999)]){
  const result=checkNet(answer,raw);
  assert(!result.ok&&result.hint&&!('code'in result),String(raw).slice(0,80));
 }
}
assert(!checkNet(bank[1][0],bank[1][0]).ok);
assert.match(checkNet(net[0][0],'Zn+Cu2++2e-=Zn2++Cu+2e-').hint,/电子/);
const diagnose=(fn,answer,raw,code)=>{
 const result=fn(answer,raw);
 assert(!result.ok&&result.hint,raw);
 assert.equal(result.code,code,raw);
 if(!code)assert(!('code'in result),raw);
};
for(const [i,raw,code] of [
 [0,'Fe2++e-=Fe3+','direction'],[1,'2Zn+4e-=2Zn2+','direction'],[2,'Cu2+=Cu+2e-','direction'],
 [2,'Cu+2e-=Cu2+','species'],[13,'Cu2+=Cu+2e-','species'],[1,'Zn2+-2e-=Zn','species'],
 [9,'Cl2+e-=2Cl-','atoms'],[6,'2I-=I2+e-','atoms'],[4,'H2O2=O2+2H++e-','atoms'],
 [12,'O2+2H2O+2e-=4OH-','atoms'],[5,'H2O2+2e-=2H2O','hydrogen'],
 [10,'MnO4-+8H++5e-=Mn2+','hydrogen'],[5,'H2O2+2e-=2H2O+2H+','hydrogen'],
 [5,'H2O2+H++2e-=H2O','hydrogen'],
 // No error label on a lone arbitrary number, misspelling, absent electron,
 // whole reverse reaction, wrong sign and magnitude, or mixed discrepancies.
 [0,'Fe2+=Fe3++2e-'],[1,'Zn=Zn2++e-'],[2,'Cu+e-=Cu2+'],[2,'Cu=Cu2++2e-'],
 [0,'Fe3++e-=Fe2+'],[0,'Fe2+=Fe3+'],[0,'Fe2++3e-=Fe3+'],[1,'Zn=Zn++e-'],
 [9,'Cl2+e-=Cl-'],[9,'Cl2=2Cl-+e-'],[5,'H2O2+e-=H2O'],[5,'H2O2+2H++2e-=H2O'],
 [5,'H2O2+2H+=2H2O+e-'],[10,'MnO4-+8H++5e-=Mn2++3H2O'],[10,'MnO4-+8H++4e-=Mn2++4H2O']
])diagnose(check,bank[i][0],raw,code);
for(const [i,raw,code] of [
 [0,'Zn+Cu=Zn2++Cu2+','species'],[3,'2Fe2++H2O2=2Fe3++2H2O','hydrogen'],
 [0,'Zn=Zn2++Cu'],[1,'Cu+Ag+=Cu2++Ag'],[2,'Fe3++2I-=Fe2++I2'],
 [3,'Fe2++H2O2+2H+=Fe3++2H2O'],[3,'2Fe2++H2O2+3H+=2Fe3++2H2O'],
 [5,'MnO4-+8H++Fe2+=Mn2++4H2O+Fe3+']
])diagnose(checkNet,net[i][0],raw,code);
console.log('Net ionic input · 6 reactions, electron cancellation and conservative diagnosis verified.');
