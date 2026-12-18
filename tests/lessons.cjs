// Run from the repository root. Small DOM substitutes cover state transitions without a browser.
const vm=require('vm'), fs=require('fs'), assert=require('assert')
for(const id of [10,15,16,18,19,20]){
 const html=fs.readFileSync("./lessons/"+id+".html","utf8")
 const js=html.split('<script>').at(-1).split('</script>')[0];
 const items={}, sel={}
 const el=(dataset={})=>({dataset,style:{},value:'',textContent:'',innerHTML:'',listeners:{},addEventListener(evt,cb){this.listeners[evt]=cb},click(){(this.listeners.click||this.onclick)()},setAttribute(k,v){this[k]=v},querySelector(sel){return el()},replaceChildren(){},classList:{toggle(){},remove(){},add(){}}});
 for (const m of html.matchAll(/\bid=['"]([^"']*)['"]/g))items[m[1]]=el()
 const get=k=>{assert(items[k], k+" is missing");return items[k]};
 const doc={getElementById:get,body:el(),querySelectorAll(q){return sel[q]||[]},addEventListener(){}};
 const ctx={document:doc,window:{scrollTo(){},addEventListener(){},innerHeight:780,innerWidth:1180},location:{pathname:'offline'},localStorage:{getItem(){return null},setItem(k,s){this.saved=JSON.parse(s)}},assert,items,get,sel};
 if(id===10){
  sel['.slide']=Array.from({length:10},()=>el());sel['[data-jump]']=Array.from({length:10},(_,jump)=>el({jump}));
 }
 if(id===18){
  sel['.quiz']=[...html.matchAll(/class="quiz"[^>]*data-answer="(\w)"/g)].map(m=>{
    const card=el({answer:m[1]});card.kids=['a','b','c','d'].map(choice=>el({choice}));card.querySelectorAll=()=>card.kids;return card
  });
  sel['#lab-controls button']=[...html.matchAll(/data-mode="([a-z-]+)"/g)].map(m=>el({mode:m[1]}));
 }
 const tests={
  10:`get('next').click();assert.equal(get('counter').textContent,'2 / 10');sel['[data-jump]'][9].click();assert.equal(localStorage.saved.selected,9);get('bottomPrev').click();assert.equal(get('counter').textContent,'9 / 10')`,
  15:`assert(q.length>0);for(let j=0;j<q.length;j++){go(j+2);select(j,q[j].correct);check(j);toggleHint(j);toggleAnswer(j);assert(state[j].shown && state[j].checked && state[j].hint);assert(get('stage').innerHTML.includes('✓ 答对了'));}go(total-1);assert(page===total-1)`,
  18:`assert.equal(sel['.quiz'].length,9);for(let c of sel['.quiz'])c.kids.find(k=>k.dataset.choice===c.dataset.answer).click();assert(get('progress-label').textContent.includes('9 / 9'));assert.equal(sel['#lab-controls button'].length,5);for(let b of sel['#lab-controls button']) b.click();assert.equal(get('concentration').textContent,'0.67 mol/L')`,
  19:`assert.equal(questions.length,8);for(let item of questions){choose(item.answer);assert(get('app').innerHTML.includes('✓ 判断正确'));next()}assert.equal(score,8)`,
  20:`assert.equal(qs.length,10);items.reset={};for(let j=0;j<qs.length;j++){answers[i]=qs[i].a;get('check').click();assert(get('feedback').innerHTML.includes("✓ 正确"));get('next').click()}assert(get('quiz').innerHTML.includes('10 / 10'));get('reset').onclick();assert(i===0)`
 };
 try{ vm.runInNewContext(js+'\n;'+tests[id===16?15:id],ctx,{timeout:3000});console.log(id,'OK') }catch(e){console.log(id,e.message,e.stack.split('\n').filter(s=>s.startsWith('    ')).slice(0,4))}
}
