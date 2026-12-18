/* A day's set depends only on its local calendar date. No account or network. */
(() => {
'use strict';
const B=globalThis.ChemBasics;
const labels={bridge:'电子转移与单线桥',writing:'写半反应',strength:'氧化性与还原性强弱',balance:'氧化还原方程式配平',rate:'速率与化学平衡',titration:'酸碱滴定与返滴定',application:'沉淀平衡的应用',electrode:'原电池与电解池',element:'元素互译',valence:'化合价',redox:'半反应的书写',conservation:'水溶液三大守恒',ion:'电离与水解',ksp:'沉淀与溶度积',transfer:'综合迁移',challenge:'综合挑战'};
const key='chem-is-try.practice.v1';
function dateKey(d=new Date()){
 const pad=x=>String(x).padStart(2,'0');
 return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
}
function random(seed){
 let n=0x811c9dc5;
 for(const c of String(seed)) n=Math.imul(n^c.charCodeAt(0),16777619);
 return function(){
  n=(n+0x6D2B79F5)>>>0;
  let x=n;
  x=Math.imul(x^(x>>>15),x|1);
  x^=x+Math.imul(x^(x>>>7),x|61);
  return ((x^(x>>>14))>>>0)/4294967296;
 };
}
function indices(count,rng){
 const arr=Array.from({length:count},(_,i)=>i);
 for(let i=count-1;i>0;i--){
  const j=Math.floor(rng()*(i+1));
  [arr[i],arr[j]]=[arr[j],arr[i]];
 }
 return arr;
}
// Always copy before mixing. A saved set keeps its exact layout on reload.
function fixedOrder(options){
 return options.join('|')==='是|否'||options.every(v=>/^[+−-]?[0-9]+$/.test(v))||['增大','偏大','低于饱和'].includes(options[0]);
}
function prepare(q,seed){
 const rng=random(seed+'|'+q.id),reactionId=globalThis.ChemReactions.id(q);
 const fields=q.fields.map(f=>{
  if(!f.options)return {...f};
  const options=fixedOrder(f.options)?[...f.options]:indices(f.options.length,rng).map(j=>f.options[j]);
  return {...f,options};
 });
 return {...q,fields,...(reactionId?{reactionId}:{})};
}
function arrange(questions,day,title){
 const seed=day+'|'+title;
 const qs=questions.map((q,i)=>prepare(q,seed+'|'+i));
 // Within blocks of N dates each starter blank gets each of its N positions
 // once, in a random order. The distractors are still shuffled separately.
 const ordinal=Math.floor(Date.parse(day+'T00:00:00Z')/86400000);
 for(const q of qs){
  if(!q.intro||!Number.isInteger(ordinal))continue;
  q.fields.forEach((f,i)=>{
   const n=f.options?.length;
   if(!n||fixedOrder(f.options))return;
   const block=Math.floor(ordinal/n),rng=random(q.id+'|'+i+'|'+block);
   const from=f.options.indexOf(f.answer),to=indices(n,rng)[ordinal-block*n];
   [f.options[from],f.options[to]]=[f.options[to],f.options[from]];
  });
 }
 // Avoid a constant column winning an entire curated round, even by chance.
 const choices=qs.filter(q=>q.slot==='巩固').flatMap(q=>q.fields).filter(f=>f.options&&f.options.length>=2&&!fixedOrder(f.options));
 if(choices.length>=3){
  const at=choices[0].options.indexOf(choices[0].answer);
  if(choices.every(f=>f.options.indexOf(f.answer)===at)){
   const rng=random(seed+'|contrast'),a=choices[Math.floor(rng()*choices.length)].options;
   const j=(at+1+Math.floor(rng()*(a.length-1)))%a.length;
   [a[at],a[j]]=[a[j],a[at]];
  }
 }
 return qs;
}
function draw(topic,n,seed){
 const rng=random(seed);
 if(topic==='element')return indices(B.elements,rng).slice(0,n).map((i,j)=>B.element(i,n===1?rng()<0.5:j%2===0));
 if(topic==='valence')return indices(B.valences,rng).slice(0,n).map(B.valence);
 const generate=globalThis.ChemCore[topic]||globalThis.ChemTransfer[topic]||globalThis.ChemExtension[topic]||globalThis.ChemTitration[topic]||globalThis.ChemBridge[topic]||globalThis.ChemBalancing[topic]||globalThis.ChemRecall[topic];
 if(!generate)throw new Error('未知题型');
 const seen=new Set(),titles=new Set(),qs=[],reserve=[];
 for(let i=0;i<250&&qs.length<n;i++){
  const q=generate(rng);
  if(!seen.has(q.id)){
   seen.add(q.id);
   if(titles.has(q.title))reserve.push(q);
   else {titles.add(q.title);qs.push(q)}
  }
 }
 return qs.concat(reserve).slice(0,n).map(q=>prepare(q,seed));
}
function normalize(v){return String(v??'').normalize('NFKC').trim().replaceAll('−','-').toLowerCase()}
function matches(f,v){
 const raw=normalize(v);
 if(!raw)return false;
 if(f.options)return String(v)===f.answer;
 if(f.mode==='net')return globalThis.ChemEquation.matchesNet(f.answer,v);
 if(f.mode==='equation')return globalThis.ChemEquation.matches(f.answer,v);
 if(f.mode!=='number') return [f.answer,...(f.aliases||[])].some(a=>normalize(a)===raw);
 let value=raw;
 const unit=normalize(f.unit);
 if(unit&&value.endsWith(unit))value=value.slice(0,-unit.length).trim();
 if(!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/.test(value))return false;
 const n=Number(value),t=Number(f.answer),tol=f.tolerance??0;
 return Number.isFinite(n)&&Math.abs(n-t)<=tol+4*Number.EPSILON*Math.max(Math.abs(t),Math.abs(n));
}
function session(title,questions,day){
 return {title,day,questions:arrange(questions,day,title),layout:3,pos:0,summary:false,
  records:questions.map(q=>({values:q.fields.map(()=>''),tries:0,help:false,status:'',miss:-1}))};
}
function validQuestion(q){
 return q&&typeof q.id==='string'&&Object.hasOwn(labels,q.topic)&&typeof q.title==='string'&&typeof q.stem==='string'&&
  Array.isArray(q.steps)&&Array.isArray(q.fields)&&q.fields.length>0&&q.fields.every(f=>f&&typeof f.answer==='string'&&(!f.options||Array.isArray(f.options)));
}
function validSession(s){
 return s&&Array.isArray(s.questions)&&s.questions.length>0&&Array.isArray(s.records)&&s.records.length===s.questions.length&&
  Number.isInteger(s.pos)&&s.pos>=0&&s.pos<s.records.length&&s.questions.every((q,i)=>validQuestion(q)&&Array.isArray(s.records[i]?.values)&&s.records[i].values.length===q.fields.length);
}
function restore(raw){
 const state={sets:{},queue:[],memory:{},round:0,current:'bridge',recall:true,next:'auto',history:[],scopes:{}};
 globalThis.ChemPractice.history(state,null);
 try{
  const data=JSON.parse(raw);
  globalThis.ChemPractice.history(state,data);
  if(typeof data?.recall==='boolean')state.recall=data.recall;
  else if(globalThis.ChemPractice.sequence.includes(data?.current))state.recall=false; // Existing learners opt in independently of the new lesson order.
  for(const [k,v] of Object.entries(data?.sets||{})){
   if(/^(daily-[a-z]+-[a-z]+(?:-[a-z]+)?(?:-v2[yn]x?)?|drill|review|pair-[a-z]+)$/.test(k)&&validSession(v)){
    if(v.layout!==3){
     // Migrate untouched questions only. Keep any answers/drafts in place.
     const fresh=arrange(v.questions,v.day,v.title);
     v.questions=v.questions.map((q,i)=>v.records[i].status||v.records[i].tries||v.records[i].values.some(Boolean)?q:fresh[i]);
     v.layout=3;
     if(v.day===dateKey())v.questions.forEach((q,i)=>{
      const r=v.records[i];
      if(r.status||r.help||r.tries)globalThis.ChemPractice.expose(state,q,v.day);
     });
    }
    state.sets[k]=v;
   }
  }
  const seq=globalThis.ChemPractice.sequence;
  for(const t of seq)if(Array.isArray(data?.scopes?.[t]))state.scopes[t]=seq.filter(x=>x!==t&&data.scopes[t].includes(x));
  if(seq.includes(data?.current))state.current=data.current;
  if([...seq,'none','auto'].includes(data?.next)&&data.next!==state.current)state.next=data.next;
  for(const t of Object.keys(labels)){
   const m=data?.memory?.[t];
   if(m&&typeof m.due==='string'&&typeof m.day==='string'&&Number.isInteger(m.level))state.memory[t]=m;
  }
  if(Array.isArray(data?.history))state.history=data.history.filter(x=>typeof x?.day==='string'&&Object.hasOwn(labels,x.current));
  if(Array.isArray(data?.queue))state.queue=data.queue.filter(x=>validQuestion(x?.q)&&typeof x.date==='string');
  if(Number.isSafeInteger(data?.round))state.round=data.round;
 }catch{}
 return state;
}
function add(state,q,why,date=dateKey(),code){
 const prev=state.queue.findIndex(x=>x.q.id===q.id);
 const error=code||state.queue[prev]?.error;
 if(prev!==-1)state.queue.splice(prev,1);
 state.queue.unshift({q,why,date,...(error?{error}:{})});
}
function grade(state,s,isReview=false,day=s.day||dateKey()){
 const P=globalThis.ChemPractice;
 const q=s.questions[s.pos],r=s.records[s.pos];
 if(r.status)return {type:'finished'};
 const blank=r.values.findIndex(v=>!normalize(v));
 if(blank>=0)return {type:'empty',at:blank};
 const bad=q.fields.findIndex((f,i)=>!matches(f,r.values[i]));
 r.tries++;r.miss=bad;
 if(bad>=0){
  r.help=true;
  P.miss(state,q,r,bad,day);
  if(!q.preview)add(state,q,'答错过',day,r.error);
  P.expose(state,q,day);
  return {type:'wrong',at:bad};
 }
 r.status=r.help?'assisted':!q.preview&&P.exposed(state,q,day)?'linked':'independent';
 P.report(state,q,r,day,isReview);
 P.expose(state,q,day);
 if(!q.preview&&r.status==='independent'&&(isReview||q.slot==='复习'||q.repeat))state.queue=state.queue.filter(x=>x.q.id!==q.id);
 return {type:'correct'};
}
function reveal(state,s,day=s.day||dateKey()){
 const q=s.questions[s.pos],r=s.records[s.pos];
 if(!r.status){
  r.status='revealed';
  if(!q.preview)add(state,q,'看过解答',day,r.error);
  globalThis.ChemPractice.expose(state,q,day);
 }
}
function prompt(q){
 return ['请陪我做一道高中化学题。每次只问一个小问题，先等我回答。答错时只指出第一处问题，给一个具体提示，允许我重试。我说“看解答”或完成后，请给出完整答案、逐步推导和单位检查。不要替我编造作答。','',q.title,q.example||'',q.stem,
  ...q.fields.map((f,i)=>(i+1)+'）'+f.label+(f.unit?'（'+f.unit+'）':'')+(f.options?'　'+f.options.join(' ／ '):''))].join('\n');
}
globalThis.ChemPractice={labels,key,dateKey,draw,prepare,matches,session,restore,add,grade,reveal,prompt};
})();
