/* One browser, one learner. All evaluation is local. */
(() => {
'use strict';
const P=globalThis.ChemPractice,L=P.labels;
const $=id=>document.getElementById(id);
const el=(tag,cls='',txt='')=>{
 const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=='')n.textContent=txt;return n;
};
function button(label,cls,fn){
 const b=el('button',cls,label);b.type='button';b.onclick=fn;return b;
}
function link(label,href,cls='link'){
 const a=el('a',cls,label);a.href=href;return a;
}
const web=!document.body.dataset.offline;
const short={element:'元素',valence:'化合价',redox:'半反应',bridge:'单线桥',strength:'比强弱',balance:'配平',writing:'半反应',rate:'平衡',ion:'电离',conservation:'守恒',titration:'滴定',ksp:'溶度积',application:'沉淀应用',electrode:'电极',transfer:'迁移',challenge:'综合'};
const desc={
 writing:'从锌铜原电池开始，在空白处写出两条半反应。',bridge:'用单线桥找出电子的去向，数清哪些原子变了价。',
 strength:'比较两种氧化剂或还原剂，推断反应的先后顺序。',balance:'先把电子数配平，再检查原子与电荷守恒。',
 element:'前 40 号元素，英译中和中译英各 5 个。英文全名不计大小写。',
 valence:'从整体电荷出发，留意过氧化物和单质。',redox:'配平电子，再核对原子数和电荷。',
 rate:'区分速率、平衡和转化率，练习把条件换成数量关系。',ion:'追踪弱电解质和离子的去向，判断溶液的酸碱性。',
 conservation:'从微粒出发，列电荷、物料与质子守恒式。',titration:'分清加入量、剩余量和反应量，判断滴定误差。',
 ksp:'写出 Ksp，比较离子积，判断沉淀的先后。',application:'计算最低用量和去除率，确定除杂的 pH 范围。',
 electrode:'从电子流向判断电极，联系半反应和电路。',transfer:'换一个情境，用学过的数量关系判断变化。'
};
const notes={independent:'独立完成',assisted:'提示后完成',revealed:'看过解答'};
const count=s=>s.records.filter(r=>r.status).length;
const done=s=>count(s)===s.questions.length;
const human=d=>d.slice(5).replace('-','/');
function warn(){
 $('warning').hidden=false;
 $('warning').textContent='浏览器无法保存进度。仍可继续答题，关闭或刷新页面后，本次记录可能丢失。';
}
let raw;
try{raw=localStorage.getItem(P.key)}catch{warn()}
let state=P.restore(raw),s,key,page;
function save(){
 $('badge').textContent=state.queue.length?String(state.queue.length):'';
 try{localStorage.setItem(P.key,JSON.stringify(state))}catch{warn()}
}
function history(){
 const box=$('history');box.replaceChildren();
 if(state.history.length){
  box.append(el('h3','','最近的课堂进度'));
  for(const x of state.history.slice(0,7))box.append(el('p','',x.day+'　'+L[x.current]+' · 完成 '+x.count+'/5 题'));
 }
 const old=['element','valence',...(state.recall?['writing']:[]),...P.previous(state)].filter(t=>t!==P.nextTopic(state.current,state.next)&&state.memory[t]);
 old.sort((a,b)=>state.memory[a].due.localeCompare(state.memory[b].due));
 if(old.length){
  box.append(el('h3','','旧课复习日历'));
  for(const t of old){
   const m=state.memory[t];
   box.append(el('p','',L[t]+'　'+human(m.day)+' 练过 · '+(m.due<=P.dateKey()?'已到期':human(m.due)+' 起可复习')));
  }
 }
}
function record(status){
 const q=s.questions[s.pos];
 P.advance(state,q,status,P.dateKey());
 if(page==='today'){
  const item={day:s.day,current:s.current,next:s.next,count:count(s)};
  state.history=state.history.filter(x=>x.day!==item.day||x.current!==item.current);
  state.history.unshift(item);state.history.length=Math.min(state.history.length,42);
 }
 save();history();
}
function option(title,value){
 const o=el('option','',title);o.value=value;return o;
}
const caption=t=>P.chapter[t]?P.chapter[t]+'　'+L[t]:L[t];
for(const t of P.sequence)$('now').append(option(caption(t),t));
function settings(){
 const t=$('now').value,next=$('upcoming'),auto=P.nextTopic(t,'auto');
 next.replaceChildren(option('按顺序 · '+(L[auto]||'本节拓展'),'auto'));
 for(const j of P.sequence)if(j!==t)next.append(option(caption(j),j));
 next.append(option('还没定 · 本节拓展','none'));
 next.value=t===state.current?state.next:'auto';
 $('scope').replaceChildren();
 for(const j of P.sequence)if(j!==t){
  const label=el('label'),input=el('input');
  input.type='checkbox';input.value=j;input.checked=P.previous(state,t).includes(j);
  label.append(input,el('span','',L[j]));$('scope').append(label);
 }
}
function showSettings(open){
 $('settings').hidden=!open;$('toggle').setAttribute('aria-expanded',String(open));
 $('coverage').open=false;
 if(open){$('now').value=state.current;$('recall').checked=state.recall;settings()}
}
$('now').onchange=settings;
$('toggle').onclick=()=>showSettings($('settings').hidden);
$('apply').onclick=()=>{
 const t=$('now').value;
 const scope=Array.from($('scope').querySelectorAll('input')).filter(x=>x.checked).map(x=>x.value);
 const defaultTopics=P.sequence.slice(0,P.sequence.indexOf(t));
 if(scope.join(',')===defaultTopics.join(','))delete state.scopes[t];else state.scopes[t]=scope;
 state.current=t;state.next=$('upcoming').value;state.recall=$('recall').checked;
 save();route();
};
function start(k,session){
 key=k;s=session;state.sets[k]=session;save();
 $('hub').replaceChildren();$('session').hidden=false;
 $('sessionHeader').hidden=page==='today';$('sessionTitle').textContent=s.title;
 $('leave').onclick=route;
 drawCard();
}
function today(){
 const set=P.plan(state),next=L[set.next];
 $('current').textContent=L[set.current];
 $('date').textContent=human(set.day)+'　'+(P.chapter[set.current]||'今日进度')+' · 约 20 分钟';
 const course=$('course');course.replaceChildren();
 course.hidden=!P.chapter[set.current]&&set.current!=='application';
 if(!course.hidden)for(const t of Object.keys(P.chapter)){
  const b=button(short[t],'',()=>{
   if(t===state.current)return;
   state.current=t;state.next='auto';save();route();
  });
  b.setAttribute('aria-label','切换到'+caption(t));b.setAttribute('aria-pressed',String(t===set.current));course.append(b);
 }
 $('subtitle').replaceChildren(el('span','','复习 2 题 · 巩固 2 题 · '),el('span','',(next?'预习 1 题（'+next+'）':'本节拓展 1 题')));
 start(P.dailyKey(state),set);history();
}
function intro(h,caption){
 $('hub').append(el('h1','',h),el('p','quiet',caption));
}
function tile(box,tag,title,body,action,fn){
 const card=el('article','tile');
 card.append(el('span','tag',tag),el('h3','',title),el('p','quiet',body),button(action+' →','link',fn));
 box.append(card);
}
function topics(){
 intro('专项练习','一次只练一件事。新开一组会替换上一组专项，今日小练的进度保留。');
 const prev=state.sets.drill;
 if(prev){
  const row=el('div','entry');
  row.append(el('b','',prev.title+'　'+count(prev)+' / '+prev.questions.length),button(done(prev)?'回看讲解':'接着练','link',()=>start('drill',prev)));
  $('hub').append(row);
 }
 const menu=el('div','menu');$('hub').append(menu);
 for(const t of ['element','valence','writing',...P.sequence,'transfer']){
  const n=t==='element'?10:t==='valence'?5:3;
  tile(menu,n+' 题',L[t],desc[t],'练一组',()=>{
   const q=P.draw(t,n,P.dateKey()+'-'+t+'-'+(++state.round));
   start('drill',P.session(L[t],q,P.dateKey()));
  });
 }
}
function challenge(){
 intro('综合挑战','先做基础题，再改一个条件。两题都能看推导，留意哪一步需要重算。');
 const menu=el('div','menu');$('hub').append(menu);
 for(const pair of [...globalThis.ChemPairs,
  {id:'peroxide',title:'过氧化氢会换边吗？',subtitle:'先遇到 Fe²⁺，再遇到 ClO₃⁻。写出半反应，检查电子的去向。',questions:globalThis.ChemRecall.samples.slice(1,3)},
  {id:'copper',title:'锌、铜和银',subtitle:'先写锌铜原电池，再把铜丝放进硝酸银溶液。铜的角色变了吗？',questions:['cell','silver'].map(globalThis.ChemRecall.byId)}
 ]){

  const k='pair-'+pair.id,prev=state.sets[k];
  tile(menu,'原题 + 变式',pair.title,pair.subtitle,prev?(done(prev)?'回看这一组':'接着做'):'开始挑战',()=>{
   start(k,prev||P.session(pair.title,pair.questions,P.dateKey()));
  });
 }
}
function review(){
 intro('错题重练',state.queue.length?'每组最多 5 题。这里独立答对后，题目会自动移出。':'还没有待重练的题。答错、用过提示或看过答案的正式题会出现在这里。');
 const repeat=x=>{
  const list=[x,...state.queue.filter(y=>y!==x)].slice(0,5);
  start('review',P.session('错题重练',list.map(y=>y.q),P.dateKey()));
 };
 if(state.queue.length){
  const row=el('div','actions');
  row.append(button('开始重练','primary',()=>repeat(state.queue[state.queue.length-1])));
  const old=state.sets.review;
  if(old&&!done(old)&&old.questions.some((q,i)=>!old.records[i].status&&state.queue.some(x=>x.q.id===q.id))){
   row.append(button('继续上一组','link',()=>start('review',old)));
  }
  $('hub').append(row);
 }else $('hub').append(link('去做今日小练 →','#today'));
 for(const x of state.queue){
  const row=el('div','entry'),text=el('div'),actions=el('div','row');
  text.append(el('b','',x.q.title),el('p','quiet',x.date+' · '+L[x.q.topic]+' · '+x.why));
  actions.append(button('重练','link',()=>repeat(x)),button('移出','link',()=>{
   state.queue=state.queue.filter(y=>y!==x);delete state.sets.review;save();route();
  }));
  row.append(text,actions);$('hub').append(row);
 }
 if(web){const box=el('div','links');box.append(link('手动记录纸笔错题 ↗','lessons/22.html'));$('hub').append(box)}
}
function route(){
 page=location.hash.slice(1);if(!['today','topics','challenge','review'].includes(page))page='today';
 for(const a of document.querySelectorAll('nav a')){
  if(a.getAttribute('href')==='#'+page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 }
 s=null;$('hub').replaceChildren();$('session').hidden=true;
 $('plan').hidden=$('more').hidden=page!=='today';showSettings(false);
 ({today,topics,challenge,review})[page]();
 save();window.scrollTo(0,0);
}
function go(i){
 s.pos=i;s.summary=false;save();drawCard();$('path').scrollIntoView({block:'start'});
}
function path(){
 const bar=$('path'),n=s.questions.length;
 bar.replaceChildren();bar.style.setProperty('--count',String(n));bar.className=n>5?'many':'';
 s.questions.forEach((q,i)=>{
  const r=s.records[i],kind=page==='review'?'重练':page==='challenge'?(i?'变式':'原题'):q.slot||'专项';
  const b=button('',r.status?(r.status==='independent'||q.preview?'done':'seen'):'',()=>go(i));
  b.append(el('span','',String(i+1).padStart(2,'0')+' '+(r.status?'✓':kind)),el('b','',page==='challenge'?kind:short[q.topic]));
  b.setAttribute('aria-label','第 '+(i+1)+' 题，'+kind+'，'+L[q.topic]+'，'+(notes[r.status]||'待完成'));
  if(!s.summary&&i===s.pos)b.setAttribute('aria-current','step');
  bar.append(b);
 });
}
function keypad(field,input,f){
 const pad=el('div','formula-keys');
 function put(token){
  const v=input.value,a=input.selectionStart??v.length,b=input.selectionEnd??a;
  const from=token===''&&a===b?Math.max(0,a-1):a;
  const next=v.slice(0,from)+token+v.slice(b);
  if(next.length>input.maxLength)return;
  input.value=next;input.setSelectionRange?.(from+token.length,from+token.length);input.oninput();
 }
 for(const key of [...[...f.tokens].sort(),'e⁻','+','→','2','3','4','5','8','⌫']){
  const b=button(key,'',()=>put(key==='⌫'?'':key));
  b.setAttribute('aria-label',key==='⌫'?'退格':'输入 '+key);
  b.onmousedown=e=>e.preventDefault();pad.append(b);
 }
 const helper=el('details','keys');helper.append(el('summary','','打开化学键盘'),pad);
 field.append(helper);
}
function answerField(form,f,i,r){
 const field=el('fieldset','field'+(i===r.miss&&!r.status?' bad':''));
 const label=(r.values.length>1?(i+1)+'．':'')+f.label;
 const chosen=value=>{
  r.values[i]=value;
  if(r.miss===i){r.miss=-1;field.className='field'+(f.mode==='equation'?' formula':'');$('feedback').hidden=true}
  save();
 };
 if(f.options){
  const opts=el('div','opts');
  field.append(el('legend','',label),opts);
  for(const value of f.options){
   const b=button(value,'',()=>{
    chosen(value);
    for(const other of opts.children)other.setAttribute('aria-pressed',String(other===b));
   });
   b.disabled=!!r.status;b.setAttribute('aria-pressed',String(r.values[i]===value));opts.append(b);
  }
 }else{
  const box=el('div','input'),input=el('input'),text=el('label','',label);
  input.type='text';input.id='field'+i;text.htmlFor=input.id;
  input.autocomplete='off';input.spellcheck=false;input.setAttribute('autocapitalize','off');
  input.value=r.values[i];input.disabled=!!r.status;input.maxLength=90;
  input.placeholder=f.mode==='equation'?'输入半反应式':f.mode==='number'?'填写数值':'填写名称';
  input.oninput=()=>chosen(input.value);
  box.append(input);
  if(f.unit){
   const unit=el('span','',f.unit);unit.id='unit'+i;input.setAttribute('aria-describedby',unit.id);box.append(unit);
  }
  field.append(text,box);
  if(f.mode==='equation'){
   field.className+=' formula';
   if(!r.status)keypad(field,input,f);
  }
 }
 form.append(field);return field;
}
// A worked comparison appears only after the answer is checked or revealed.
function acidFigure(q){
 const challenge=q.id.startsWith('pair-acid-'),fig=el('section','acid');
 fig.append(el('h3','',challenge?'试一试 · 改变尖嘴里的气泡':'举个例子 · 同一份样品，两种算法'));
 const total=challenge?4:10,used=challenge?3:8;
 const chart=el('div','bars');
 chart.setAttribute('aria-live','polite');
 function bar(title,reacted,left,other=0){
  const line=el('div','bar');
  line.setAttribute('aria-hidden','true');
  for(const [cls,v] of [['used',reacted],['left',left],['lost',other]]){
   if(!v)continue;
   const piece=el('span',cls);piece.style.width=100*v/total+'%';line.append(piece);
  }
  const print=n=>challenge?n.toFixed(3).replace(/0$/,''):n;
  chart.append(el('b','',title+'　耗酸 '+print(reacted)+' · 余酸 '+print(left)+(other?' · 差额 1':'')),line);
 }
 const outcome=el('p','');
 if(challenge){
  const control=el('input'),label=el('label');
  label.htmlFor='bubble';control.type='range';control.id='bubble';
  control.min='0';control.max='0.50';control.step='0.05';
  control.value=q.id==='pair-acid-bubble'?'0.20':'0';
  fig.append(el('p','','到终点时始终有 10.00 mL 碱液进入瓶中。试着改变填入尖嘴的体积，观察推算结果。'),label,control,chart,outcome);
  control.oninput=()=>{
   const extra=Number(control.value),reading=10+extra,left=reading*.1,calc=total-left;
   label.textContent='填入尖嘴 '+extra.toFixed(2)+' mL　·　记录 '+reading.toFixed(2)+' mL';
   chart.replaceChildren();
   bar('实际值',used,total-used);bar('推算值',calc,left);
   outcome.textContent='推算的质量分数为 '+(calc*25).toFixed(3).replace(/0{1,2}$/,'')+'%。'+(extra?'余酸多算了 '+(extra*.1).toFixed(3)+' mmol，耗酸就少算了同样多。':'和实际的 75.0% 一致。');
  };
  control.oninput();
 }else{
  const i=Number(q.id.split('-').pop());
  const calcLeft=[1,3,1,3,2][i];
  fig.append(el('p','','另设一组示意数据。按记录加了 10 mmol HCl，样品实际消耗 8 mmol。'),chart,outcome);
  const actualLeft=i===0||i===2?1:2;
  bar('实际值',used,actualLeft,2-actualLeft);bar('推算值',total-calcLeft,calcLeft);
  const cause=['有 1 mmol 挥发了。','举例，另有相当于 1 mmol NaOH 的碱液填入了尖嘴。','盐酸被稀释，相同体积内少加入 1 mmol HCl。','碱液被稀释，假设按标称浓度算出 3 mmol。','加的水既不提供酸，也不消耗酸。'][i];
  outcome.textContent=cause+'记录中仍从 10 扣去 '+calcLeft+'，推算耗酸 '+(10-calcLeft)+' mmol。';
 }
 fig.append(el('p','key','蓝色为样品耗酸，绿色为滴定前余酸，单位均为 mmol。'+(!challenge&&['titration-error-0','titration-error-2'].includes(q.id)?'黄色为挥发或少加的酸。':'')));
 return fig;
}
function explanation(box,q,r){
 const block=el('section','explain'),list=el('ol');
 block.append(el('h3','',q.preview?'参考解答':notes[r.status]+' · 解题步骤'));
 const answer=q.fields.map(f=>f.label+'　'+f.answer+(f.unit?' '+f.unit:'')).join('\n');
 if(q.flow){
  const [from,to,n]=q.flow;
  const flow=el('div','flow');
  for(const [main,foot] of [[from,from==='Zn'?'失电子':'像锌 · 失电子'],[n+'e⁻','⟶'],[to,to==='Cu²⁺'?'得电子':'像铜离子 · 得电子']]){
   const half=el('div');half.append(el('b','',main),el('span','',foot));flow.append(half);
  }
  block.append(flow);
 }
 block.append(el('p','worked',answer));
 for(const t of q.steps)list.append(el('li','',t));
 block.append(list);
 if(/^titration-error-[0-4]$|^pair-acid-(clear|bubble)$/.test(q.id))block.append(acidFigure(q));
 box.append(block);
}
function finish(){
 s.summary=true;save();drawCard();$('path').scrollIntoView({block:'start'});
}
function summary(box){
 const assessed=s.records.filter((r,i)=>!s.questions[i].preview);
 const independent=assessed.filter(r=>r.status==='independent').length;
 box.append(el('h2','',page==='today'?'今天的五题完成了':'这一组完成了'));
 const stats=el('div','summary');
 for(const [v,k] of [[independent+' / '+assessed.length,'独立完成'],[String(assessed.length-independent),'用过提示或解答']]){
  const cell=el('div');cell.append(el('strong','',v),el('span','quiet',k));stats.append(cell);
 }
 box.append(stats);
 if(page==='today'){
  box.append(el('p','quiet',s.questions[4].slot+'题不计入上面的统计。明天打开会有新题，学校进度由你更新。'));
 }
 for(const [i,q] of s.questions.entries()){
  const row=el('div','entry');
  row.append(el('b','',(i+1)+'．'+q.title),button((q.preview?'回顾':notes[s.records[i].status])+' →','link',()=>go(i)));box.append(row);
 }
 const nav=el('div','actions');
 if(page==='challenge')nav.append(button('重新挑战','outline',()=>start(key,P.session(s.title,s.questions,P.dateKey()))));
 if(page!=='today')nav.append(button('返回列表','link',route));
 if(state.queue.length&&page!=='review')nav.append(link('重练错题（'+state.queue.length+'）','#review','primary'));
 else nav.append(link(page==='today'?'去专项练习':'回今日小练',page==='today'?'#topics':'#today','primary'));
 box.append(nav);
}
function drawCard(){
 path();
 const box=$('card');box.replaceChildren();
 if(s.summary&&done(s)){summary(box);return}
 const i=s.pos,q=s.questions[i],r=s.records[i],top=el('div','topline');
 const phase=page==='today'?q.slot:page==='challenge'?(i?'变式':'原题'):page==='review'?'重练':'专项';
 top.append(el('span','tag',phase+' · '+L[q.topic]),el('span','sub',page==='today'?q.reason:'第 '+(i+1)+' / '+s.questions.length+' 题'));
 box.append(top,el('h2','',q.title));
 if(q.example){
  const worked=el('div','worked');worked.append(el('h3','','先看一个例子'),el('p','',q.example));box.append(worked);
 }
 if(q.badge){const badge=el('div','element');badge.append(el('b','',q.badge.word));box.append(badge)}
 box.append(el('p','stem',q.stem));
 if(q.id==='rate-intersection')box.append($('curves').content.cloneNode(true));
 if(!r.status&&q.fields.some(f=>f.mode==='equation'))box.append(el('p','quiet','试着先默写。用 = 或 →，电子可以打 e-。需要上下标时可展开化学键盘。'));
 const form=el('form');box.append(form);
 const fields=q.fields.map((f,j)=>answerField(form,f,j,r));
 const live=el('div','warning');live.id='feedback';live.setAttribute('role','status');form.append(live);
 const feedback=()=>{
  live.hidden=r.miss<0;
  if(r.miss>=0){
   const f=q.fields[r.miss];
   const why=f.mode==='equation'?globalThis.ChemEquation.check(f.answer,r.values[r.miss]).hint:f.hint;
   live.textContent='再看「'+f.label+'」。'+(why||q.hint||'先确认题目要算的是哪一个量。');
  }
 };
 live.hidden=true;
 const actions=el('div','actions');
 if(!r.status){
  feedback();
  const tip=el('p','tip',q.hint||q.fields[0].hint);tip.hidden=!r.tip;form.append(tip);
  const check=el('button','primary','核对答案');check.type='submit';
  const hint=button('给我提示','link',()=>{
   r.help=r.tip=true;tip.hidden=false;hint.disabled=true;
   if(!q.preview)P.add(state,q,'用过提示');
   record('assisted');
  });
  hint.disabled=!!r.tip;
  actions.append(check,hint,button('看解答','link',()=>{
   P.reveal(state,s);record(r.status);drawCard();
   $('card').querySelector('.explain').scrollIntoView({block:'nearest'});
  }));
  form.onsubmit=e=>{
   e.preventDefault();
   if(page==='today'&&s.day!==P.dateKey()){route();return}
   const result=P.grade(state,s,page==='review');
   if(result.type==='empty'){
    live.hidden=false;live.textContent='还有一处没填，先看「'+q.fields[result.at].label+'」。';
    fields[result.at].querySelector('input,button').focus();return;
   }
   if(result.type==='wrong'){
    fields.forEach((f,j)=>f.className='field'+(q.fields[j].mode==='equation'?' formula':'')+(j===r.miss?' bad':''));
    feedback();record('assisted');live.scrollIntoView({block:'nearest'});return;
   }
   if(result.type==='correct'){
    record(r.status);drawCard();$('card').querySelector('.explain').scrollIntoView({block:'nearest'});
   }
  };
 }else{
  form.onsubmit=e=>e.preventDefault();
  if(r.status!=='revealed')box.append(el('p','worked',q.preview?'答对了，看看理由。':r.status==='independent'?'答对了！对照下面的步骤，看看你的思路。':'这次答对了。稍后可以再独立试一次。'));
  explanation(box,q,r);
  if(!done(s)){
   let j=(i+1)%s.records.length;
   while(s.records[j].status)j=(j+1)%s.records.length;
   actions.append(button(j===i+1?'下一题 →':'继续第 '+(j+1)+' 题 →','primary',()=>go(j)));
  }else actions.append(button('查看小结 →','primary',finish));
 }
 (r.status?box:form).append(actions);
 const links=el('div','links');
 links.append(button('复制到豆包陪练','link',()=>coach(q)));
 if(web&&/^\d{2}$/.test(q.lesson)){
  const a=link('看关联讲解 ↗','lessons/'+q.lesson+'.html');a.target='_blank';a.rel='noopener';links.append(a);
 }
 if(r.status&&!q.preview&&!state.queue.some(x=>x.q.id===q.id)){
  links.append(button('加入错题本','link',()=>{P.add(state,q,'想再练');save();drawCard()}));
 }
 box.append(links);
}
async function copy(){
 const area=$('prompt'),msg=$('copied');
 try{await navigator.clipboard.writeText(area.value);msg.textContent='已复制，粘贴到豆包即可。'}
 catch{area.focus();area.select();msg.textContent='请长按或按 Ctrl / ⌘ + C 复制。'}
}
function coach(q){
 $('prompt').value=P.prompt(q);$('copied').textContent='';
 if(typeof $('coach').showModal==='function')$('coach').showModal();
 else $('coach').setAttribute('open','');
 copy();
}
$('copy').onclick=copy;
$('close').onclick=()=>{
 if(typeof $('coach').close==='function')$('coach').close();
 else $('coach').removeAttribute('open');
};
$('clear').onclick=()=>{
 if(!window.confirm('清除本浏览器中的小练进度、专项、挑战和错题重练记录？学案里的记录会保留。'))return;
 state=P.restore(null);save();route();
};
for(const a of document.querySelectorAll('nav a'))a.onclick=e=>{
 if(a.getAttribute('href')===location.hash){e.preventDefault();route()}
};
window.addEventListener('hashchange',route);
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&page==='today'&&s?.day!==P.dateKey())route();
});
route();
})();
