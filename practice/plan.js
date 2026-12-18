// Each preview gives one worked example before a short, ungraded check.
(() => {
'use strict';
const P=globalThis.ChemPractice;
const sequence=['redox','rate','ion','conservation','titration','ksp','application','electrode'];
const prerequisites={
 redox:['valence','element'],rate:['redox','valence'],ion:['rate','redox'],
 conservation:['ion','rate'],titration:['ion','conservation'],ksp:['conservation','titration'],
 application:['ksp','conservation'],electrode:['redox','ion']
};
const previews={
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
 return 'daily-'+state.current+'-'+state.next+suffix;
}
function nextTopic(current,next){
 if(next!=='auto')return next;
 return sequence[sequence.indexOf(current)+1]||'none';
}
function advance(state,q,status,day){
 if(q.preview||q.topic==='challenge'||q.topic==='transfer')return;
 const prev=state.memory[q.topic],success=status==='independent';
 // A missed question takes precedence over another success on the same day.
 if(prev?.day===day && success)return;
 const level=success?Math.min((prev?.level??-1)+1,intervals.length-1):-1;
 state.memory[q.topic]={day,level,due:addDays(day,intervals[Math.max(level,0)])};
}
function plan(state,day=P.dateKey()){
 const current=state.current, next=nextTopic(current,state.next),key=dailyKey(state);
 if(state.sets[key]?.day===day)return state.sets[key];
 for(const k in state.sets)if(k.startsWith('daily-')&&state.sets[k].day!==day)delete state.sets[k];
 const past=['element','valence',...previous(state)];
 const before=past.filter(t=>t!==next);
 const choices=before.length>=2?before:past;
 const missed=state.queue.filter(x=>x.date<day&&choices.includes(x.q.topic)&&!x.q.preview).sort((a,b)=>a.date.localeCompare(b.date));
 const due=choices.filter(t=>state.memory[t]?.due<=day).sort((a,b)=>state.memory[a].due.localeCompare(state.memory[b].due));
 const fallback=[...new Set([...prerequisites[current],...choices.slice().reverse()])].filter(t=>choices.includes(t));
 const unseen=fallback.filter(t=>!state.memory[t]);
 const future=fallback.filter(t=>state.memory[t]?.due>day).sort((a,b)=>state.memory[a].due.localeCompare(state.memory[b].due));
 const prior=[...new Set([...missed.map(x=>x.q.topic),...due,...unseen,...future])];
 const review=prior.slice(0,2).map(t=>{
  const err=missed.find(x=>x.q.topic===t);
  const q=err?{...err.q}:P.draw(t,1,day+'past'+t)[0];
  const last=state.memory[t]?.day;
  return {...q,slot:'复习',reason:err?'上次需要再练的题':due.includes(t)?last.slice(5).replace('-','/')+' 练过，今天到期':prerequisites[current].includes(t)?'本节要用到的旧知识':'回顾学过的内容'};
 });
 // If the class stays on a topic, bring back at most one earlier miss.
 const retry=state.queue.filter(x=>x.date<day&&x.q.topic===current&&!x.q.preview).sort((a,b)=>a.date.localeCompare(b.date))[0];
 const fresh=P.draw(current,3,day+current);
 const learn=retry?[{...retry.q,repeat:true},...fresh.filter(q=>q.title!==retry.q.title)]:fresh;
 const main=learn.slice(0,2).map(q=>({...q,slot:'巩固',reason:q.repeat?'再做一次上次卡住的题':'今天的课堂内容'}));
 const end=next==='none'?{...learn[2],slot:'拓展',preview:true,reason:'本节加练，不计分'}:
  {...preview(next,day),slot:'预习',reason:'先看例子再试，不计分'};
 const s=P.session('今日小练',[...review,...main,end],day);
 s.current=current;s.next=next;
 return state.sets[key]=s;
}
Object.assign(P,{sequence,intervals,previous,nextTopic,dailyKey,plan,advance,addDays});
})();
