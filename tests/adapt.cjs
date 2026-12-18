'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..');
for(const [,file] of fs.readFileSync(path.join(root,'daily.html'),'utf8').matchAll(/<script src="(practice\/\w+\.js)"/g))
 if(file!=='practice/app.js')require(path.join(root,file));
const P=ChemPractice, W=ChemRecall, V=ChemReverse, R=ChemReactions;
const day=i=>P.addDays('2026-12-19',i), fresh=()=>P.restore(null), reload=st=>P.restore(JSON.stringify(st));
const solution=q=>q.fields.map(f=>f.answer);
function submit(st,s,values,when=s.day,review=false){
 const r=s.records[s.pos],q=s.questions[s.pos];
 r.values=values||solution(q);
 const result=P.grade(st,s,review,when);
 P.advance(st,q,r.status||'assisted',when);
 return result.type;
}
const original=JSON.stringify(ChemBridge.samples);
for(const current of ['bridge','strength']){
 let choices=0,first=0;
 const variants=new Set();
 for(let i=0;i<30;i++){
  const st=fresh();st.current=current;
  const set=P.plan(st,day(i));
  const questions=set.questions.slice(2,4);
  const fields=questions.flatMap(q=>q.fields).filter(f=>f.options);
  const positions=fields.map(f=>f.options.indexOf(f.answer));
  variants.add(positions.join(','));
  assert.equal(fields.length,4);
  assert(positions.every(p=>p>=0));
  assert(new Set(positions).size>=2,'No one column should answer both starters');
  assert(!P.collision(...questions));
  choices+=fields.length;first+=positions.filter(n=>n===0).length;
  assert.deepEqual(P.plan(reload(st),day(i)),set);
 }
 assert.equal(choices,120);
 assert(first>=20&&first<=50);
 assert(variants.size>10);
 console.log(current+' · first choice '+first+'/'+choices+' over 30 dates, no full sweep.');
}
assert.equal(JSON.stringify(ChemBridge.samples),original);
const old=fresh(),legacy=P.plan(old,day(0));
delete legacy.layout;
legacy.records[2].values[0]='尚未写完';
const restored=P.plan(reload(old),day(0));
assert.equal(restored.layout,3);
assert.deepEqual(restored.questions[2],legacy.questions[2]);
assert.equal(restored.records[2].values[0],'尚未写完');

// A prior error without a known reason brings back the source. It must not prime the next exercise.
const st=fresh(),intro=P.plan(st,day(0)),source=intro.questions[2];
intro.pos=1;submit(st,intro);
P.add(st,source,'看过解答',day(0));
st.current='redox';
const next=P.plan(st,day(1));
assert(next.questions.slice(0,2).some(q=>q.id===source.id));
assert(!next.questions.slice(2,4).some(q=>P.collision(source,q)));
assert.equal(next.questions.filter(q=>R.id(q)==='fe-peroxide').length,1);

// Even if two different menus reveal the same reaction, no extra evidence, advancement or removal.
const linked=fresh();
P.add(linked,W.byId('iron'),'想再练',day(0));
P.reveal(linked,P.session('单线桥',[source],day(1)));
const again=reload(linked),different=P.session('另一题',[W.byId('iron')],day(1));
assert.equal(submit(again,different,null,day(1),true),'correct');
assert.equal(different.records[0].status,'linked');
assert.equal(again.proof.length,0);assert(!again.memory.writing);
assert(again.queue.some(x=>x.q.id==='write-iron'));
const after=P.session('隔日',[W.byId('iron')],day(2));
submit(again,after,null,day(2),true);
assert.equal(after.records[0].status,'independent');
assert.equal(again.proof.length,1);
assert(!again.queue.some(x=>x.q.id==='write-iron'));
P.visit(again,after,day(3));
assert(P.exposed(again,V.byId('repair-fe2-fe3'),day(3)));
assert(!P.exposed(again,W.byId('chlorate'),day(3)));

const glance=fresh(),given=P.session('合并',[V.byId('join-cu-ag')],day(0));
P.visit(glance,given,day(0));
assert(P.exposed(reload(glance),W.byId('silver'),day(0)));
assert(!P.exposed(glance,V.byId('join-cu-ag'),day(0)));
submit(glance,given);
assert.equal(given.records[0].status,'independent');

// First observable error only. An unrelated typo must never trigger a skill label.
for(const [skill,q,i,value] of [
 ['direction',source,0,'H2O2+2H+=2H2O+2e-'],
 ['direction',source,2,'O → Fe'],
 ['atoms',W.byId('iodide'),1,'2I-=I2+e-'],
 ['species',W.byId('cell'),1,'Cu+2e-=Cu2+'],
 ['hydrogen',W.byId('iron'),1,'H2O2+2e-=2H2O'],
 ['lcm',P.combined(),2,'Ag+ + Cu = Ag + Cu2+'],
 ['unknown',V.byId('join-cu-ag'),1,'Cu + Ag+ = Cu2+ + Ag'],
 ['unknown',W.byId('iron'),0,'Fe2+=Fe3++18e-'],
 ['unknown',P.combined(),2,'Cu+Ag+=Cu2++5Ag']
]){
 const s=fresh(),a=P.session('初次',[q],day(0)),values=solution(q);
 values[i]=value;
 assert.equal(submit(s,a,values),'wrong',skill);
 assert.equal(s.queue[0].error,skill,value);
 assert.equal(submit(s,a),'correct');
 assert.equal(a.records[0].status,'assisted');
 assert.equal(s.proof.length,0);
 assert(!P.target(s,day(0),[q.topic]));
 if(skill==='unknown'){assert.deepEqual(s.needs,{});continue}
 const learner=reload(s);learner.current='redox';
 const tomorrow=P.plan(learner,day(1)),micro=tomorrow.questions[0];
 assert.equal(tomorrow.questions.length,5);
 assert.equal(micro.kind,'micro');assert.equal(micro.skill,skill);
 assert.notEqual(R.id(micro),R.id(q));
 assert(!tomorrow.questions.slice(1,4).some(x=>x.id===q.id||R.id(x)===R.id(q)));
 assert.equal(submit(learner,tomorrow),'correct');
 assert.equal(learner.proof.length,0);
 assert(!learner.needs[skill]);
 assert(learner.queue.some(x=>x.q.id===q.id));
}
const round=P.session('四步练习',P.reverseRound(),day(0)),ind=fresh();
for(const f of round.questions[3].fields.slice(0,3))assert.deepEqual(f.options,['是','否']);
for(let i=0;i<4;i++){
 round.pos=i;
 assert.equal(submit(ind,round),'correct');
 assert.equal(round.records[i].status,'independent');
}
assert.deepEqual(ind.proof.map(x=>x.kind),['write','net','repair']);
assert(!P.hiddenTask(ind,day(1)));
submit(ind,P.session('再写',[W.byId('iodide')],day(1)));
assert(!P.hiddenTask(ind,day(1)));
assert(!P.hiddenTask({...ind,allowNew:false},day(2)));
assert(!P.hiddenTask({...ind,queue:[{}]},day(2)));
const ready=reload(ind);
for(const [i,difficulty] of [[2,1],[9,1],[16,2]]){
 const set=P.plan(ready,day(i)),story=set.questions[0];
 assert.equal(set.questions.length,5);
 assert.equal(story.kind,'unseen');
 assert.equal(story.difficulty,difficulty);
 assert.doesNotMatch(P.prompt(story),/电子|半反应|守恒|氧化|还原|配平/);
 P.visit(ready,set,day(i));
 assert(!P.hiddenTask(ready,day(i)));
 if(i===16){
  assert.equal(story.id,'unseen-m-cu');assert.equal(story.fields[0].answer,'2');
  P.reveal(ready,set);
 }else submit(ready,set);
 assert(!P.hiddenTask(reload(ready),day(i+6)));
}
const redo=P.session('错题',[ready.queue[0].q],day(17));
submit(ready,redo,null,day(17),true);
assert.equal(ready.encounters.length,3);
assert.equal(P.hiddenTask(ready,day(23)).difficulty,1);
console.log('Follow-up · answer exposure, focused review, four stages and weekly transfer verified.');
