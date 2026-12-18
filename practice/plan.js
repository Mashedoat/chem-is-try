// Each preview gives one worked example before a short, ungraded check.
(() => {
'use strict';
const P=globalThis.ChemPractice;
const sequence=['rate','ion','conservation','titration','ksp','application','bridge','redox','strength','balance','electrode'];
const chapter={bridge:'4.1.1 · 任务一',redox:'4.1.1 · 任务二',strength:'4.1.1 · 任务三',balance:'4.1.2 · 配平'};
const prerequisites={
 bridge:['valence','application'],redox:['bridge','valence'],strength:['redox','bridge'],balance:['redox','bridge'],rate:['valence','element'],ion:['rate','valence'],
 conservation:['ion','rate'],titration:['ion','conservation'],ksp:['conservation','titration'],
 application:['ksp','conservation'],electrode:['redox','ion']
};
const previews={
 bridge:['00','箭头从何处出发？','锌把电子交给铜离子。单线桥从失电子的元素指向得电子的元素，两端都在反应物一侧。','Fe + Cu²⁺ → Fe²⁺ + Cu。电子转移的方向是哪一个？','Fe → Cu',['Fe → Cu','Cu → Fe'],'铁从 0 价升到 +2 价，铜从 +2 价降到 0 价，电子从铁转移给铜离子。'],
 strength:['00','谁更容易得到电子？','Zn + Cu²⁺ → Zn²⁺ + Cu。在给定条件下，氧化性 Cu²⁺ ＞ Zn²⁺。','Fe + Cu²⁺ → Fe²⁺ + Cu 在题设条件下自发进行。哪种离子的氧化性较强？','Cu²⁺',['Fe²⁺','Cu²⁺'],'Cu²⁺ 接受电子，是氧化剂。比较氧化剂和氧化产物，氧化性 Cu²⁺ ＞ Fe²⁺。'],
 balance:['00','电子数的最小公倍数','每个 Al 失 3 个电子，每个 Cu²⁺ 得 2 个电子。最少有 6 个电子在两边抵消。','每个 Fe²⁺ 失 1 个电子，每个 MnO₄⁻ 得 5 个电子，最少要几个 Fe²⁺ 配一个 MnO₄⁻？','5 个',['2 个','4 个','5 个'],'5 个 Fe²⁺ 共给出 5 个电子，恰好供 1 个 MnO₄⁻ 接收。'],
 redox:['00','电子写在哪一侧？','Fe²⁺ → Fe³⁺ + e⁻。铁的化合价升高，失去的电子写在右侧。','Zn → Zn²⁺ 的过程中，电子应写在哪一侧？','右侧',['左侧','右侧'],'锌从 0 价升至 +2 价，Zn → Zn²⁺ + 2e⁻。'],
 rate:['18','看清曲线的纵轴','在物质的量随时间变化的图上，纵坐标告诉你有多少，斜率告诉你变化有多快。','两条曲线相交但仍在倾斜。交点一定说明什么？','此刻物质的量相等',['此刻物质的量相等','正逆速率已经相等'],'交点只表示横、纵坐标分别相同。仍有倾斜说明物质的量还在变。'],
 ion:['14','弱酸还有多少没电离？','一元弱酸 HA ⇌ H⁺ + A⁻。忽略其他反应，10 mmol HA 电离了 2 mmol，未电离的还剩 8 mmol。','若 10 mmol HA 中有 3 mmol 电离，未电离的 HA 还剩多少？','7 mmol',['3 mmol','7 mmol','10 mmol'],'投入量减去电离量，10 − 3 = 7 mmol。'],
 conservation:['10','电荷要按个数算','电荷守恒式里，1 mol Ca²⁺ 带的正电荷是 1 mol Na⁺ 的两倍，因此写 2[Ca²⁺]。','在负电荷一侧，[PO₄³⁻] 前的系数是多少？','3',['1','2','3','4'],'看右上角电荷数。每个 PO₄³⁻ 带三个单位负电荷，写 3[PO₄³⁻]。'],
 titration:['12','稀释会改变滴定用量吗？','用 NaOH 标准液中和盐酸。1 mmol HCl 需要 1 mmol NaOH，与盐酸所在的溶液体积无关。','锥形瓶中已有 2 mmol HCl。加少量蒸馏水后，中和它需要多少 NaOH？','2 mmol',['少于 2 mmol','2 mmol','多于 2 mmol'],'加入水后盐酸的浓度下降，HCl 的物质的量仍为 2 mmol，所以仍需 2 mmol NaOH。'],
 ksp:['01','离子个数如何变成指数？','AgCl(s) ⇌ Ag⁺ + Cl⁻，Ksp = [Ag⁺][Cl⁻]。溶解方程式中的系数决定相应浓度的指数。','MgF₂(s) ⇌ Mg²⁺ + 2F⁻。Ksp 中 [F⁻] 的指数是几？','2',['1','2','3'],'生成 2 个 F⁻，故 Ksp = [Mg²⁺][F⁻]²。纯固体不写入表达式。'],
 application:['01','沉淀剂有两个去处','假设只形成 MgF₂，忽略副反应。若 2 mmol F⁻ 进入固体，1 mmol F⁻ 留在溶液，最初要加入 3 mmol F⁻。','初始不含 F⁻。生成 2 mmol MgF₂，水中还剩 1 mmol F⁻，共加入多少 F⁻？','5 mmol',['2 mmol','3 mmol','4 mmol','5 mmol'],'2 mmol MgF₂ 中有 4 mmol F⁻，再加水中的 1 mmol，共 5 mmol。'],
 electrode:['00','从半反应认出电极','原电池放电时，负极失电子，正极得电子。例如 Zn → Zn²⁺ + 2e⁻ 表示负极反应。','在原电池放电时，Cu²⁺ + 2e⁻ → Cu 发生在哪一极？','正极',['正极','负极'],'电子在左边，铜离子得电子发生还原，发生在原电池的正极。']
};
const intervals=[1,3,7,14];
function addDays(d,n){return new Date(Date.parse(d+'T00:00:00Z')+86400000*n).toISOString().slice(0,10)}
function preview(topic,day){
 const bank=[previews[topic],...globalThis.ChemPeek[topic]];
 const index=Math.floor(Date.parse(day+'T00:00:00Z')/86400000)%bank.length;
 const [lesson,title,example,stem,answer,options,why]=bank[index];
 return {id:'peek-'+topic+'-'+index,topic,lesson,title,example,stem,fields:[{label:'选一项试试',answer,options,hint:'先找出小例子中保持不变的关系。'}],
  hint:example,steps:[why],preview:true};
}
function previous(state,t=state.current){
 return state.scopes?.[t]||sequence.slice(0,sequence.indexOf(t));
}
function dailyKey(state){
 const scope=state.scopes?.[state.current];
 const suffix=scope?'-'+(scope.map(t=>String.fromCharCode(97+sequence.indexOf(t))).join('')||'z'):'';
 return 'daily-'+state.current+'-'+state.next+suffix+'-v2'+(state.recall?'y':'n')+(state.allowNew===false?'x':'');
}
function nextTopic(current,next){
 if(next!=='auto')return next;
 // No subsequent lesson was specified after balancing.
 if(current==='balance')return 'none';
 return sequence[sequence.indexOf(current)+1]||'none';
}
function advance(state,q,status,day){
 if(q.preview||status==='linked'||q.topic==='challenge'||q.topic==='transfer')return;
 // A single step or a correction cannot establish fluent half-equation writing.
 if(['micro','roles','repair','synthesize'].includes(q.kind))return;
 const prev=state.memory[q.topic],success=status==='independent';
 // A missed question takes precedence over another success on the same day.
 if(prev?.day===day && success)return;
 const level=success?Math.min((prev?.level??-1)+1,intervals.length-1):-1;
 state.memory[q.topic]={day,level,due:addDays(day,intervals[Math.max(level,0)])};
 if(q.topic==='writing')state.memory.writing.last=q.id;
}
// First encounter is curated. On later days the ordinary seeded bank takes over.
function starter(t,recall){
 const W=globalThis.ChemRecall;
 const sample=id=>globalThis.ChemBridge.samples.find(q=>q.id===id);
 if(t==='bridge'){
  const base=[sample('bridge-peroxide-iron'),sample('bridge-peroxide-chlorate')];
  if(!recall)return base;
  return base.map((q,i)=>{
   const ref=W.byId(i?'chlorate':'iron');
   const field=ref.fields[i?0:1];
   return {...q,id:q.id+'-write',stem:q.stem+(i?'':'\n想一想，H₂O₂ 在这里扮演锌还是铜离子的角色？'),
    fields:[{...field,label:'写出 H₂O₂ 的半反应（酸性）'},q.fields[0],q.fields[1]],
    hint:i?ref.hint:'回忆锌和铜离子的分工。再看 H₂O₂ 中的氧到了水里，化合价怎样变化？',
    flow:ref.flow,steps:i?[
     '这次 H₂O₂ 中的氧从 −1 价升到 0 价，两个氧共失去 2 个电子。它做了锌的工作，是还原剂。',
     '先写 H₂O₂ → O₂。两个氢没了去处，在右边补 2H⁺。右边多出两个正电荷，再在右边写 2e⁻。',
     'Cl 从 +5 价降到 +4 价，两个 Cl 各收 1 个电子。单线桥从 H₂O₂ 中的 O 指向氯酸根中的 Cl。'
    ]:[
     'Fe²⁺ 升到 +3 价，像锌一样失电子。H₂O₂ 中的氧从 −1 价降到 −2 价，像铜离子一样得电子，H₂O₂ 是氧化剂。',
     '先写 H₂O₂ → 2H₂O。右边共有 4 个氢，酸性溶液中在左边补 2H⁺。',
     '左边带两个正电荷，右边不带电。在左边补 2e⁻ 后两边都呈电中性。两个 Fe²⁺ 恰好各给出 1 个电子，单线桥由 Fe 指向 O。'
    ]};
  });
 }
 if(t==='redox')return ['iron','chlorate'].map(id=>({...W.byId(id),id:'half-'+id,topic:'redox'}));
 if(t==='strength')return [sample('strength-iodide'),sample('strength-chain')];
 if(t==='balance')return ['carbon','copper-conc'].map(name=>globalThis.ChemBalancing.byId('balance-'+name));
 return [];
}
function plan(state,day=P.dateKey()){
 const current=state.current, next=nextTopic(current,state.next),key=dailyKey(state);
 if(state.sets[key]?.day===day)return state.sets[key];
 for(const k in state.sets)if(k.startsWith('daily-')&&state.sets[k].day!==day)delete state.sets[k];
 const past=['element','valence',...previous(state)];
 const writing=state.memory.writing;
 const cold=state.recall&&!writing;
 const dueWriting=state.recall&&(!writing||writing.due<=day||state.queue.some(x=>x.q.topic==='writing'&&x.date<day));
 if(dueWriting)past.push('writing');
 const before=past.filter(t=>t!==next);
 const choices=before.length>=2?before:past;
 const allowed=[...choices,current];
 if(state.recall)allowed.push('writing');
 const target=P.target(state,day,allowed);
 const special=target||((chapter[current]&&state.recall)?P.hiddenTask(state,day):null);
 const focus=target&&state.needs[target.skill];
 const blocked=q=>focus&&(q.id===focus.id||globalThis.ChemReactions.ids(q).some(id=>focus.avoid.includes(id)));
 const missed=state.queue.filter(x=>x.date<day&&choices.includes(x.q.topic)&&!x.q.preview&&!blocked(x.q)).sort((a,b)=>a.date.localeCompare(b.date));
 const due=choices.filter(t=>state.memory[t]?.due<=day).sort((a,b)=>state.memory[a].due.localeCompare(state.memory[b].due));
 const fallback=[...new Set([...prerequisites[current],...choices.slice().reverse()])].filter(t=>choices.includes(t));
 const unseen=fallback.filter(t=>!state.memory[t]);
 const future=fallback.filter(t=>state.memory[t]?.due>day).sort((a,b)=>state.memory[a].due.localeCompare(state.memory[b].due));
 const prior=[...new Set([...(dueWriting?['writing']:[]),...missed.map(x=>x.q.topic),...due,...unseen,...future])];
 if(cold&&current==='bridge'&&!missed.length&&!due.length&&prior[1]==='valence') [prior[0],prior[1]]=['valence','writing'];
 const review=special?[special]:[];
 const clear=(q,used)=>!blocked(q)&&!P.exposed(state,q,day)&&!used.some(old=>P.collision(old,q));
 // Keep yesterday's full question for a separate check after a focused exercise.
 for(const t of prior){
  if(review.length===2)break;
  if(t===focus?.topic||t===special?.topic)continue;
  const err=missed.find(x=>x.q.topic===t);
  let q;
  if(err)q={...err.q};
  else if(t==='writing'){
   const ladder=['cell','silver','iodide','iron','chlorate','permanganate'];
   const last=ladder.findIndex(id=>'write-'+id===writing?.last);
   let idx=(last+1)%ladder.length;
   if(current==='redox'&&['iron','chlorate'].includes(ladder[idx]))idx=5;
   q=globalThis.ChemRecall.byId(ladder[idx]);
  }else if(cold&&current==='bridge'&&t==='valence')q=globalThis.ChemBasics.valence(0);
  else q=P.draw(t,1,day+'past'+t)[0];
  if(!clear(q,review)){
   const alt=P.draw(t,5,day+'alternate'+t).find(x=>clear(x,review));
   if(!alt)continue;
   q=alt;
  }
  const last=state.memory[t]?.day;
  review.push({...q,slot:'复习',reason:err?.q.id===q.id?'上次需要再练的题':t==='writing'?(writing?'换个反应，独立回忆':'先试着自己写，忘了再看提示'):due.includes(t)?last.slice(5).replace('-','/')+' 练过，今天到期':prerequisites[current].includes(t)?'本节要用到的旧知识':'回顾学过的内容'});
 }
 for(const t of ['element','valence']){
  if(review.length===2)break;
  if(!review.some(q=>q.topic===t))review.push({...P.draw(t,1,day+t)[0],slot:'复习',reason:'回顾基础'});
 }
 const retry=state.queue.filter(x=>x.date<day&&x.q.topic===current&&!x.q.preview&&!blocked(x.q)).sort((a,b)=>a.date.localeCompare(b.date))[0];
 const first=(!state.memory[current]&&!state.history.some(x=>x.current===current&&x.count>2))?starter(current,state.recall):[];
 const candidates=retry?[{...retry.q,repeat:true}]:[];
 candidates.push(...first.map(q=>({...q,intro:true})));
 if(current==='redox'){
  const W=globalThis.ChemRecall;
  if(first.length){
   for(const id of ['iodide','silver','cell'])candidates.push({...W.byId(id),id:'half-'+id,topic:current});
  }else{
   // One short reverse problem alongside one ordinary class exercise.
   const bank=globalThis.ChemReverse;
   const cycle=['repair-fe2-fe3','join-cu-ag','roles-sn-iron','repair-iodide','join-fe-iodide','combine-silver'];
   const offset=Math.floor(Date.parse(day+'T00:00:00Z')/86400000)%cycle.length;
   for(const id of [...cycle.slice(offset),...cycle.slice(0,offset)]){
    const q=id==='combine-silver'?P.combined():bank.byId(id);
    if(clear(q,[...review,...candidates])){candidates.push({...q,topic:current});break}
   }
  }
 }
 candidates.push(...P.draw(current,6,day+current));
 const learn=[];
 for(const strict of [true,false]){
  for(const q of candidates){
   if(learn.length===3)break;
   if(learn.some(x=>x.id===q.id||x.title===q.title))continue;
   if(strict&&!clear(q,[...review,...learn]))continue;
   learn.push(q);
  }
 }
 const main=learn.slice(0,2).map(q=>({...q,slot:'巩固',reason:q.repeat?'再做一次上次卡住的题':'今天的课堂内容'}));
 const end=next==='none'?{...learn[2],slot:'拓展',preview:true,reason:'本节加练，不计分'}:
  {...preview(next,day),slot:'预习',reason:'先看例子再试，不计分'};
 const s=P.session('今日小练',[...review,...main,end],day);
 s.current=current;s.next=next;
 return state.sets[key]=s;
}
Object.assign(P,{sequence,chapter,intervals,previous,nextTopic,dailyKey,plan,advance,addDays});
})();
