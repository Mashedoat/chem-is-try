// Only use observed responses. A day is an opportunity to practise, not a streak.
(() => {
'use strict';
const P=globalThis.ChemPractice,R=globalThis.ChemReactions,M=globalThis.ChemMicro;
const skills={direction:'电子方向',atoms:'变价原子个数',species:'离子与单质',hydrogen:'补氢和氧',lcm:'电子数配对'};
const recognized=k=>Object.hasOwn(skills,k);
const modes=new Set(['equation','net']);
const hasEquation=q=>q.fields.some(f=>modes.has(f.mode));
const date=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d);
const strings=list=>Array.isArray(list)?list.filter(x=>typeof x==='string'&&x.length<100).slice(-500):[];
function history(st,data){
 st.needs={};st.seen={};st.proof=[];st.encounters=[];
 for(const [k,n] of Object.entries(data?.needs||{})){
  if(recognized(k)&&date(n?.day)&&typeof n.id==='string'&&typeof n.topic==='string')
   st.needs[k]={day:n.day,id:n.id,topic:n.topic,avoid:strings(n.avoid)};
 }
 if(date(data?.seen?.day))st.seen={day:data.seen.day,ids:strings(data.seen.ids),parts:strings(data.seen.parts),given:strings(data.seen.given)};
 if(Array.isArray(data?.proof))st.proof=data.proof.filter(x=>date(x?.day)&&typeof x.id==='string'&&['write','net','repair'].includes(x.kind)).slice(-60);
 if(Array.isArray(data?.encounters))st.encounters=data.encounters.filter(x=>date(x?.day)&&typeof x.id==='string'&&M.unseen.some(q=>q.id===x.id)).slice(-12);
 st.allowNew=data?.allowNew!==false;
}
function ids(q){return [...new Set(['item-'+q.id,...R.ids(q)])]}
function parts(q){return [...new Set(R.parts(q))]}
const overlaps=(a,b)=>a.some(x=>b.includes(x));
function collision(a,b){
 return overlaps(ids(a),ids(b)) || (hasEquation(b)&&overlaps(parts(a),parts(b)));
}
function exposed(st,q,day){
 const seen=st.seen;
 return seen.day===day&&(overlaps(ids(q),seen.ids)||hasEquation(q)&&overlaps(parts(q),seen.parts)
  ||q.fields.some(f=>f.mode==='equation')&&overlaps(parts(q),seen.given));
}
function today(st,day){
 if(st.seen.day!==day)st.seen={day,ids:[],parts:[],given:[]};
 return st.seen;
}
function expose(st,q,day){
 const seen=today(st,day);
 seen.ids=[...new Set([...seen.ids,...ids(q)])].slice(-500);
 seen.parts=[...new Set([...seen.parts,...parts(q)])].slice(-500);
}
function observe(st,q,day){
 // Count the visit even if the learner chooses to skip this question.
 if(q.kind==='unseen'&&!st.encounters.some(x=>x.day===day&&x.id===q.id)){
  st.encounters.push({day,id:q.id,independent:false});st.encounters=st.encounters.slice(-12);
 }
}
function visit(st,s,day,isReview=false){
 const q=s.questions[s.pos],r=s.records[s.pos];
 if(!isReview)observe(st,q,day);
 // A synthesis prompt itself can disclose both half-equations even if skipped.
 // It offers no solution to its own net-equation question.
 if(q.kind==='synthesize'&&!q.fields.some(f=>f.mode==='equation')){
  const seen=today(st,day);
  seen.given=[...new Set([...seen.given,...parts(q)])].slice(-500);
 }
 // Revisiting an explanation on a later date can also supply an answer.
 if(q.example||r.status||r.tip)expose(st,q,day);
}
function report(st,q,r,day,isReview=false){
 if(q.preview)return;
 if(!isReview)observe(st,q,day);
 if(r.status!=='independent')return;
 if(q.kind==='unseen'){
  if(isReview)return;
  const attempt=st.encounters.find(x=>x.day===day&&x.id===q.id);
  if(attempt)attempt.independent=true;
  return;
 }
 if(q.kind==='micro'){
  if(st.needs[q.skill]?.day<day)delete st.needs[q.skill];
  st.queue=st.queue.filter(x=>x.date>=day||x.q.kind!=='micro'||x.q.skill!==q.skill);
  return;
 }
 const kind=q.kind==='repair'?'repair':q.fields.some(f=>f.mode==='net')?'net':q.fields.filter(f=>f.mode==='equation').length>=2?'write':null;
 if(!kind)return;
 const id=R.id(q)||q.id;
 if(!st.proof.some(x=>x.day===day&&x.id===id&&x.kind===kind)){
  st.proof.push({day,id,kind});st.proof=st.proof.slice(-60);
 }
}
function diagnose(q,values,i){
 const f=q.fields[i],value=values[i],E=globalThis.ChemEquation;
 if(f.mode==='equation')return E.check(f.answer,value).code||'unknown';
 if(f.mode==='net'){
  const result=E.checkNet(f.answer,value);
  if(result.code)return result.code;
  // The two separately submitted halves must be correct. Accept only a known
  // ratio error with *all* the correct species on the correct sides.
  if(f.unscaled&&i===2&&q.fields.slice(0,2).every((field,j)=>field.mode==='equation'&&P.matches(field,values[j]))&&E.checkNet(f.unscaled,value).ok)return 'lcm';
  return 'unknown';
 }
 if(f.evidence&&Object.hasOwn(f.evidence,value)&&recognized(f.evidence[value]))return f.evidence[value];
 if(f.label==='单线桥方向'||f.label==='电子转移方向'){
  if(f.answer.split(' → ').reverse().join(' → ')===value&&value!==f.answer)return 'direction';
 }
 return 'unknown';
}
function miss(st,q,r,index,day){
 if(q.preview)return;
 const code=diagnose(q,r.values,index);
 if(!r.error||r.error==='unknown')r.error=code;
 const need=q.kind==='micro'&&st.needs[q.skill];
 if(need){
  need.day=day;
  need.avoid=[...new Set([...need.avoid,...ids(q),...parts(q)])].slice(-16);
 }
 if(recognized(code)){
  const prior=st.needs[code];
  const source=q.kind==='micro'&&prior?prior:{id:q.id,topic:q.topic};
  st.needs[code]={day,id:source.id,topic:source.topic,avoid:[...new Set([...(prior?.avoid||[]),...ids(q),...parts(q)])].slice(-16)};
 }
}
function target(st,day,allowed){
 const need=Object.entries(st.needs).filter(([k,n])=>n.day<day&&recognized(k)&&allowed.includes(n.topic)).sort((a,b)=>a[1].day.localeCompare(b[1].day))[0];
 if(!need)return;
 const [skill,n]=need;
 const pool=M.pool[skill];
 // Avoid the same reaction when isolating a step. Never infer a diagnosis from a hint.
 const q=pool.find(q=>!exposed(st,q,day)&&!overlaps([...ids(q),...parts(q)],n.avoid))||pool.find(q=>!overlaps(ids(q),n.avoid))||pool[0];
 return {...q,slot:'复习',reason:'换个例子，只练一步',sourceId:n.id};
}
function hiddenTask(st,day){
 if(!st.allowNew||Object.keys(st.needs).length||st.queue.length)return;
 const eligible=st.proof.filter(x=>x.day<day),written=eligible.filter(x=>x.kind==='write');
 if(new Set(written.map(x=>x.day)).size<2||new Set(written.map(x=>x.id)).size<2||!eligible.some(x=>x.kind==='net'))return;
 const past=st.encounters,last=past.at(-1);
 if(last&&P.addDays(last.day,7)>day)return;
 // Fresh, simple settings first. A slip sends the next check back to that level.
 const recent=past.slice(-2);
 const ready=recent.length===2&&recent[0].id!==recent[1].id&&recent.every(x=>x.independent===true);
 const pool=M.unseen.filter(q=>q.difficulty===(ready?2:1)&&!exposed(st,q,day));
 const q=pool.find(q=>!past.some(x=>x.id===q.id))||pool.find(q=>!past.slice(-2).some(x=>x.id===q.id));
 return q&&{...q,slot:'复习',reason:'独立试一试'};
}
function combined(){
 const q=globalThis.ChemRecall.byId('silver'),total=globalThis.ChemReverse.byId('join-cu-ag').fields.find(f=>f.mode==='net');
 return {...q,id:'combine-silver',kind:'synthesize',reactionId:'cu-ag',title:'把两条半反应拼回去',
  stem:'铜丝放入硝酸银溶液，生成 Ag 和 Cu²⁺。先自己写出两条半反应，再写出总离子方程式。',
  fields:[...q.fields,{...total,unscaled:'Cu + Ag⁺ → Cu²⁺ + Ag'}],
  hint:'两个半反应中的电子数相等吗？先分别乘上合适的系数。'};
}
function reverseRound(){
 const byId=globalThis.ChemReverse.byId;
 return [globalThis.ChemRecall.byId('cell'),byId('roles-sn-iron'),byId('join-cu-ag'),byId('repair-fe2-fe3')];
}
Object.assign(P,{skills,history,collision,exposed,expose,observe,visit,miss,report,target,hiddenTask,combined,reverseRound});
})();
