// Run from the repository root. Small DOM substitutes cover state transitions without a browser.
const vm=require('vm'),fs=require('fs'),assert=require('assert/strict');
const src=i=>fs.readFileSync('./lessons/'+i+'.html','utf8');
const scripts=s=>[...s.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1])
const chapters=JSON.parse(src(11).match(/id="chem-source-data">([\s\S]*?)<\/script>/)[1]);
assert(chapters.length===3);
for (let s of [...chapters,src(11),src(12),src(13),src(14)]) {
 assert(!s.includes('<img'));assert(!s.includes('data:image'));assert(!s.includes('fetch('));
 for(let t of scripts(s))new vm.Script(t)
}
function env(s) {
 const nodemap={},events={},messages=[],parent={postMessage:m=>messages.push(m)},slides=[],noop=()=>{};
 class E{
 constructor(){this.contents=[];this.events={};this.active=false;this.style={setProperty:noop};this.dataset={};this.classList={toggle:(t,x)=>{if(t==='active')this.active=x},contains:t=>this.active&&t==='active',add:noop,remove:noop};this.isConnected=true;this.clientWidth=1000;this.clientHeight=650;this.answers=[{open:false}];}
 querySelector(sel){return sel==='canvas'?this.contents.find(n=>n.tagName==='canvas'):sel==='.toggle-all'?new E():sel==='.slide-title'?{textContent:'Title'}:new E()}
 querySelectorAll(sel){return sel==='details.answer'?this.answers:[]}
 addEventListener(k,v){this.events[k]=v}
 appendChild(el){this.contents.push(el)}
 getBoundingClientRect(){return{left:10,top:10,bottom:655,width:1000,height:650}}
 getContext(){return new Proxy({},{get:()=>noop})}
 }
 const create=t=>{let el=new E();el.tagName=t;return el}
 for(let n of s.matchAll(/ id="([a-zA-Z0-9-]+)"/g))nodemap[n[1]]=new E();
 for(let n of s.matchAll(/class="slide[ "]/g))slides.push(new E())
 Object.defineProperty(nodemap.stage||{},'innerHTML',{set(val){this.content=val;slides.length=0;for(let n of val.matchAll(/class="slide ([^"]*)"/g)){let m=new E();m.active=n[1].includes('active');slides.push(m)}}})
 const document={getElementById:id=>{assert(nodemap[id],id);return nodemap[id]},documentElement:new E(),head:new E(),body:new E(),createElement:create,addEventListener:(e,fn)=>events[e]=fn,querySelector:s=>s==='.slide.active'?slides.find(d=>d.active):null,querySelectorAll:(s)=>['.slide','.stage'].includes(s)?slides:s==='details.answer'?slides.map(d=>d.answers[0]):[]}
 const context={document,parent,location:{hash:''},innerHeight:750,innerWidth:1024,matchMedia:()=>({matches:false}),addEventListener:document.addEventListener,IntersectionObserver:class{observe(){}},MutationObserver:class{observe(){}},requestAnimationFrame:fn=>fn(),setTimeout:noop}
 context.window=context
 const run=t=>vm.runInContext(t,context)
 vm.createContext(context)
 scripts(s).forEach(run)
 return {context,slides,nodemap,messages,events,run,send:data=>events.message({source:parent,data})}
}
for(let i of [12,13,14]){
 let {slides,nodemap:n,run}=env(src(i));assert.equal(slides.length,20)
 if(i===14){n.next.onclick();assert.equal(n.counter.textContent,'2 / 20');n.all.onclick();assert(slides[1].answers[0].open);n.prev.onclick();assert.equal(n.counter.textContent,'1 / 20')}
 else{n.reveal.onclick();assert(slides.every(a=>a.answers[0].open));n.hideanswers.onclick();assert(slides.every(a=>!a.answers[0].open));assert.equal(n.jumpto.contents.length,20)}
 console.log('standalone',i,'slides',slides.length,'OK')
}
for(let [j,s] of chapters.entries()){
 const {slides,messages,send,nodemap:n,run}=env(s)
 assert.equal(slides.length,[20,14,20][j]);assert.equal(messages.at(-1).kind,'chem-ink-ready')
 send({kind:'chem-ink-tool',tool:'pen'})
 const layer=slides[0].contents[0]
 let e={clientX:35,clientY:20,pointerId:1,preventDefault(){},stopPropagation(){}}
 layer.events.pointerdown(e); e.clientX+=6;layer.events.pointermove(e);layer.events.pointerup(e);
 assert.equal(messages.at(-1).strokes[0].points.length,3)
 send({kind:'chem-ink-command',command:'undo'});assert.equal(messages.at(-1).strokes.length,0)
 if(j===1){run('go(2); select(0,2);check(0);toggleAnswer(0)');assert(n.stage.content.includes('收起解析'))}
 console.log('handbook chapter',j,'ink and undo OK')
}
