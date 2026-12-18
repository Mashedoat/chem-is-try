'use strict';
// Minimal DOM for exercising the same event handlers as the static page.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'daily.html'),'utf8');
const code=Array.from(html.matchAll(/<script src="([^"]+)"/g),m=>fs.readFileSync(path.join(root,m[1]),'utf8'));
const ids=Array.from(html.matchAll(/id="([^"]+)"/g),m=>m[1]);
const tabs=Array.from(html.split('<nav')[1].split('</nav>')[0].matchAll(/href="#(today|topics|challenge|review)"/g),m=>m[1]);
const home=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const t of tabs)assert(home.includes('href="daily.html#'+t+'"'));
assert.equal(tabs.length,4);
class Item{
 constructor(tag){
  this.tag=tag;this.attrs={};this.children=[];this.dataset={};this.textContent='';this.hidden=false;
  this.style={setProperty:(k,v)=>this.attrs[k]=v};
 }
 setAttribute(k,v){this.attrs[k]=v}
 getAttribute(k){return this.attrs[k]}
 removeAttribute(k){delete this.attrs[k]}
 append(...els){this.children.push(...els)}
 replaceChildren(...els){this.children=els}
 get content(){return {cloneNode:()=>new Item('svg')}}
 walk(){return [this,...this.children.flatMap(x=>x.walk())]}
 querySelectorAll(q){return this.walk().filter(x=>q.split(',').some(tag=>tag===x.tag||tag==='.'+x.className))}
 querySelector(q){return this.querySelectorAll(q)[0]}
 focus(){} select(){this.selected=true} scrollIntoView(){}
}
function load(storage={},offline=false,day='2026-12-19'){
 class LocalDate extends Date{
  constructor(...args){super(...(args.length?args:[day+'T12:00:00']))}
 }
 const nodes=Object.fromEntries(ids.map(x=>[x,new Item(x)])),nav=tabs.map(t=>{const a=new Item('a');a.setAttribute('href','#'+t);return a});
 const events={},body=new Item('body');
 if(offline)body.dataset.offline='true';
 const get=id=>nodes[id]||nodes.card.walk().find(x=>x.id===id);
 const location={hash:'#today'};
 const doc={body,getElementById:get,createElement:tag=>new Item(tag),querySelectorAll:()=>nav,addEventListener:(t,f)=>events[t]=f};
 const win={scrollTo(){},confirm:()=>true,addEventListener:(t,f)=>events[t]=f};
 const localStorage=storage?{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v}:null;
 const ctx=vm.createContext({document:doc,window:win,location,localStorage,navigator:{},Date:LocalDate});
 for(const source of code)new vm.Script(source).runInContext(ctx);
 const P=ctx.ChemPractice;
 const read=()=>JSON.parse(storage[P.key]);
 const go=hash=>{location.hash='#'+hash;events.hashchange()};
 const click=(t,id='card')=>{
  const b=nodes[id].walk().find(x=>x.textContent===t&&x.onclick&&!x.disabled);
  assert(b,'Missing '+t);b.onclick();
 };
 const fill=(q,wrong=false)=>{
  const all=nodes.card.querySelectorAll('fieldset');
  q.fields.forEach((f,i)=>{
   if(f.options)all[i].children[1].children.find(b=>wrong&&!i?b.textContent!==f.answer:b.textContent===f.answer).onclick();
   else{const input=all[i].querySelector('input');input.value=wrong&&!i?'99999999':f.answer;input.oninput()}
  });
 };
 const submit=()=>nodes.card.querySelector('form').onsubmit({preventDefault(){}});
 const daily=()=>{const state=read();return state.sets[P.dailyKey(state)]};
 return {get,click,fill,submit,read,go,daily,key:P.key};
}
const storage={};
let ui=load(storage);
assert.equal(ui.daily().questions[2].topic,'bridge');
assert.equal(ui.daily().questions[1].topic,'writing');
ui.get('path').children[1].onclick();
const halves=ui.get('card').querySelectorAll('input');
for(const b of ['Zn','→','Zn²⁺','+','e⁻'])ui.click(b);
halves[1].value='Cu2++2e-=Cu';halves[1].oninput();ui.submit();
assert(ui.get('feedback').textContent.includes('电子数'));
halves[0].value='Zn-2e-=Zn2+';halves[0].oninput();ui.submit();
assert.equal(ui.daily().records[1].status,'assisted');
assert(ui.get('card').querySelector('.flow'));
ui.get('course').children[3].onclick();assert.equal(ui.daily().current,'balance');assert(ui.daily().questions[4].preview);
ui.get('course').children[0].onclick();assert.equal(ui.daily().records[1].values[0],'Zn-2e-=Zn2+');
ui.get('clear').onclick();
ui.get('toggle').onclick();ui.get('now').value='titration';ui.get('now').onchange();
ui.get('upcoming').value='ksp';ui.get('recall').checked=false;
for(const input of ui.get('scope').querySelectorAll('input'))input.checked=input.value==='redox';
ui.get('apply').onclick();
const all=ui.daily().questions;
assert.equal(all[4].topic,'ksp');assert.equal(all[3].topic,'titration');
assert(all.slice(0,2).every(q=>['redox','element','valence'].includes(q.topic)));
ui.submit();assert(!ui.get('feedback').hidden);assert.equal(ui.read().queue.length,0);
ui.fill(all[0],true);ui.submit();assert.equal(ui.read().queue.length,1);
ui=load(storage);assert.equal(ui.daily().records[0].tries,1);assert(!ui.get('feedback').hidden);
ui.fill(all[0]);ui.submit();assert.equal(ui.daily().records[0].status,'assisted');
ui.click('下一题 →');ui.click('给我提示');ui.click('看解答');
assert.equal(ui.read().queue.length,2);assert.equal(ui.daily().records[1].status,'revealed');
for(const i of [2,3]){
 ui.click('下一题 →');ui.fill(all[i]);ui.submit();
 assert.equal(ui.daily().records[i].status,'independent');
}
ui.click('下一题 →');ui.click('复制到豆包陪练');
assert(ui.get('prompt').selected&&ui.get('prompt').value.includes(all[4].stem));ui.get('close').onclick();
ui.click('看解答');assert.equal(ui.read().queue.length,2);
ui.click('查看小结 →');assert.equal(ui.get('card').querySelector('strong').textContent,'2 / 4');
ui=load(storage);assert(ui.daily().summary);assert.equal(ui.read().history[0].count,5);
function retryQueued(status){
 ui.go('review');ui.click('开始重练','hub');
 const {questions}=ui.read().sets.review;
 assert.equal(questions.length,2);
 for(const [i,q] of questions.entries()){
  if(i)ui.click('下一题 →');
  ui.fill(q);ui.submit();
  assert.equal(ui.read().sets.review.records[i].status,status);
 }
}
const queued=ui.read().queue.map(x=>x.q.id);
retryQueued('linked');
assert.deepEqual(ui.read().queue.map(x=>x.q.id),queued);
ui=load(storage,undefined,'2026-12-20');
assert.equal(ui.read().queue.length,2);
retryQueued('independent');
assert.equal(ui.read().queue.length,0);
ui.go('topics');ui.click('练一组 →','hub');assert.equal(ui.read().sets.drill.questions.length,10);
ui.fill(ui.read().sets.drill.questions[0]);ui.go('today');ui.go('topics');ui.click('接着练','hub');
assert(ui.get('card').querySelector('input').value);
ui.go('challenge');ui.click('开始挑战 →','hub');
ui.click('看解答');ui.click('下一题 →');ui.click('看解答');ui.click('查看小结 →');ui.click('重新挑战');
assert(!ui.read().sets['pair-mg'].records[0].status);
ui.go('challenge');
ui.get('hub').querySelectorAll('button')[1].onclick();ui.click('看解答');
const getSlider=()=>ui.get('card').querySelectorAll('input').find(input=>input.type==='range');
const acidText=()=>ui.get('card').querySelector('.acid').walk().map(x=>x.textContent).join(' ');
assert(acidText().includes('75.0%'));getSlider().value='0.20';getSlider().oninput();
assert(acidText().includes('74.5%')&&acidText().includes('1.02'));
getSlider().value='0.05';getSlider().oninput();assert(acidText().includes('74.875%')&&acidText().includes('1.005'));
ui.get('clear').onclick();assert.equal(ui.read().queue.length,0);assert.equal(ui.read().current,'bridge');
// 逐步作答，检验合并时漏乘系数、纠错时照抄原式都能触发针对性反馈。
ui.go('challenge');
const reverseTile=ui.get('hub').querySelectorAll('article').find(x=>x.querySelector('h3').textContent==='半反应四步练习');
assert(reverseTile);
const begin=reverseTile.querySelector('button');
assert.equal(begin.textContent,'开始挑战 →');begin.onclick();
const reverse=()=>ui.read().sets['pair-reverse'];
const round=reverse().questions;
assert.deepEqual(round.map(q=>q.id),['write-cell','roles-sn-iron','join-cu-ag','repair-fe2-fe3']);
assert.equal(ui.get('path').children.length,4);
for(const q of round.slice(0,2)){
 ui.fill(q);ui.submit();assert(ui.get('card').querySelector('.flow'));ui.click('下一题 →');
}
assert.equal(reverse().pos,2);
const [count,net]=ui.get('card').querySelectorAll('input');
assert(ui.get('card').querySelector('.formula-keys'));
count.value='2';count.oninput();
net.value='Cu + Ag⁺ → Cu²⁺ + Ag';net.oninput();ui.submit();
assert.equal(reverse().records[2].miss,1);
assert.match(ui.get('feedback').textContent,/电荷|系数/);
net.value='2Ag⁺ + Cu = 2Ag + Cu²⁺';net.oninput();ui.submit();
assert.equal(reverse().records[2].status,'assisted');
ui.click('下一题 →');
assert.equal(reverse().pos,3);
assert(ui.get('card').querySelector('.stem').textContent.includes('Fe²⁺ + e⁻ → Fe³⁺'));
const checks=ui.get('card').querySelectorAll('fieldset');
assert.equal(checks.length,4);
['是','否','否'].forEach((answer,i)=>checks[i].querySelectorAll('button').find(b=>b.textContent===answer).onclick());
const fix=checks[3].querySelector('input');
fix.value='Fe²⁺ + e⁻ → Fe³⁺';fix.oninput();ui.submit();
assert.equal(reverse().records[3].miss,3);
assert.match(ui.get('feedback').textContent,/电子写在哪一侧/);
fix.value='Fe2+-e-=Fe3+';fix.oninput();ui.submit();
assert.equal(reverse().records[3].status,'assisted');
ui.click('查看小结 →');assert(reverse().summary);

// 有跨日独立作答记录后，陌生情境应保留题干但先收起章节和方法提示。
const readyStorage={[ui.key]:JSON.stringify({current:'redox',recall:true,proof:[
 {day:'2026-12-16',kind:'write',id:'zn-cu'},
 {day:'2026-12-17',kind:'write',id:'fe-iodide'},
 {day:'2026-12-18',kind:'net',id:'cu-ag'}
]})};
const fresh=load(readyStorage);
const today=fresh.daily(),story=today.questions[today.pos];
assert.equal(story.kind,'unseen');
const card=fresh.get('card'),step=fresh.get('path').children[today.pos];
assert(fresh.get('plan').hidden&&fresh.get('more').hidden);
assert.equal(card.querySelector('.stem').textContent,story.stem);
assert(card.querySelector('.tip').hidden);
assert(!card.querySelector('a'));
const visible=node=>node.hidden?'':[node.textContent,node.getAttribute('aria-label'),...node.children.map(visible)].join(' ');
assert.doesNotMatch(visible(card)+visible(step),/迁移|氧化还原|半反应|电子守恒|电子转移|关联讲解/);
fresh.click('给我提示');
assert(!card.querySelector('.tip').hidden);assert.equal(card.querySelector('.tip').textContent,story.hint);
fresh.fill(story);fresh.submit();
assert.equal(fresh.daily().records[today.pos].status,'assisted');
fresh.click('下一题 →');assert(!fresh.get('plan').hidden&&!fresh.get('more').hidden);
const restricted=load(null,true);
assert(!restricted.get('warning').hidden);
restricted.click('看解答');restricted.click('下一题 →');
assert(!restricted.get('card').querySelector('a'));
console.log('Daily UI · progress, draft, retry, copy, summary, delayed review, drill, challenge, reverse practice, unprompted story, unavailable storage passed.');
