/* The first 40 elements. Accept common British and American spellings. */
(() => {
'use strict';
const elements = [
 ['H','氢','hydrogen'],['He','氦','helium'],['Li','锂','lithium'],['Be','铍','beryllium'],['B','硼','boron'],
 ['C','碳','carbon'],['N','氮','nitrogen'],['O','氧','oxygen'],['F','氟','fluorine'],['Ne','氖','neon'],
 ['Na','钠','sodium'],['Mg','镁','magnesium'],['Al','铝','aluminium','aluminum'],['Si','硅','silicon'],['P','磷','phosphorus'],
 ['S','硫','sulfur','sulphur'],['Cl','氯','chlorine'],['Ar','氩','argon'],['K','钾','potassium'],['Ca','钙','calcium'],
 ['Sc','钪','scandium'],['Ti','钛','titanium'],['V','钒','vanadium'],['Cr','铬','chromium'],['Mn','锰','manganese'],
 ['Fe','铁','iron'],['Co','钴','cobalt'],['Ni','镍','nickel'],['Cu','铜','copper'],['Zn','锌','zinc'],
 ['Ga','镓','gallium'],['Ge','锗','germanium'],['As','砷','arsenic'],['Se','硒','selenium'],['Br','溴','bromine'],
 ['Kr','氪','krypton'],['Rb','铷','rubidium'],['Sr','锶','strontium'],['Y','钇','yttrium'],['Zr','锆','zirconium']
];
function element(i,toEnglish){
 const [symbol,zh,en,...other]=elements[i];
 const title=toEnglish?'中文写英文':'英文写中文';
 return {id:'element-'+i+(toEnglish?'-en':'-zh'),topic:'element',title,
  stem:toEnglish?'写出“'+zh+'”的英文全名。':'写出 '+en+' 的中文元素名。',
  hint:'原子序数为 '+(i+1)+'，元素符号为 '+symbol+'。',
  badge:{number:i+1,word:toEnglish?zh:en},
  fields:[{label:toEnglish?'英文全名':'中文名称',answer:toEnglish?en:zh,aliases:toEnglish?other:[],
   hint:toEnglish?'全名以 '+en[0].toUpperCase()+' 开头。不要只填元素符号。':'试着由符号 '+symbol+' 回想元素周期表中的汉字。'}],
  steps:['第 '+(i+1)+' 号元素是'+zh+'，元素符号为 '+symbol+'。','英文名为 '+en+'。'+(other.length?'也接受 '+other[0]+'。':'')]};
}
// Formula, element, number of target atoms, charge of all other atoms, net charge, rationale.
const valences=[
 ['H₂O₂','O',2,2,0,'氢为 +1 价。这里的氧处在过氧化物中。'],
 ['Na₂O₂','O',2,2,0,'钠为 +1 价。注意这是过氧化钠。'],
 ['CaH₂','H',2,2,0,'钙为 +2 价。这是金属氢化物。'],
 ['NH₄⁺','N',1,4,1,'四个氢各为 +1 价，铵根整体带一个单位正电荷。'],
 ['NO₃⁻','N',1,-6,-1,'三个氧各为 −2 价，硝酸根整体带一个单位负电荷。'],
 ['NO₂⁻','N',1,-4,-1,'两个氧各为 −2 价。别把亚硝酸根看成硝酸根。'],
 ['KMnO₄','Mn',1,-7,0,'钾为 +1 价，四个氧共为 −8。'],
 ['MnO₂','Mn',1,-4,0,'两个氧各为 −2 价。'],
 ['MnO₄²⁻','Mn',1,-8,-2,'四个氧各为 −2 价，锰酸根整体带两个单位负电荷。'],
 ['Cr₂O₇²⁻','Cr',2,-14,-2,'七个氧共为 −14，两个铬原子各分担一半的铬总价。'],
 ['SO₃²⁻','S',1,-6,-2,'三个氧各为 −2 价，亚硫酸根的电荷数是 −2。'],
 ['HSO₄⁻','S',1,-7,-1,'一个氢为 +1 价，四个氧共为 −8。'],
 ['Fe₂O₃','Fe',2,-6,0,'三个氧共为 −6，铁原子有两个。'],
 ['FeCl₂','Fe',1,-2,0,'两个氯各为 −1 价。'],
 ['HClO','Cl',1,-1,0,'氢为 +1 价，氧为 −2 价。'],
 ['KClO₃','Cl',1,-5,0,'钾为 +1 价，三个氧共为 −6。'],
 ['NaCl','Cl',1,1,0,'钠为 +1 价，化合物整体电中性。'],
 ['Cl₂','Cl',2,0,0,'Cl₂ 是氯元素形成的单质。'],
 ['H₂PO₄⁻','P',1,-6,-1,'两个氢共为 +2，四个氧共为 −8。'],
 ['Cu₂O','Cu',2,-2,0,'氧为 −2 价。式中有两个铜原子。'],
 ['Al₂O₃','Al',2,-6,0,'三个氧共为 −6，式中有两个铝原子。'],
 ['C₂O₄²⁻','C',2,-8,-2,'四个氧共为 −8。两个等价碳原子分担碳的总价。'],
 ['SiO₂','Si',1,-4,0,'两个氧共为 −4，化合物整体电中性。'],
 ['S²⁻','S',1,0,-2,'单原子离子的化合价等于它所带的电荷数。']
];
const sign=n=>n>0?'+'+n:n<0?'−'+(-n):'0';
function valence(i){
 const [formula,symbol,count,rest,total,why]=valences[i],v=(total-rest)/count;
 const options=[v];
 for(const n of [-v,v+2,v-2,0,1,-1,2,3,4]){
  if(options.length===4)break;
  if(!options.includes(n)&&n>=-4&&n<=7) options.push(n);
 }
 return {id:'valence-'+i,topic:'valence',title:'读出化合价',stem:formula+' 中，'+symbol+' 的化合价是多少？',
  fields:[{label:symbol+' 的化合价',options:options.sort((a,b)=>a-b).map(sign),answer:sign(v),hint:'先看整体电荷，再数一数 '+symbol+' 的原子个数。'}],
  hint:'把待求化合价设为 x。所有原子的化合价代数和等于整体电荷数。',lesson:'00',
  steps:[why,'设 '+symbol+' 的化合价为 x，'+(count===1?'':count)+'x'+(rest?' '+(rest>0?'+ ':'− ')+Math.abs(rest):'')+' = '+sign(total)+'，因此 x = '+sign(v)+'。']};
}
globalThis.ChemBasics={element,valence,elements:elements.length,valences:valences.length};
})();
