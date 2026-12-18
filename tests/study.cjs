// Run from the repository root. Small DOM substitutes cover state transitions without a browser.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict')
class El{
 constructor(tag='div'){this.tag=tag;this.children=[];this.checked=false;this.textContent='';this.value=''}
 replaceChildren(){this.children=[]}
 append(...nodes){this.children.push(...nodes)}
 querySelectorAll(tag){return this.children.flatMap(c=>(c instanceof El)?[...(c.tag===tag?[c]:[]),...c.querySelectorAll(tag)]:[])}
 add(e){if(!this.value)this.value=e.value;this.append(e)}
 setAttribute(k,v){this[k]=v}
 getAttribute(k){return this[k]}
 focus(){}
}
const data=new Map(),localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}
function load(id){
 const html=fs.readFileSync('./lessons/'+id+'.html','utf8')
 const ids=Object.fromEntries([...html.matchAll(/<([A-Za-z0-9]+)[^>]+\bid="(.+?)"/g)].map(r=>[r[2],new El(r[1])]))
 const document={getElementById:id=>ids[id],createElement:tag=>new El(tag)}
 const js=html.split('<script>')[1].split('</script>')[0]
 vm.runInNewContext(js,{document,localStorage,Option:class {constructor(text,value){this.value=value}},confirm:()=>true})
 return ids
}
let x=load(22)
for(const k of x.kind.children){x.kind.value=k.value;x.kind.onchange();assert(x.steps.querySelectorAll('input').length>=4)}
x.cause.value='B　跳过必要步骤';x.number.value=4;x.area.value='基础概念';x.steps.querySelectorAll('input')[0].checked=true
x.record.onsubmit({preventDefault(){}})
assert(x.log.querySelectorAll('p')[0].textContent.includes('第 2、3、4、5 步'))
x.cause.value='C　计算或配平失误';x.number.value=5
for(const box of x.steps.querySelectorAll('input'))box.checked=true
x.record.onsubmit({preventDefault(){}})
assert(x.log.querySelectorAll('p')[0].textContent.startsWith('P'))
let b=x.log.querySelectorAll('input')[0];b.checked=true;b.onchange()
x=load(22)
assert(x.stats.textContent.includes('已独立重做 1 题'))
x.log.querySelectorAll('button')[0].onclick()
assert(x.stats.textContent.includes('已独立重做 0 题'))
x.clear.onclick()
assert.equal(data.size,0)
console.log('22 checked flow, P flag, retry status, persist, delete, clear OK')
x=load(23)
assert.equal(x.weeks.querySelectorAll('input').length,27)
x.weeks.querySelectorAll('input')[0].checked=true;x.weeks.onchange()
x=load(23);assert.equal(x.bar.value,1)
for(const b of x.weeks.querySelectorAll('input'))b.checked=true
x.weeks.onchange()
assert.equal(x.bar.value,27);assert(x.next.textContent.includes('完成'))
x.reset.onclick();assert.equal(data.size,0);assert.equal(x.bar.value,0)
console.log('23 checked 27 tasks, persist, completion, reset OK')
