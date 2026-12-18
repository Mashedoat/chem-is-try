const assert = require('node:assert/strict');
require('../practice/extension.js');
const bank = new Map();
for(const [topic,lesson] of [['rate','18'],['electrode','00']]){
  for(let i=0;i<8;i++){
    for(let value=0;value<24;value++){
      const build=()=>{
        let index=-1;
        return globalThis.ChemExtension[topic](()=>++index===0?(i+.5)/8:((value+index*7)%24)/24);
      };
      const q=build();
      assert.deepEqual(q,build());
      assert.equal(q.topic,topic);
      assert.equal(q.lesson,lesson);
      assert.ok(q.fields.length>0&&q.fields.length<=3);
      assert.ok(q.title&&q.stem&&q.hint&&q.steps.length>=2);
      for(const f of q.fields){
        assert.ok(f.label&&f.hint&&typeof f.answer==='string');
        if(f.options){
          assert.ok(f.options.includes(f.answer));
          assert.equal(new Set(f.options).size,f.options.length);
        }else assert.ok(f.mode==='number'&&Number.isFinite(+f.answer));
      }
      if(bank.has(q.id))assert.equal(bank.get(q.id).stem,q.stem);
      bank.set(q.id,q);
    }
  }
}
const ans=q=>q.fields.map(f=>f.answer);
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+' ≠ '+b);
for(const [id,q] of bank){
  const [,kind,...numbers]=id.split('-'),[x,y,z]=numbers.map(Number),[a,b,c]=ans(q);
  if(kind==='oxygen'){close(a*x*y,z);close(2*b,+a)}
  if(kind==='minutes'){close(+a,x);close(+b,z*2);close(c*y*x,+b)}
  if(kind==='ammonia'){close(+a,x);close(+b,100*x);close(+c,100*3*x/6)}
  if(kind==='ratio'){close(a*(1-y),x-y);assert.equal(b,x===1?'不能':'能')}
  if(kind==='water'){assert.equal(a,'阳极');close(+b,x/2);close(+c,x/4)}
  if(kind==='plating'){assert.equal(a,'阴极');assert.equal(b,'Cu²⁺ + 2e⁻ → Cu');close(+c,x*32)}
}
for(const [id,expected] of [
  ['rate-temperature',['减小','增大']],['rate-catalyst',['增大','增大','不变']],
  ['rate-intersection',['物质的量','4','大于零']],['rate-molar-mass',['能','不能']],
  ['electrode-zinc',['负极','Cu²⁺ + 2e⁻ → Cu','锌片到铜片']],
  ['electrode-salt-bridge',['NO₃⁻','K⁺']],['electrode-fuel-acid',['4','4','正极']],
  ['electrode-fuel-base',['2','2','负极']],['electrode-copper-oxidation',['氧化反应','减小','不变']],
  ['electrode-reverse',['负极','阴极','还原反应']]
])assert.deepEqual(ans(bank.get(id)),expected);
console.log('Rate and electrochemistry · 16 templates checked.');
