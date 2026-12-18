// Run from the repository root. Small DOM substitutes cover state transitions without a browser.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
class E {
 constructor(k=''){this.id=k;this.children=[];this.value='';this.dataset={};this.style={};this.outerHTML='<svg></svg>';this.classList={toggle:(cls,b)=>{this[cls]=b}};this.textContent='';this.disabled=false;this.parentElement={scrollIntoView(){}}}
 click(){if(!this.disabled)this.onclick()}
 append(...n){this.children.push(...n)}
 replaceChildren(){this.children=[]}
 setAttribute(k,v){this[k]=v}
 focus(){}
 querySelector(k){return this[k]??=new E(k)}
}
function scenario(name,deny=false){
 let doc=fs.readFileSync('./'+name+'.html','utf8')
 const id={}, all={},store=new Map();
 for(const [_,k] of doc.matchAll(/\bid="(.*?)"/g))id[k]=new E(k)
 const one=s=>s.startsWith('#')&&!s.includes(' ')?id[s.substr(1)]:(id[s]??=new E(s));
 const many=s=>all[s]??=Array.from({length:3},()=>new E())
 const context={document:{querySelector:one,getElementById:k=>id[k],querySelectorAll:many,createElement:()=>new E()},localStorage:{getItem:k=>{if(deny)throw Error();return store.get(k)},setItem:(k,v)=>{if(deny)throw Error();store.set(k,v)}}}
 if(name==='lab'){id.vol.value='2';id.first.append(new E(),new E());id.second.append(new E(),new E());many('details').forEach((_,i)=>all.details[i]=[id.hint,id.solve,id.walk][i])}
 vm.runInNewContext(doc.match(/<script>([\s\S]*?)<\/script>/)[1],context)
 return {id,all,context}
}
for(const deny of [false,true]){
 let {id}=scenario('index',deny)
 assert.equal(id.cards.children.length,16)
 const urls=[...id.cards.children.flatMap(el=>Array.from(el.innerHTML.matchAll(/href="(lessons\/\d+\.html)"/g),m=>m[1]))]
 assert.equal(urls.length,24);assert.equal(new Set(urls).size,24)
 for(const url of urls)assert(fs.existsSync('./'+url))
 id.cards.children[0].button.click();id.stars.click();assert.equal(id.cards.children.length,1)
 id.cards.children[0].button.click();assert.equal(id.cards.children.length,0);id.all.click();
 id.query.value='Ksp';id.query.oninput();assert.equal(id.cards.children.length,1);
 id.query.value='不存在';id.query.oninput();assert(!id.empty.hidden)
 id.reset.click();assert.equal(id.cards.children.length,16)
 id['.categories'].children[5].click();assert.equal(id.cards.children.length,2)
}
const {id,all,context}=scenario('lab')
all['.options button'][1].click();assert(!id.toCheck.hidden);id.toCheck.click()
assert.equal(id.baseMass.textContent,'0.194 g NaF');assert.equal(id.newMass.textContent,'0.305 g NaF')
assert.equal(id.ratio.textContent,'1.57')
for(let v=.5;v<=3;v+=.25){
 id.vol.value=v;id.vol.oninput()
 const n=2*(.001-v*.00001)+v*Math.sqrt(7e-11/1e-5)
 assert.equal(id.newMass.textContent,(n*42).toFixed(3)+' g NaF')
 const R=Number(id.ratio.textContent)
 assert(v===1?R===1:v<1?R<1:R>1)
}
id.toQuiz.click()
for(const [value,expect] of [['.333',true],['0.333 g',true],['0.33342',true],['０.３３３',true],['0.167',false],['0.334',false],['333',false],['-1',false],['NaN',false]]){
 id.mass.value=value;id.quiz.onsubmit({preventDefault(){}});assert.equal(id.result.good,expect)
}
id.reset.click();assert(id.toCheck.hidden);assert.equal(id.vol.value,'2')
console.log('PASS • all catalogue entries, search, filters, bookmark controls and disabled storage • lab workflow, 11 volumes, 9 input formats, reset')
