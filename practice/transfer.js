// Values in the ID identify the precise variant so a bookmarked problem can be reproduced.
(() => {
  'use strict';
  const pick = (rng, xs) => xs[Math.floor(rng() * xs.length)];
  const fmt = n => String(+n.toFixed(8));
  const exponent = n => Array.from(String(n), d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('');
  function tiny(n, k) {
    while (n >= 10) { n /= 10; k--; }
    return fmt(n) + '×10⁻' + exponent(k);
  }
  function num(label, value, unit, hint, decimals) {
    const answer = decimals == null ? fmt(value) : value.toFixed(decimals);
    const field = {label, answer, mode:'number', hint};
    if (unit) field.unit = unit;
    if (decimals != null) field.tolerance = 0.5 * 10 ** (-decimals);
    return field;
  }
  function choose(label, answer, options, hint) {
    return {label, answer, options, hint};
  }
  function question(key, title, stem, fields, hint, steps, lesson='01') {
    return {id:key.join('-'), topic:key[0], title, stem, fields, hint, steps, lesson};
  }
  const model = '温度不变，按浓度计算，忽略副反应。';
  function compare(value, threshold) {
    const options = ['低于饱和', '恰好饱和', '将有沉淀析出'];
    const index = value < threshold ? 0 : value === threshold ? 1 : 2;
    return choose('此刻的判断', options[index], options, '比较离子积 Q 和溶度积。相等时恰好饱和，超过时才会有沉淀析出。');
  }

  const ksp = [
    rng => {
      const a=pick(rng,[2,3,6]), b=pick(rng,[1,3,6,9,12]);
      const q=a*b/10, decision=compare(q,1.8);
      return question(['ksp','ion',a,b], '离子积到达临界值了吗？',
        '某溶液中尚无固体。此时 c(Ag⁺) = '+a+'×10⁻⁵ mol/L，c(Cl⁻) = '+tiny(b,6)+' mol/L。已知 Ksp(AgCl) = 1.8×10⁻¹⁰。'+model,
        [num('Q 写成多少个 10⁻¹⁰？',q,'×10⁻¹⁰','先相乘，再把 10⁻¹¹ 改写成 10⁻¹⁰，前面的数也要变。'),decision],
        'AgCl 每溶解 1 mol 会产生几摩尔 Ag⁺ 和 Cl⁻？用这两个数确定指数。',
        ['AgCl(s) ⇌ Ag⁺ + Cl⁻，所以 Q = c(Ag⁺) × c(Cl⁻)。',
         'Q = '+a+' × '+b+' × 10⁻¹¹ = '+fmt(q)+'×10⁻¹⁰。',
         '同用 10⁻¹⁰ 表示时，比较 '+fmt(q)+' 和 1.8 即可判断，'+decision.answer+'。']);
    },
    rng => {
      const a=pick(rng,[1,2,4]), b=pick(rng,[1,2,3,4]);
      const q=a*b/4, decision=compare(q,1);
      return question(['ksp','mix',a,b], '两杯溶液刚混合',
        '将 50 mL '+a+'×10⁻⁵ mol/L 的 BaCl₂ 与 50 mL '+b+'×10⁻⁵ mol/L 的 Na₂SO₄ 混合。体积可加，Ksp(BaSO₄) = 1.0×10⁻¹⁰。'+model+'请用混合后、沉淀析出前的浓度判断。',
        [num('混合瞬间的 Q',q,'×10⁻¹⁰','混合使两种离子各自被稀释，两个浓度都要重新计算。'),decision],
        '每份溶质的物质的量没变，但它们现在分布在多少毫升溶液中？',
        ['总体积为 100 mL。每种离子的浓度都要乘 50/100。',
         'c(Ba²⁺) = '+fmt(a/2)+'×10⁻⁵ mol/L，c(SO₄²⁻) = '+fmt(b/2)+'×10⁻⁵ mol/L。',
         'Q = c(Ba²⁺) × c(SO₄²⁻) = '+fmt(q)+'×10⁻¹⁰。与 1.0×10⁻¹⁰ 比较，'+decision.answer+'。']);
    },
    rng => {
      const s=pick(rng,[1,1.5,2,2.5,3]);
      return question(['ksp','sol',s], '每溶解一份，释放几份离子？',
        '假想盐 MX₂ 在纯水中达到饱和，仍有固体剩余。MX₂(s) ⇌ M²⁺ + 2X⁻，Ksp = '+tiny(4*s**3,12)+'。'+model,
        [num('MX₂ 的摩尔溶解度 s',s,'×10⁻⁴ mol/L','设 c(M²⁺) = s。先把 c(X⁻) 用 s 表示，再列出溶度积表达式。'),
         num('平衡时 c(X⁻)',2*s,'×10⁻⁴ mol/L','每溶解 1 mol MX₂，溶液中增加 2 mol X⁻。')],
        '先分清盐溶解了多少和离子生成了多少。',
        ['由化学计量数，c(M²⁺) = s，c(X⁻) = 2s。',
         'Ksp = c(M²⁺) × c²(X⁻) = s × (2s)² = 4s³。',
         's = ∛(Ksp / 4) = '+fmt(s)+'×10⁻⁴ mol/L。故 c(X⁻) = '+fmt(2*s)+'×10⁻⁴ mol/L。']);
    },
    rng => {
      const a=pick(rng,[1,2,3,4]), b=pick(rng,[1,2,3,4]);
      const x=pick(rng,[1,2,5]), y=pick(rng,[1,2,5]);
      const first=a<b?'AX':a>b?'A₂Y':'同时开始';
      return question(['ksp','order',a,b,x,y], '哪种沉淀先出现？',
        '向含 X⁻ 和 Y²⁻ 的溶液中逐渐加入 A⁺，忽略体积变化。原溶液中 c(X⁻) = '+x+'×10⁻³ mol/L，c(Y²⁻) = '+y+'×10⁻³ mol/L。\n假想盐的 Ksp(AX) = '+tiny(a*x,9)+'，Ksp(A₂Y) = '+tiny(b*b*y,15)+'。'+model+'分别按原始阴离子浓度计算。',
        [num('AX 开始沉淀时所需的 c(A⁺)',a,'×10⁻⁶ mol/L','临界点满足 c(A⁺) × c(X⁻) = Ksp(AX)。'),
         num('A₂Y 开始沉淀时所需的 c(A⁺)',b,'×10⁻⁶ mol/L','A₂Y 的表达式中 c(A⁺) 有平方，反求浓度要开平方。'),
         choose('最先开始沉淀的盐',first,['AX','A₂Y','同时开始'],'从零逐渐增大 c(A⁺)，哪个门槛先到？')],
        '把两种盐的临界条件都换算成同一个量，即游离 A⁺ 的浓度。',
        ['AX 的临界 c(A⁺) = Ksp(AX) / c(X⁻) = '+a+'×10⁻⁶ mol/L。',
         'A₂Y 的临界 c(A⁺) = √[Ksp(A₂Y) / c(Y²⁻)] = '+b+'×10⁻⁶ mol/L。',
         a===b?'两者的临界浓度相同，按题设同时开始沉淀。':first+' 所需的游离 A⁺ 浓度较低，先达到沉淀条件。']);
    },
    rng => {
      const f=pick(rng,[1,2,4,5]);
      const ca=40/(f*f);
      return question(['ksp','common',f], '氟离子浓度翻倍以后',
        '两份溶液中均有过量 CaF₂ 固体，Ksp(CaF₂) = 4.0×10⁻¹¹。平衡时甲的 c(F⁻) = '+f+'×10⁻³ mol/L，乙的 c(F⁻) 是甲的 2 倍。'+model,
        [num('甲的 c(Ca²⁺)',ca,'×10⁻⁶ mol/L','把 c(F⁻) 连同它的 10 的幂一起平方，再用 Ksp 相除。'),
         num('乙的 c(Ca²⁺)',ca/4,'×10⁻⁶ mol/L','F⁻ 的浓度在 Ksp 中的指数是多少？')],
        '两杯中固体都有剩余，所以都可以使用同一个溶度积。',
        ['CaF₂(s) ⇌ Ca²⁺ + 2F⁻。固定温度时，Ksp = c(Ca²⁺) × c²(F⁻)。',
         '甲中 c(Ca²⁺) = 4.0×10⁻¹¹ / ('+f+'×10⁻³)² = '+fmt(ca)+'×10⁻⁶ mol/L。',
         '乙中 c(F⁻) 翻倍，平方增至 4 倍。故乙中 c(Ca²⁺) 降到甲的 1/4，即 '+fmt(ca/4)+'×10⁻⁶ mol/L。']);
    },
    rng => {
      const a=pick(rng,[1,2,4,5]), b=pick(rng,[1,2,4,5]), k=100*a/b;
      return question(['ksp','replace',a,b], '把沉淀转化反应倒过来',
        '假想盐 AX、AY 均由一价离子构成。Ksp(AX) = '+a+'×10⁻⁸，Ksp(AY) = '+b+'×10⁻¹⁰。'+model+'\n正向反应为 AX(s) + Y⁻ ⇌ AY(s) + X⁻。',
        [num('正向反应的平衡常数 K',k,'','让 AX 溶解，AY 析出。第二个过程的平衡常数是其溶度积的倒数。'),
         num('反向反应的平衡常数',1/k,'','把正向反应的平衡常数取倒数。')],
        '分别写出两种盐的溶解平衡，用相除消去 c(A⁺)。',
        ['正向平衡常数 K = c(X⁻) / c(Y⁻)。两个纯固体不写入表达式。',
         'K = Ksp(AX) / Ksp(AY) = ('+a+' / '+b+') × 10² = '+fmt(k)+'。',
         '反向的分子和分母互换，K逆 = 1 / '+fmt(k)+' = '+fmt(1/k)+'。']);
    },
    rng => {
      const p=pick(rng,[6,7,8,9]);
      return question(['ksp','ph',p], '开始沉淀和沉淀完全相隔多远？',
        '25 ℃，某假想离子 M²⁺ 的初始浓度为 10⁻² mol/L。逐渐加碱，忽略体积变化，Ksp[M(OH)₂] = 10⁻'+exponent(30-2*p)+'，Kw = 10⁻¹⁴。只考虑氢氧化物沉淀和水的电离。规定 c(M²⁺) ≤ 10⁻⁶ mol/L 为沉淀完全。',
        [num('开始沉淀的临界 pH',p,'','刚开始时 c(M²⁺) 仍按初始浓度代入。先求出 c(OH⁻)。'),
         num('刚好沉淀完全时的 pH',p+2,'','将目标浓度代入同一个溶度积表达式，注意 OH⁻ 的指数。')],
        '25 ℃ 时先由 c(OH⁻) 求 pOH，再用 pH + pOH = 14。',
        ['Ksp = c(M²⁺) × c²(OH⁻)，故 c(OH⁻) = √[Ksp / c(M²⁺)]。',
         '刚开始时 c(OH⁻) = 10⁻'+exponent(14-p)+' mol/L，pH = 14 − '+(14-p)+' = '+p+'。',
         '完全沉淀的临界浓度降至初始的万分之一，c(OH⁻) 升到原来的 100 倍，pH 升高 2，达到 '+(p+2)+'。']);
    }
  ];

  const transfer = [
    rng => {
      const u=pick(rng,[120,140,160,180]), e=pick(rng,[0,1,2]), j=e===2?0:pick(rng,[2,4,6]);
      const used=u/100, real=3-used, loss=j/100, measured=(300-u+[-j,j,0][e])/100;
      const percent=(300-Math.round(measured*100))/2;
      const action=[
        '溶样时挥发损失了 '+fmt(loss)+' mmol HCl。',
        '碱式滴定管尖嘴中原有 '+fmt(j/10)+' mL 气泡，滴定后消失。',
        '滴定前往锥形瓶中加了 5 mL 蒸馏水。'
      ][e];
      const reason=[
        '挥发后实际剩余 HCl 为 '+fmt(real)+' − '+fmt(loss)+' = '+fmt(measured)+' mmol，滴定测得的就是这部分。',
        '填充尖嘴的碱液计入了体积读数，未进入锥形瓶。多算的 NaOH 为 0.100 × '+fmt(j/10)+' = '+fmt(loss)+' mmol，算出的剩余酸为 '+fmt(measured)+' mmol。',
        '蒸馏水只稀释溶液，剩余 HCl 的物质的量仍为 '+fmt(measured)+' mmol。'
      ][e];
      const biases=['偏大','偏小','不变'];
      return question(['transfer','acid',u,e,j], '返滴定测得了哪一部分盐酸？',
        '取 0.100 g 样品，加入 3.00 mmol HCl。只有 CaCO₃ 消耗盐酸，完全反应实际消耗 '+fmt(used)+' mmol HCl。CO₂ 已除尽，用 0.100 mol/L NaOH 滴定余酸。\n'+action+' 其他操作均正确，计算时按投入 3.00 mmol HCl 处理。M(CaCO₃) = 100 g/mol。',
        [num('由 NaOH 记录体积算出的剩余 HCl',measured,'mmol','先算没有误差时应剩多少酸，再判断题中操作怎样影响滴定读数。'),
         num('算出的 CaCO₃ 质量分数',percent,'%','先用 3.00 减去算出的剩余酸量，再按 2 mol HCl 对应 1 mol CaCO₃ 换算。'),
         choose('测得的质量分数相对真实值',biases[e],biases,'比较按读数推算的耗酸量和题目给出的实际反应耗酸量。')],
        '把“与样品反应的酸”和“用 NaOH 滴定的酸”分开记录。',
        ['没有误差时剩余 HCl 为 3.00 − '+fmt(used)+' = '+fmt(real)+' mmol。',reason,
         '推算 CaCO₃ 的量为 (3.00 − '+fmt(measured)+') / 2 = '+fmt(percent/100)+' mmol。1 mmol CaCO₃ 的质量为 0.100 g，故测得质量分数为 '+percent+'%。',
         '真实质量分数为 '+fmt(used/2)+' × 100% = '+u/2+'%。测定结果'+biases[e]+'。'],'12');
    },
    rng => {
      const v=pick(rng,[0.5,1,1.5,2,2.5]), n=pick(rng,[1,1.5,2,2.5]);
      const used=2*(n-0.01*v), free=Math.sqrt(7)*v, mass=(used+free)*0.042;
      return question(['transfer','fluoride',v,n], '沉淀剂还要留在水里吗？',
        v+' L 水中原有 '+n+' mmol Mg²⁺，无 F⁻。加入 NaF 固体，直到平衡时 c(Mg²⁺) 恰为 1.00×10⁻⁵ mol/L。Ksp(MgF₂) = 7.00×10⁻¹¹，M(NaF) = 42.0 g/mol。忽略体积变化和副反应。各空保留三位小数，计算时保留中间精度。',
        [num('进入沉淀的 F⁻',used,'mmol','先从原有 Mg²⁺ 中扣掉仍在水中的部分，再按 MgF₂ 的组成换算。',3),
         num('仍留在溶液中的游离 F⁻',free,'mmol','由 Ksp 算出 F⁻ 的浓度后，还要乘以水样体积。',3),
         num('加入的 NaF 质量',mass,'g','把两份 F⁻ 相加，每 1 mmol NaF 提供 1 mmol F⁻。',3)],
        '在纸上分两栏写出沉淀中的 F⁻ 和溶液中的 F⁻。',
        ['剩余 Mg²⁺ 为 0.0100 × '+v+' mmol，因此沉淀消耗 F⁻ 为 2 × ('+n+' − 0.0100 × '+v+') = '+used.toFixed(3)+' mmol。',
         '由 Ksp = c(Mg²⁺) × c²(F⁻)，得 c(F⁻) = √7 mmol/L，水中尚有 '+v+' × √7 ≈ '+free.toFixed(3)+' mmol F⁻。',
         'm(NaF) = ('+used.toFixed(3)+' + '+v+' × √7) × 0.0420 g ≈ '+mass.toFixed(3)+' g。']);
    },
    rng => {
      const v=pick(rng,[1,2,4]), t=pick(rng,[2,4,5]), d=pick(rng,[2,4,6,8]), o=pick(rng,[10,20]);
      const rate=d/(2*v*t), pct=50*d/o;
      return question(['transfer','rate',v,t,d,o], '用没有直接给出的物质算速率',
        '在 '+v+' L 恒容容器中发生 2SO₂ + O₂ ⇌ 2SO₃。初始有 16 mmol SO₂ 和 '+o+' mmol O₂，无 SO₃。前 '+t+' min 内 SO₂ 的物质的量净减少 '+d+' mmol。以下两问都针对 O₂。',
        [num('这段时间内 O₂ 的平均消耗速率',rate,'mmol/(L·min)','先把 SO₂ 的减少量换算成 O₂ 的减少量，再除以体积和时间。'),
         num('第 '+t+' min 末 O₂ 的转化率',pct,'%','分子和分母都对应 O₂，分母是初始投入的 O₂。')],
        '圈出所求物质。用方程式的系数比换算变化量。',
        ['每净消耗 2 mmol SO₂，就净消耗 1 mmol O₂。故 O₂ 净消耗量为 '+d+' / 2 = '+d/2+' mmol。',
         'v(O₂) = '+d/2+' / ('+v+' × '+t+') = '+fmt(rate)+' mmol/(L·min)。',
         'O₂ 转化率 = ('+d/2+' / '+o+') × 100% = '+pct+'%。'],'18');
    },
    rng => {
      const t=pick(rng,[2,3,4,5]), k=pick(rng,[1,2,3,4]);
      return question(['transfer','curves',t,k], '交点与水平段',
        '恒温恒容的密闭体系中只发生 A(g) ⇌ B(g)。初始 A、B 分别为 '+3*k+' mol、'+k+' mol。物质的量随时间变化的两条曲线在第 '+t+' min 相交，此时 A 仍在减少，B 仍在增加。两条曲线从第 '+2*t+' min 起持续水平。',
        [choose('仅凭交点能否认定已达平衡？','不能',['能','不能'],'交点比较的是两个物质的量。平衡要求正逆反应速率相等。'),
         num('按图判断，开始保持平衡的时刻',2*t,'min','找两条曲线都开始持续水平的时刻。'),
         num('曲线相交时的 n(B)',2*k,'mol','先求 A 和 B 的总物质的量。两者按 1∶1 相互转化，总量有没有变？')],
        '先看纵坐标，再看曲线斜率。它们回答的是两个不同的问题。',
        ['交点只说明 n(A) = n(B)。此时两种物质的量仍在变化，正逆反应速率不相等。',
         '从第 '+2*t+' min 起两条曲线持续水平，说明两种物质的净变化速率为零，已达到动态平衡。',
         '该反应前后气体总物质的量不变。交点处 n(B) = ('+3*k+' + '+k+') / 2 = '+2*k+' mol。'],'19');
    },
    rng => {
      const i=pick(rng,[0,1,2]), j=(i+pick(rng,[1,2]))%3, k=pick(rng,[80,90]);
      const ions=['甲','乙','丙'];
      const data=ions.map((name,a)=>a===i?[40,30]:a===j?[1,(100-k)/100]:[6,3]);
      const rows=data.map(([before,after],a)=>ions[a]+'　'+before+' → '+after).join('\n');
      return question(['transfer','removal',i,j,k], '哪种离子去除得最多？',
        '处理同一份废水前后，水样体积不变。三种离子的质量浓度如下，单位均为 mg/L。\n处理前 → 处理后\n'+rows,
        [choose('每升水去除质量最大的离子',ions[i],ions,'对同一种离子，用处理前的数减去处理后的数。'),
         choose('去除率最高的离子',ions[j],ions,'各自的减少量还要分别除以各自的初始量。'),
         num('三者中最高的去除率',k,'%','把最大的去除比例写成百分数。')],
        '先列“每升减少多少”，再列“减少量占原来的多少”。',
        [data.map(([a,b],ix)=>ions[ix]+'减少 '+fmt(a-b)+' mg/L').join('，')+'。所以每升去除质量最大的是'+ions[i]+'。',
         '去除率 = (处理前浓度 − 处理后浓度) / 处理前浓度 × 100%。',
         data.map(([a,b],ix)=>ions[ix]+'为 '+fmt(100*(a-b)/a)+'%').join('，')+'。因此最高的是'+ions[j]+'，为 '+k+'%。'],'01');
    },
    rng => {
      const a=pick(rng,[2,3,4]), b=pick(rng,[2,3,4]), d=pick(rng,[0.5,1,1.5]);
      return question(['transfer','ratio',a,b,d], '投料比和变化量之比',
        '恒温恒容的密闭容器中只发生 CH₄ + CO₂ ⇌ 2CO + 2H₂。初始投入 '+a+' mol CH₄、'+b+' mol CO₂。某时刻 CH₄ 已净消耗 '+d+' mol。若继续观察一段时间，两种反应物都尚有剩余。',
        [num('该时刻剩余的 CH₄',a-d,'mol','用投入的甲烷减去净消耗的甲烷。'),
         num('该时刻剩余的 CO₂',b-d,'mol','两种反应物的净消耗量之比由化学计量数决定。'),
         choose('仅凭 n(CH₄) / n(CO₂) 随时间保持不变，能否判定平衡？',a===b?'不能':'能',['能','不能'],'再假设两者各净消耗 0.1 mol，看比值会不会改变。')],
        '用 x 表示甲烷的净消耗量，写出两种反应物的剩余量。',
        ['反应物的化学计量数同为 1，每净消耗 '+d+' mol CH₄ 就净消耗 '+d+' mol CO₂。',
         '两者分别剩余 '+(a-d)+' mol 和 '+(b-d)+' mol。净消耗 x mol 时，比值为 ('+a+' − x) / ('+b+' − x)。',
         a===b?'分子和分母相同，反应尚未平衡时比值也恒为 1，不能据此判定。':'两者的差固定且不为零。比值可写为 1 + ('+a+' − '+b+') / ('+b+' − x)。只要 x 改变，比值就改变，因此比值持续不变可以判定平衡。'],'19');
    }
  ];

  globalThis.ChemTransfer = {
    ksp: rng => pick(rng,ksp)(rng),
    transfer: rng => pick(rng,transfer)(rng)
  };
})();
