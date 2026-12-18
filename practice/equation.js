// Only match species from this exercise. Keep formula subscripts distinct from ionic charges.
(() => {
  'use strict';
  const electron='e⁻';
  const wrong=(hint,code)=>code?{ok:false,hint,code}:{ok:false,hint};
  const notation='核对微粒的化学式、大小写和所带电荷。';
  const lengthLimit=200;
  const supplements=new Set(['H⁺','OH⁻','H₂O']);
  const doubleCenters=new Set(['H₂','O₂','F₂','Cl₂','Br₂','I₂','H₂O₂','Cr₂O₇²⁻']);

  // Input to this function is a trusted, validated Unicode formula from the answer key.
  function spelling(body,charge){
    const atomPattern=Array.from(body,c=>/[₀-₉]/u.test(c)?'['+c+c.normalize('NFKC')+']':c).join('');
    const ionPattern=Array.from(charge,c=>'['+c+c.normalize('NFKC').replace('−','-')+']').join('');
    const ending=charge?'(?:\\^?'+ionPattern+'|\\^\\{'+ionPattern+'\\})':'';
    return new RegExp('^'+atomPattern+ending+'(?=$|[+-])','u');
  }
  function keyOf(answer,net){
    const sides=answer.split('→'),expected=new Map(),symbols=[];
    if(sides.length!==2)return null;
    for(const [i,side] of sides.entries()){
      for(const part of side.trim().split(/\s+\+\s+/)){
        const match=part.match(/^([1-9]\d{0,3})?(e|(?:[A-Z][a-z]?[₀-₉]*)+)([⁰¹²³⁴⁵⁶⁷⁸⁹]*[⁺⁻])?$/u);
        if(!match)return null;
        const [,n,body,charge='']=match,id=body+charge;
        if(expected.has(id)||(body==='e'&&id!==electron))return null;
        expected.set(id,(i===0?-1:1)*Number(n||1));
        symbols.push({id,match:spelling(body,charge)});
      }
    }
    symbols.sort((a,b)=>b.id.length-a.id.length);
    return expected.has(electron)!==net?{expected,symbols}:null;
  }

  // A code describes one isolated pattern in the written work. When multiple things
  // disagree, still give a hint, but leave the diagnostic field absent.
  function evidence(expected,actual){
    const ids=[...expected.keys()];
    const primary=ids.filter(id=>!supplements.has(id)&&id!==electron);
    if(primary.length===0)return;
    // If only a metal atom/ion pair is interchanged, all other terms (including
    // electrons) must still point in the correct direction with the right scale.
    const flipped=ids.filter(id=>actual.get(id)*expected.get(id)<0);
    if(flipped.length===2&&ids.length>2){
      const metal=flipped.find(id=>/^[A-Z][a-z]?$/.test(id));
      const ion=flipped.find(id=>id!==metal);
      if(metal&&ion&&ion.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]*⁺$/u,'')===metal&&
         expected.get(metal)===-expected.get(ion)){
        const k=-actual.get(metal)/expected.get(metal);
        if(Number.isInteger(k)&&ids.every(id=>actual.get(id)===k*expected.get(id)*(flipped.includes(id)?-1:1)))return 'species';
      }
    }
    const scale=actual.get(primary[0])/expected.get(primary[0]);
    if(!Number.isInteger(scale)||scale<1)return;
    const different=ids.filter(id=>actual.get(id)!==scale*expected.get(id));
    if(different.length===1&&different[0]===electron){
      const count=expected.get(electron)*scale;
      if(actual.get(electron)===-count)return 'direction';
      if(actual.get(electron)*2===count&&Math.abs(expected.get(electron))%2===0&&
         primary.some(id=>doubleCenters.has(id)))return 'atoms';
    }
    if(different.length&&different.every(id=>supplements.has(id))){
      // A lone mistyped numerical coefficient is too ambiguous to classify.
      if(different.length>1||different.some(id=>!actual.has(id)||flipped.includes(id)))return 'hydrogen';
    }
  }
  function grade(answer,raw,net){
    const name=net?'总反应式':'半反应';
    if(typeof raw!=='string'||!raw.trim())return wrong('请先写出这个'+name+'。');
    if(typeof answer!=='string'||answer.length>lengthLimit||raw.length>lengthLimit)return wrong('每个空只写一条'+name+'，去掉说明文字再试。');
    const key=keyOf(answer,net);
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
        if(net&&rest.startsWith('e'))return wrong('总反应中还有电子。先让得失电子数相等，再把两边的电子约去。');
        const symbol=symbols.find(s=>s.match.test(rest));
        if(!symbol)return wrong(notation+(net?'':'电子要写成 e⁻，键盘可输入 e-。'));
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
    const code=evidence(expected,actual);
    if(code==='species')return wrong('区分金属单质和它的离子。反应开始时哪一种在溶液里，哪一种是金属？',code);
    if(code==='atoms')return wrong('再数一数变价的原子。先看一个原子得失几个电子，再看有几个这样的原子。',code);
    if(!net){
      if(!actual.has(electron))return wrong('半反应要写出转移的电子。先想这一步是失电子还是得电子。');
      if(actual.get(electron)*expected.get(electron)<0)return wrong('检查电子写在哪一侧。像锌一样放出电子，还是像铜离子一样接收电子？',code);
    }
    for(const [id,n] of expected){
      if(!actual.has(id)){
        if(id==='H₂O')return wrong('比较两边的氧原子数，看看用什么微粒补齐。',code);
        if(id==='H⁺'||id==='OH⁻')return wrong('比较两边的氢原子数，再看题目给出的酸碱条件。',code);
        return wrong('沿着变价元素找一遍，它在反应前后分别以什么微粒存在？');
      }
      if(actual.get(id)*n<0)return wrong('核对转化方向。反应开始时存在的微粒应该在哪一边？',code);
    }
    // Compare ratios exactly, tolerating a uniform positive integer multiplier.
    const [base,n0]=[...expected].find(([id])=>id!==electron&&!supplements.has(id))||[...expected][0];
    const scale=actual.get(base)/n0;
    for(const [id,n] of expected){
      if(id!==electron&&actual.get(id)*n0!==actual.get(base)*n){
        if(supplements.has(id))return wrong('重新数两边的氧、氢原子，每个下标都要乘前面的系数。',code);
        return wrong(net?'比较两边各元素的原子数和总电荷。每条半反应里的所有系数都要一起乘。':'检查原子守恒。每种原子的总数都等于系数乘以下标后再求和。');
      }
    }
    if(!net&&actual.get(electron)*n0!==actual.get(base)*expected.get(electron))return wrong('检查电子数。每个电子带一个单位负电荷，算一算等号两边的总电荷。');
    return Number.isInteger(scale)?{ok:true,hint:''}:wrong('请用整数系数表示这条'+name+'。');
  }
  const check=(answer,raw)=>grade(answer,raw,false);
  const checkNet=(answer,raw)=>grade(answer,raw,true);
  globalThis.ChemEquation={check,checkNet,matches:(answer,raw)=>check(answer,raw).ok,matchesNet:(answer,raw)=>checkNet(answer,raw).ok};
})();
