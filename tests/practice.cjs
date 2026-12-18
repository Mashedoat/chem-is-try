'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

// Exercise the same scripts and load order as an offline visit, leaving the DOM to app.js.
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'daily.html'), 'utf8');
const scripts = [...html.matchAll(/<script\b[^>]*\bsrc=["']practice\/([\w.-]+\.js)["']/gi)].map(m=>m[1]);
assert.equal(scripts.pop(), 'app.js');
const files = fs.readdirSync(path.join(root, 'practice')).filter(f=>f.endsWith('.js') && f!=='app.js');
assert.deepEqual([...scripts].sort(), files.sort());
for (const file of scripts) require('../practice/'+file);
const { ChemPractice:P, ChemBasics:B, ChemPairs:pairs } = globalThis;
const topics = ['rate','ion','conservation','titration','ksp','application','bridge','redox','strength','balance','electrode'];
assert.deepEqual(P.sequence, topics);
const day = '2028-02-28';
const fresh = (current='application',next='auto')=>({...P.restore(null),current,next,recall:false});
const roundTrip = state=>P.restore(JSON.stringify(state));
const answers = q=>q.fields.map(f=>f.answer);
assert.equal(P.dateKey(new Date(2028,1,28,23,59)),day);
assert.equal(P.addDays(day,1),'2028-02-29');
assert.equal(P.addDays('2027-12-31',1),'2028-01-01');

const seen = new Map();
const lessons = new Set(fs.readdirSync(path.join(root,'lessons')));
function check(q,topic) {
  assert.equal(q.topic,topic);
  assert(P.labels[topic] && q.id && q.title && q.stem && q.hint);
  assert(q.steps.length && q.steps.every(s=>typeof s==='string' && s.trim()));
  if (q.lesson || topic!=='element') {
    assert.match(q.lesson,/^\d{2}$/);
    assert(lessons.has(q.lesson+'.html'),q.id);
  }
  assert(q.fields.length>=1 && q.fields.length<=(q.kind==='repair'?4:3));
  const prompt = P.prompt(q);
  assert(prompt.includes(q.title) && prompt.includes(q.stem));
  if(q.example) assert(prompt.includes(q.example));
  for(const f of q.fields) {
    assert(f.label && f.hint && prompt.includes(f.label));
    assert(typeof f.answer==='string' && f.answer.trim());
    assert(P.matches(f,f.answer),q.id);
    assert(!P.matches(f,'  ') && !P.matches(f,'?'));
    if(f.unit) assert(prompt.includes(f.unit));
    if(f.options) {
      assert(f.options.length>=2 && f.options.length<=4);
      assert.equal(new Set(f.options).size,f.options.length);
      assert(f.options.includes(f.answer));
      for(const option of f.options) {
        assert(prompt.includes(option));
        assert.equal(P.matches(f,option),option===f.answer);
      }
    } else if (f.mode==='number') {
      assert(Number.isFinite(Number(f.answer)));
      if (f.tolerance!=null) assert(Number.isFinite(f.tolerance) && f.tolerance>=0);
      if (f.unit) assert(P.matches(f,f.answer+' '+f.unit),q.id);
    } else if(f.mode==='net'){
      assert(P.matches(f,f.answer.replace('→','=')));
    } else if(f.mode==='equation'){
      assert(P.matches(f,f.answer.normalize('NFKC').replaceAll('−','-').replaceAll(' ','').replace('→','=')));
      assert(!P.matches(f,f.answer.replace('e⁻','e⁺')));
    } else {
      assert.equal(topic,'element');
      for(const alias of f.aliases||[]) assert(P.matches(f,alias.toUpperCase()));
    }
  }
  const signature = [topic,q.stem,...answers(q)];
  if(seen.has(q.id)) assert.deepEqual(signature,seen.get(q.id),q.id);
  seen.set(q.id,signature);
  const state=fresh(), s=P.session('练习',[q],day);
  s.records[0].values=answers(q);
  assert.equal(P.grade(state,s).type,'correct',q.id);
  assert.equal(s.records[0].status,'independent');
  assert.equal(P.grade(state,s).type,'finished');
  assert.equal(s.records[0].tries,1);
  assert.deepEqual(state.queue,[]);
}

for(const topic of ['element','valence','writing',...topics,'transfer']) {
  const ids = new Set();
  for(let i=0;i<48;i++) {
    const seed='exercise-'+i;
    const qs=P.draw(topic,5,seed);
    assert.deepEqual(qs,P.draw(topic,5,seed));
    assert.equal(qs.length,5);
    assert.equal(new Set(qs.map(q=>q.id)).size,5);
    for(const q of qs) { ids.add(q.id); check(q,topic) }
  }
  assert(ids.size>5,topic);
}
for(let i=0;i<B.elements;i++) {
  check(B.element(i,true),'element');
  check(B.element(i,false),'element');
}
for(let i=0;i<B.valences;i++) check(B.valence(i),'valence');
for(const pair of pairs) for(const q of pair.questions) check(q,'challenge');

// Numeric input is a single finite quantity. Never evaluate an expression or accept a wrong unit.
const f={mode:'number',unit:'mmol',answer:'0.50'};
for(const value of ['.5','５ｅ－１',' ０．５０ mmol ','+0.5000','5E−1mmol']) assert(P.matches(f,value),value);
for(const value of ['0.5 mol','0.5%','0x1','5/10','0.5x','1e999','Infinity','NaN',null]) assert(!P.matches(f,value),value);
assert(P.matches({...f,answer:'-0.50'},'−.5'));
assert(P.matches({...f,tolerance:0.005},'0.505'));
assert(!P.matches({...f,tolerance:0.005},'0.506'));
assert(!P.matches({...f,answer:'1e-12'},'0'));
assert(P.matches({...f,unit:'%',answer:'80'},'８０％'));

// A coach receives the visible exercise alone, including choices but excluding answers and history.
const sentinel='不得复制的内部值';
const publicQ={title:'例题',stem:'问题',example:'示例',fields:[{label:'问法',unit:'g',options:['甲','乙']}]};
const privateQ={...publicQ,reason:sentinel,steps:[sentinel],hint:sentinel,values:[sentinel],
  fields:[{...publicQ.fields[0],answer:sentinel,aliases:[sentinel],hint:sentinel}]};
assert(!P.prompt(privateQ).includes(sentinel));
assert(P.prompt(privateQ).includes('示例') && P.prompt(privateQ).includes('乙'));

// A wrong answer remains in review until the learner answers independently on a fresh attempt.
const q=pairs[0].questions[0], state=fresh();
const drill=P.session('专项',[q],day);
state.sets.drill=drill;
const r=drill.records[0];
assert.deepEqual(P.grade(state,drill),{type:'empty',at:0});
assert.equal(r.tries,0);
r.values=answers(q);
r.values[1]=r.values[2]='?';
assert.deepEqual(P.grade(state,drill),{type:'wrong',at:1});
assert.equal(r.miss,1);
assert(r.help);
r.values[1]=q.fields[1].answer;
assert.deepEqual(P.grade(state,drill),{type:'wrong',at:2});
assert.equal(state.queue.length,1);
const resumed=roundTrip(state);
assert.deepEqual(resumed.sets.drill,drill);
assert.deepEqual(resumed.queue,state.queue);
r.values=answers(q);
assert.equal(P.grade(state,drill).type,'correct');
assert.equal(r.status,'assisted');
const review=P.session('复习',[q],day);
P.reveal(state,review);
assert.equal(review.records[0].status,'revealed');
assert.equal(P.grade(state,review,true).type,'finished');
assert.equal(state.queue.length,1);
const again=P.session('复习',[q],day);
again.records[0].values=answers(q);
P.grade(state,again,true);
assert.equal(again.records[0].status,'linked');
assert.equal(state.queue.length,1);
const afterSleep=P.session('复习',[q],P.addDays(day,1));
afterSleep.records[0].values=answers(q);
P.grade(state,afterSleep,true);
assert.equal(afterSleep.records[0].status,'independent');
assert.deepEqual(state.queue,[]);

assert.deepEqual(P.restore('broken'),P.restore(null));
const damaged=roundTrip({sets:{drill:{...drill,pos:99},review:{},other:drill},current:'?',next:'?',
  queue:[null,{q:null,date:day}],memory:{ion:{day,due:day,level:'?'}},history:[null],round:'x'});
assert.deepEqual(damaged,P.restore(null));

// Spacing is per topic. A second success on the same date must never double the interval.
const memory=fresh(), learned=P.draw('rate',1,day)[0];
let date=day;
for(const interval of [1,3,7,14,14]) {
  P.advance(memory,learned,'independent',date);
  P.advance(memory,learned,'independent',date);
  assert.equal(memory.memory.rate.due,P.addDays(date,interval));
  date=memory.memory.rate.due;
}
for(const outcome of ['assisted','revealed']) {
  P.advance(memory,learned,'independent',date);
  P.advance(memory,learned,outcome,date);
  P.advance(memory,learned,'independent',date);
  assert.equal(memory.memory.rate.due,P.addDays(date,1));
  date=memory.memory.rate.due;
  P.advance(memory,learned,'independent',date);
  assert.equal(memory.memory.rate.due,P.addDays(date,1));
  date=memory.memory.rate.due;
}
const ignored=fresh();
for(const item of [q,P.draw('transfer',1,day)[0],{...learned,preview:true}]) P.advance(ignored,item,'independent',day);
assert.deepEqual(ignored.memory,{});

// Save a partially completed daily set, switch lessons, then restore it across a simulated reload.
const switching=fresh('ksp','electrode');
const first=P.plan(switching,day);
first.pos=1;
first.records[1].values[0]='未完成';
switching.current='titration';
P.plan(switching,day);
switching.current='ksp';
assert.deepEqual(P.plan(roundTrip(switching),day),first);
assert.equal(P.plan(switching,P.addDays(day,1)).day,P.addDays(day,1));
assert(!Object.values(switching.sets).some(s=>s.day===day));

const priority=fresh('application');
const old=P.draw('rate',1,'old')[0];
P.add(priority,old,'答错过','2028-02-24');
P.add(priority,P.draw('redox',1,'new')[0],'答错过',day);
P.advance(priority,P.draw('ion',1,'due')[0],'independent','2028-02-27');
const prioritySet=P.plan(roundTrip(priority),day);
assert.deepEqual(prioritySet.questions.slice(0,2).map(item=>item.topic),['rate','ion']);
assert.equal(prioritySet.questions[0].id,old.id);
prioritySet.records[0].values=answers(old);
const retryState=roundTrip(priority);
P.grade(retryState,prioritySet);
assert(!retryState.queue.some(x=>x.q.id===old.id));

// Change the class order. Only selected topics and basics may appear as review.
const custom=fresh('redox','none');
custom.scopes.redox=['electrode','rate','ion','ion','redox','?'];
const selected=roundTrip(custom);
assert.deepEqual(P.previous(selected),['rate','ion','electrode']);
for(const t of ['rate','ion','electrode']) P.add(selected,P.draw(t,1,t)[0],'答错过','2028-02-19');
selected.next='rate';
const revised=P.plan(selected,day);
assert.deepEqual(selected.scopes,roundTrip(selected).scopes);
assert.deepEqual(P.plan(roundTrip(selected),day),revised);
assert.deepEqual(revised.questions.slice(0,2).map(x=>x.topic).sort(),['electrode','ion']);
selected.scopes.redox=[];
const emptyScope=P.plan(selected,day);
assert.deepEqual(emptyScope.questions.slice(0,2).map(x=>x.topic).sort(),['element','valence']);
assert.deepEqual(P.plan(roundTrip(selected),day),emptyScope);

const unseen=fresh();
for(const t of ['ksp','conservation']) P.advance(unseen,{topic:t},'independent',day);
assert(P.plan(unseen,day).questions.slice(0,2).every(x=>!unseen.memory[x.topic]));
const sameLesson=fresh('rate','none');
P.add(sameLesson,old,'看过解答','2028-02-22');
const sameSet=P.plan(sameLesson,day);
assert.equal(sameSet.questions[2].id,old.id);
assert.equal(new Set(sameSet.questions.slice(2).map(x=>x.title)).size,3);
sameSet.pos=2;
sameSet.records[2].values=answers(old);
P.grade(sameLesson,sameSet);
assert.deepEqual(sameLesson.queue,[]);

const previewTitles=new Map(topics.map(t=>[t,new Set()]));
for(const [i,current] of topics.entries()) {
  for(const next of ['none','auto',...topics.filter(t=>t!==current)]) {
    const target=next==='auto'?(current==='balance'?'none':topics[i+1]||'none'):next;
    assert.equal(P.nextTopic(current,next),target);
    for(let offset=0;offset<4;offset++) {
      const when=P.addDays(day,offset), st=fresh(current,next);
      const s=P.plan(st,when), qs=s.questions, end=qs[4];
      assert.deepEqual(qs,P.plan(fresh(current,next),when).questions);
      assert.deepEqual(qs.map(item=>item.slot),['复习','复习','巩固','巩固',target==='none'?'拓展':'预习']);
      assert.equal(new Set(qs.map(item=>item.id)).size,5);
      assert.notEqual(qs[0].topic,qs[1].topic);
      assert(qs.slice(0,2).every(item=>['element','valence',...topics.slice(0,i)].includes(item.topic)));
      assert(qs.slice(2,4).every(item=>item.topic===current));
      assert.notEqual(qs[2].title,qs[3].title);
      assert(!qs.slice(0,2).some(item=>item.topic===target));
      assert(qs.slice(0,4).every(item=>!item.preview));
      assert(end.preview);
      assert.equal(end.topic,target==='none'?current:target);
      if(target!=='none') {
        assert(end.example);
        previewTitles.get(target).add(end.title);
      }
      for(const item of qs) check(item,item.topic);
      s.pos=4;
      s.records[4].values=end.fields.map(()=>'?');
      assert.equal(P.grade(st,s).type,'wrong');
      P.reveal(st,s);
      P.advance(st,end,s.records[4].status,when);
      assert.deepEqual(st.queue,[]);
      assert.deepEqual(st.memory,{});
    }
  }
}
for(const [topic,titles] of previewTitles) assert(titles.size>=3,'需要轮换预习题 '+topic);
console.log('Daily practice · 11 topics, '+seen.size+' question IDs, grading, prompts, scheduling and reload verified.');
// The school lesson and an earlier, pre-taught skill are independent.
const start='2026-12-19', firstVisit=P.restore(null), introduction=P.plan(firstVisit,start);
assert.deepEqual(introduction.questions.map(q=>q.id).slice(0,4),['valence-0','write-cell','bridge-peroxide-iron-write','bridge-peroxide-chlorate-write']);
for (const item of introduction.questions)check(item,item.topic);
assert.deepEqual(introduction.questions.slice(2,4).map(q=>q.fields[1].answer),['氧化剂','还原剂']);
const reaction=ChemRecall.byId('cell');
for(const q of ChemRecall.samples)check(q,'writing');
P.advance(firstVisit,reaction,'independent',start);
const transferred=roundTrip(firstVisit);
transferred.current='balance';
const tomorrow=P.plan(transferred,P.addDays(start,1));
assert.equal(tomorrow.questions[0].id,'write-silver');
assert.equal(tomorrow.questions[2].id,'balance-carbon');
assert.equal(tomorrow.questions[3].id,'balance-copper-conc');
assert.equal(tomorrow.questions[4].slot,'拓展');
P.advance(transferred,tomorrow.questions[0],'independent',tomorrow.day);
assert(!P.plan(transferred,P.addDays(start,2)).questions.some(q=>q.topic==='writing'));
assert.equal(P.plan(transferred,P.addDays(start,4)).questions[0].id,'write-iodide');
const assisted=P.restore(null);
P.add(assisted,reaction,'用过提示',start);
P.advance(assisted,reaction,'assisted',start);
assert.equal(P.plan(assisted,P.addDays(start,1)).questions[0].id,reaction.id);
const legacy=roundTrip({current:'application',next:'auto',sets:{drill},memory:firstVisit.memory});
assert.equal(legacy.current,'application');assert.equal(legacy.recall,false);assert.deepEqual(legacy.sets.drill,drill);
assert.equal(P.plan(legacy,start).next,'bridge');
for(const t of topics){
 const timeline=P.restore(null);
 timeline.current=t;
 for(let i=0;i<35;i++){
  const d=P.addDays(start,i);
  const set=P.plan(timeline,d);
  assert.equal(set.questions.length,5);assert.equal(set.questions[4].preview,true);
  for(const item of set.questions.slice(0,4)){
   assert(!item.preview);
   P.advance(timeline,item,'independent',d);
  }
  assert.deepEqual(P.plan(roundTrip(timeline),d),set);
 }
}
console.log('Lesson and recall settings · 35-day progress simulations, staged transfer and opt-out verified.');
