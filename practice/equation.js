// Only match species from this exercise. Keep formula subscripts distinct from ionic charges.
(() => {
  'use strict';
  const electron='e⁻';
  const wrong=hint=>({ok:false,hint});
  const notation='核对微粒的化学式、大小写和所带电荷。电子要写成 e⁻，键盘可输入 e-。';
  const lengthLimit=200;

  // Input to this function is a trusted, validated Unicode formula from the answer key.
  function spelling(body,charge){
    const atomPattern=Array.from(body,c=>/[₀-₉]/u.test(c)?'['+c+c.normalize('NFKC')+']':c).join('');
    const ionPattern=Array.from(charge,c=>'['+c+c.normalize('NFKC').replace('−','-')+']').join('');
    const ending=charge?'(?:\\^?'+ionPattern+'|\\^\\{'+ionPattern+'\\})':'';
    return new RegExp('^'+atomPattern+ending+'(?=$|[+-])','u');
  }
  function keyOf(answer){
    const sides=answer.split('→'),expected=new Map(),symbols=[];
    if(sides.length!==2)return null;
    for(const [i,side] of sides.entries()){
      for(const part of side.trim().split(/\s+\+\s+/)){
        const match=part.match(/^([1-9]\d{0,3})?(e|(?:[A-Z][a-z]?[₀-₉]*)+)([⁰¹²³⁴⁵⁶⁷⁸⁹]*[⁺⁻])?$/u);
        if(!match)return null;
        const [,n,body,charge='']=match,id=body+charge;
        if(expected.has(id))return null;
        expected.set(id,(i===0?-1:1)*Number(n||1));
        symbols.push({id,match:spelling(body,charge)});
      }
    }
    symbols.sort((a,b)=>b.id.length-a.id.length);
    return expected.has(electron)?{expected,symbols}:null;
  }
  function check(answer,raw){
    if(typeof raw!=='string'||!raw.trim())return wrong('请先写出这个半反应。');
    if(typeof answer!=='string'||answer.length>lengthLimit||raw.length>lengthLimit)return wrong('每个空只写一条半反应，去掉说明文字再试。');
    const key=keyOf(answer);
    if(!key)return wrong('本题暂时无法自动核对，请对照讲解自查。');
    const {expected,symbols}=key;
    const text=raw.replace(/[！-～]/gu,c=>String.fromCharCode(c.charCodeAt(0)-0xfee0))
      .replace(/[−–]/gu,'-').replace(/\s+/g,'');
    const sides=text.split(/->|==>|=>|==|=|→|⟶|⇒/u);
    if(sides.length!==2||!sides.every(Boolean))return wrong('用 →、-> 或 = 分开两边，左边写反应物，右边写生成物。');
    const actual=new Map();
    for(const [i,side] of sides.entries()){
      let rest=side,subtract=false;
      while(rest){
        const n=rest.match(/^[1-9]\d{0,3}/)?.[0]||'';
        rest=rest.slice(n.length);
        const symbol=symbols.find(s=>s.match.test(rest));
        if(!symbol)return wrong(notation);
        const {id,match}=symbol;
        if(subtract&&(id!==electron||i!==0))return wrong('各项之间用加号连接。减电子的写法只用在左边的失电子过程。');
        if(actual.has(id))return wrong('同一种微粒出现了两次，请先合并同类项或约去两侧相同的部分。');
        actual.set(id,(i===1||subtract?1:-1)*Number(n||1));
        rest=rest.slice(rest.match(match)[0].length);
        if(!rest)break;
        subtract=rest[0]==='-';
        rest=rest.slice(1);
        if(!rest)return wrong('检查末尾的加减号，留意离子本身的电荷。');
      }
    }
    if(!actual.has(electron))return wrong('半反应要写出转移的电子。先想这一步是失电子还是得电子。');
    if(actual.get(electron)*expected.get(electron)<0)return wrong('检查电子写在哪一侧。像锌一样放出电子，还是像铜离子一样接收电子？');
    for(const [id,n] of expected){
      if(!actual.has(id)){
        if(id==='H₂O')return wrong('比较两边的氧原子数，看看用什么微粒补齐。');
        if(id==='H⁺'||id==='OH⁻')return wrong('比较两边的氢原子数，再看题目给出的酸碱条件。');
        return wrong('沿着变价元素找一遍，它在反应前后分别以什么微粒存在？');
      }
      if(actual.get(id)*n<0)return wrong('核对转化方向。反应开始时存在的微粒应该在哪一边？');
    }
    // Compare ratios exactly, tolerating a uniform positive integer multiplier.
    const [base,n0]=[...expected].find(([id])=>id!==electron);
    const scale=actual.get(base)/n0;
    for(const [id,n] of expected){
      if(id!==electron&&actual.get(id)*n0!==actual.get(base)*n){
        if(id==='H⁺'||id==='OH⁻'||id==='H₂O')return wrong('重新数两边的氧、氢原子，每个下标都要乘前面的系数。');
        return wrong('检查原子守恒。每种原子的总数都等于系数乘以下标后再求和。');
      }
    }
    if(actual.get(electron)*n0!==actual.get(base)*expected.get(electron))return wrong('检查电子数。每个电子带一个单位负电荷，算一算等号两边的总电荷。');
    return Number.isInteger(scale)?{ok:true,hint:''}:wrong('请用整数系数表示这条半反应。');
  }
  globalThis.ChemEquation={check,matches:(answer,raw)=>check(answer,raw).ok};
})();
