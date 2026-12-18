// Each factory takes a deterministic random source. All answers follow the stated classroom model.
(() => {
  'use strict';
  const pick = (rng, xs) => xs[Math.floor(rng() * xs.length)];
  const fmt = n => String(+n.toFixed(8));
  const num = (label, n, unit, hint, precision) => {
    const answer = precision == null ? fmt(n) : n.toFixed(precision);
    const f = {label, mode:'number', answer, hint};
    if (unit) f.unit = unit;
    if (precision != null) f.tolerance = 0.5 * 10 ** -precision;
    return f;
  };
  const bias = (label, answer, hint) => ({label, answer, hint, options:['偏大','偏小','不变']});
  const make = (topic,lesson) => (key,title,stem,fields,hint,steps) =>
    ({id:[topic,...key].join('-'),topic,title,stem,fields,hint,steps,lesson});
  const titrate = make('titration','12');
  const apply = make('application','01');
  const neutral = '沿用高中计量模型，正常终点与恰好完全反应的时刻一致。';
  const back = '样品中只有 CaCO₃ 与盐酸反应，盐酸始终过量，反应完全后除尽 CO₂。';
  const link = '每 1 mol CaCO₃ 消耗 2 mol HCl，余下的 HCl 与 NaOH 按 1∶1 反应。';
  const model = '忽略体积变化及副反应，按浓度近似计算。';

  // sign refers to the recorded NaOH volume relative to an error-free titration.
  const directCases = [
    ['滴定前尖嘴有气泡，滴定后气泡消失。',1,'一部分碱液填入尖嘴，计入读数却没有进入锥形瓶。'],
    ['盛碱的滴定管中残留蒸馏水，未经 NaOH 标准液润洗就装液。',1,'实际碱液浓度变低，中和同量的酸需要更多碱液。计算中仍使用标称浓度。'],
    ['加入待测盐酸前，锥形瓶内留有少量蒸馏水。',0,'锥形瓶内的水稀释了盐酸，待测 HCl 的物质的量不变。'],
    ['移取待测盐酸的移液管内有蒸馏水残留，未经待测液润洗就量取。',-1,'移液管内的水稀释了待测液，同体积中实际带入的 HCl 变少。'],
    ['第一次到达终点后又多滴了几滴碱液才读数。',1,'终点后加入的碱液也计入了读数，超过了中和所需的实际体积。']
  ];
  const backCases = [
    ['溶样加热过久，少量 HCl 挥发。',-1,'与样品反应的酸量不变，另有一部分 HCl 挥发，留给 NaOH 的酸更少。'],
    directCases[0],
    ['量取盐酸的滴定管内残留蒸馏水，未经盐酸标准液润洗就装液。',-1,'量取体积不变，但实际投入的 HCl 减少。样品完全反应后，剩余 HCl 也减少。'],
    directCases[1],
    ['返滴定前向锥形瓶中加入少量蒸馏水。',0,'加水只改变浓度，剩余 HCl 的物质的量不变，所需碱液体积不变。']
  ];
  const direction = n => n>0?'偏大':n<0?'偏小':'不变';
  const titration = [
    rng => {
      const i=pick(rng,[15,35,60,85,120]), v=pick(rng,[1860,2090,2230,2340,2480]);
      const start=(i/100).toFixed(2), end=((i+v)/100).toFixed(2), vol=(v/100).toFixed(2);
      const c=0.1000*(v/100)/25;
      return titrate(['reading',i,v],'刻度差与滴定体积',
        '用 0.1000 mol/L NaOH 标准液滴定 25.00 mL 盐酸，滴定管初读数为 '+start+' mL，终读数为 '+end+' mL。'+neutral+'体积与浓度分别保留两位、四位小数。',
        [num('消耗的 NaOH 溶液体积',v/100,'mL','滴定管的零刻度在上方。消耗体积等于终读数减初读数。',2),
         num('待测盐酸的浓度',c,'mol/L','先写 c(HCl)V(HCl) = c(NaOH)V(NaOH)，再找对应体积。',4)],
        '先分别标注哪一个是滴定管读数、哪一个是量取的样品体积。',
        ['滴定体积为 '+end+' − '+start+' = '+vol+' mL。',
         'HCl 与 NaOH 恰好中和时，二者的物质的量相等。',
         'c(HCl) = 0.1000 × '+vol+' / 25.00 ≈ '+c.toFixed(4)+' mol/L。']);
    },
    rng => {
      const v=pick(rng,[12,16,18,20,24,25]), c=pick(rng,[0.080,0.100,0.120,0.200]);
      const base=v*c, acid=base/2;
      return titrate(['sulfur',v,c],'一个硫酸分子能中和多少碱？',
        '取 20.00 mL 稀硫酸，用 '+c.toFixed(3)+' mol/L NaOH 标准液滴定。恰好完全中和生成 Na₂SO₄ 时，消耗碱液 '+v+'.00 mL。最后一空保留四位小数。',
        [num('加入的 NaOH',base,'mmol','浓度使用 mol/L、体积使用 mL 时，两者数值相乘得到 mmol 数。'),
         num('原样品中的 H₂SO₄',acid,'mmol','先配平 H₂SO₄ 与 NaOH 完全中和的反应方程式。'),
         num('原稀硫酸的浓度',acid/20,'mol/L','用 H₂SO₄ 的物质的量除以原稀硫酸的体积。',4)],
        '酸的种类变了。写出生成正盐的反应，检查 NaOH 的系数。',
        ['n(NaOH) = '+c.toFixed(3)+' × '+v+' = '+fmt(base)+' mmol。',
         'H₂SO₄ + 2NaOH → Na₂SO₄ + 2H₂O，所以 n(H₂SO₄) = '+fmt(base)+' / 2 = '+fmt(acid)+' mmol。',
         'c(H₂SO₄) = '+fmt(acid)+' mmol / 20.00 mL = '+(acid/20).toFixed(4)+' mol/L。']);
    },
    rng => {
      const i=pick(rng,[0,1,2,3,4]), [action,sign,why]=directCases[i], result=direction(sign);
      return titrate(['rinse',i],'直接滴定中的误差',
        '用 NaOH 标准液直接滴定定量移取的盐酸。'+action+'其他操作正确，计算沿用 NaOH 标称浓度和待测液标称体积。'+neutral+'与无误差时相比，以下各量怎样变化？',
        [bias('按滴定管读数差记录的碱液体积',result,'先分清实际进入锥形瓶的碱量与滴定管上的体积读数差。'),
         bias('算出的原盐酸浓度',result,'直接滴定中，碱液体积位于待测浓度表达式的分子。')],
        '先指出误差出在哪件仪器里，再判断实际酸量、碱液浓度或体积读数是否受影响。',
        [why,'因此记录的碱液体积'+result+'。',
         'c(HCl) = c(NaOH) × V(NaOH) / V(HCl)。其余代入值固定，算出的盐酸浓度也'+result+'。']);
    },
    rng => {
      const a=pick(rng,[3.5,4,4.5]), v=pick(rng,[10,12,14,16,18,20]);
      const left=v/10, used=a-left, pct=used*25;
      return titrate(['sample',a,v],'从余酸倒推样品含量',
        '向 0.200 g 样品中加入 '+a+' mmol HCl。'+back+'用 0.100 mol/L NaOH 标准液滴定全部余酸，恰好消耗 '+v+'.00 mL。M(CaCO₃) = 100 g/mol。',
        [num('与样品反应后、滴定前的剩余 HCl',left,'mmol','NaOH 只与样品反应后剩下的 HCl 中和。'),
         num('被 CaCO₃ 消耗的 HCl',used,'mmol','从加入的总量中减去刚刚求出的余酸量。'),
         num('样品中 CaCO₃ 的质量分数',pct,'%','先按 2∶1 把耗酸量换成 CaCO₃ 的量，再乘摩尔质量并除以样品质量。')],
        '把盐酸总量分成两份。一份与碳酸钙反应，另一份用碱液测出。',
        [link,'滴定前余酸为 0.100 × '+v+' = '+fmt(left)+' mmol，故样品耗酸为 '+a+' − '+fmt(left)+' = '+fmt(used)+' mmol。',
         'm(CaCO₃) = '+fmt(used)+' / 2 × 0.100 g = '+fmt(used*0.05)+' g，质量分数为 '+fmt(used*0.05)+' / 0.200 × 100% = '+fmt(pct)+'%。']);
    },
    rng => {
      const i=pick(rng,[0,1,2,3,4]), [action,sign,why]=backCases[i];
      const reading=direction(sign), result=direction(-sign);
      return titrate(['error',i],'返滴定的三列误差表',
        '用已知体积的标准盐酸溶解含 CaCO₃ 的样品。'+back+'用 NaOH 标准液滴定全部余酸。\n'+action+'其他操作正确，按两种标准液的标称浓度计算。与无误差时相比，以下各量怎样变化？',
        [bias('滴定管记录的 NaOH 溶液体积',reading,'找到出问题的仪器。先比较要中和的酸量和每毫升碱液实际含有的 NaOH。'),
         bias('由上述体积算出的滴定前剩余 HCl 量',reading,'算出的余酸量等于 NaOH 标称浓度乘以记录体积。'),
         bias('最终算出的 CaCO₃ 质量分数',result,'总投入量按原值计算。被样品消耗的酸量需要用原值减去哪一部分？')],
        '按顺序写下记录体积、推算的余酸量、推算的样品耗酸量。',
        [why,'记录体积'+reading+'，乘以标称碱液浓度后，推算的余酸量'+reading+'。',
         '推算的样品耗酸量 = 标称投酸量 − 推算的余酸量。故样品耗酸量'+result+'，算出的 CaCO₃ 质量分数'+result+'。']);
    },
    rng => {
      const m=pick(rng,[20,25,50]), v=pick(rng,[2,3,4,5,6]);
      const portion=v/10, whole=portion*100/m, amount=(4-whole)/2;
      return titrate(['portion',v,m],'只取了一部分溶液',
        '向样品中加入 4.00 mmol HCl。'+back+'将反应后的溶液全部转移并定容至 100.0 mL，混匀后取 '+m+'.00 mL，用 0.100 mol/L NaOH 标准液滴定，恰好用去 '+v+'.00 mL。求原样品中 CaCO₃ 的物质的量。',
        [num('所取 '+m+'.00 mL 中的余酸',portion,'mmol','碱液只测出了移取的这一小份中的余酸。'),
         num('定容后 100.0 mL 中的余酸总量',whole,'mmol','溶液均匀，各份的余酸量与各自体积成正比。'),
         num('原样品中的 CaCO₃',amount,'mmol','先用总投酸量扣除全部余酸，再按反应系数换算。')],
        '把每个数值旁边的体积标出来。同一范围内的量才可以直接相减。',
        ['所取溶液中的余酸为 0.100 × '+v+' = '+fmt(portion)+' mmol。',
         '全部余酸为 '+fmt(portion)+' × 100 / '+m+' = '+fmt(whole)+' mmol。',
         '每 1 mol CaCO₃ 消耗 2 mol HCl，故 n(CaCO₃) = (4.00 − '+fmt(whole)+') / 2 = '+fmt(amount)+' mmol。']);
    }
  ];

  const application = [
    rng => {
      const v=pick(rng,[0.5,1,1.5,2]), n=pick(rng,[1,2,3]), f=pick(rng,[2,3,4]);
      const used=2*(n-0.01*v), total=used+f*v;
      return apply(['fluoride',v,n,f],'一批水样的除镁用量',
        v+' L 水样中有 '+n+' mmol Mg²⁺，起初不含 F⁻。加入 NaF 固体，使平衡 c(Mg²⁺) 恰为 1.00×10⁻⁵ mol/L。某温度下，题设 Ksp(MgF₂) = '+f*f+'×10⁻¹¹。M(NaF) = 42.0 g/mol。'+model,
        [num('平衡时 c(F⁻)',f,'mmol/L','先由 Ksp 求 c(F⁻)，再把 mol/L 换成 mmol/L。'),
         num('至少加入的 NaF 物质的量',total,'mmol','沉淀中与溶液中的 F⁻ 都来自 NaF。记得扣除余下的 Mg²⁺。'),
         num('相应 NaF 质量',total*42,'mg','1 mmol NaF 的质量为 42.0 mg。')],
        '先用 Ksp 找出每升水必须保留多少 F⁻，再追踪其余 F⁻ 的去向。',
        ['c(F⁻) = √[Ksp / c(Mg²⁺)] = '+f+'×10⁻³ mol/L = '+f+' mmol/L。',
         '进入 MgF₂ 的 F⁻ 为 2 × ('+n+' − 0.0100 × '+v+') = '+fmt(used)+' mmol。水中另有 '+f+' × '+v+' = '+fmt(f*v)+' mmol F⁻。',
         '所需 NaF 共 '+fmt(total)+' mmol。换成质量为 '+fmt(total)+' × 42.0 = '+fmt(total*42)+' mg。']);
    },
    rng => {
      const p=pick(rng,[3,3.5,4,4.5]), q=pick(rng,[6.5,7,7.5,8]);
      const rule='下限可取，上限不可取';
      return apply(['window',p,q],'保留目标离子的 pH 范围',
        '从含 M²⁺ 和 R³⁺ 的溶液中除去 R³⁺，并从滤液回收 M²⁺。随 pH 升高，R³⁺ 在 pH = '+p+' 时恰好达到完全沉淀标准，M²⁺ 在 pH = '+q+' 时开始沉淀。要求 R³⁺ 沉淀完全且 M²⁺ 尚未开始沉淀。只考虑两种氢氧化物的沉淀。',
        [num('允许范围的 pH 下限',p,'','除去杂质需达到哪一个标准？'),
         num('允许范围的 pH 上限',q,'','目标离子一旦析出，就可能随滤渣流失。'),
         {label:'两个端点能否取到？',answer:rule,options:['均可取',rule,'下限不可取，上限可取','均不可取'],hint:'分别代入端点，看是否满足“已完全”和“尚未开始”。'}],
        '先看要除去谁，再看要保留谁。分别列出不等式。',
        ['要让 R³⁺ 沉淀完全，pH ≥ '+p+'。下限处刚好达标。',
         '要让 M²⁺ 尚未开始沉淀，pH ＜ '+q+'。上限处已经开始沉淀。',
         '两项条件的交集为 '+p+' ≤ pH ＜ '+q+'。']);
    },
    rng => {
      const v=pick(rng,[2,5,10]), c=pick(rng,[4,6,8,10]), f=pick(rng,[5,10,15,20]);
      const used=(c-0.05)*v/50, free=f*0.001*v, mass=(used+free)*106;
      return apply(['outlet',v,c,f],'按出水限值计算最低用量',
        v+' L 废水中假想离子 M²⁺ 的质量浓度为 '+c+' mg/L，初始不含碳酸根。加入固体 Na₂CO₃ 生成 MCO₃，要求出水 M²⁺ 不超过 0.050 mg/L。\nM(M²⁺) = 50.0 g/mol，M(Na₂CO₃) = 106 g/mol，Ksp(MCO₃) = '+f+'×10⁻¹²。'+model+'最后一空保留两位小数。',
        [num('刚好达标时 c(M²⁺)',1,'×10⁻⁶ mol/L','先把 0.050 mg 换成克，再除以金属离子的摩尔质量。'),
         num('此时 c(CO₃²⁻)',f,'×10⁻⁶ mol/L','MCO₃ 中两种离子的系数均为 1。'),
         num('Na₂CO₃ 的最低用量',mass,'mg','先从处理前后的质量浓度差换算出沉淀的物质的量，还要加上溶液中保留的碳酸根。',2)],
        '用量最小时恰好达标。质量浓度和物质的量浓度要分开处理。',
        ['出水 c(M²⁺) = 0.050 × 10⁻³ / 50.0 = 1.00×10⁻⁶ mol/L。由 Ksp 得 c(CO₃²⁻) = '+f+'×10⁻⁶ mol/L。',
         '进入沉淀的 CO₃²⁻ 为 ('+c+' − 0.050) × '+v+' / 50.0 = '+fmt(used)+' mmol，液相另需 '+fmt(free)+' mmol。',
         'm(Na₂CO₃) = ('+fmt(used)+' + '+fmt(free)+') × 106 mg ≈ '+mass.toFixed(2)+' mg。']);
    },
    rng => {
      const i=pick(rng,[5,8,10,20]), j=pick(rng,[1,2,3]);
      const retained=i-j, rate=retained*100/i;
      return apply(['yield',i,j],'除杂率高，回收率也高吗？',
        '某水样中含目标金属 M 共 '+i+' mmol，杂质金属 R 共 2.00 mmol。加碱使部分金属离子沉淀后过滤，滤渣中含 M 共 '+j+' mmol，滤液中含 R 共 0.100 mmol。只从滤液中回收 M，忽略其他损失。',
        [num('滤液中 M 的物质的量',retained,'mmol','先找出 M 的总量，再扣掉随滤渣带走的部分。'),
         num('M 的回收率',rate,'%','用滤液中的 M 除以最初投入的 M。'),
         num('R 的去除率',95,'%','题目给的是残留的 R，去除率的分子是已被除去的 R。')],
        '把 M 和 R 分成两行，每行都列出加入量、滤渣中的量、滤液中的量。',
        ['M 留在滤液中的量为 '+i+' − '+j+' = '+retained+' mmol。',
         'M 的回收率为 '+retained+' / '+i+' × 100% = '+fmt(rate)+'%。',
         'R 已去除 2.00 − 0.100 = 1.90 mmol，去除率为 1.90 / 2.00 × 100% = 95%。']);
    },
    rng => {
      const i=pick(rng,[1,2,3,4,5]), r=pick(rng,[0,1]);
      const ratio=r?i/1.8:1.8/i;
      const target=r?'c(NH₃·H₂O) / c(NH₄⁺)':'c(NH₄⁺) / c(NH₃·H₂O)';
      return apply(['buffer',i,r],'用氨水沉淀金属离子',
        '向含 M²⁺ 的废液中加氨水，M(OH)₂ 固体与溶液达到平衡。此时 c(M²⁺) = 1.00×10⁻⁵ mol/L，Ksp[M(OH)₂] = '+i*i+'×10⁻¹⁵，Kb(NH₃·H₂O) = 1.8×10⁻⁵。忽略络合等副反应。第二空保留两位小数。',
        [num('平衡时 c(OH⁻)',i,'×10⁻⁵ mol/L','先写出 M(OH)₂ 的溶度积表达式。不要忘记开平方。'),
         num('求 '+target,ratio,'','先列出 Kb 的表达式，再确认所求比值的分子和分母。',2)],
        '同一份溶液中的两条平衡共用一个 c(OH⁻)。',
        ['由 Ksp = c(M²⁺) × c²(OH⁻)，得 c(OH⁻) = '+i+'×10⁻⁵ mol/L。',
         'Kb = c(NH₄⁺) × c(OH⁻) / c(NH₃·H₂O)。',
         target+' = '+(r?'c(OH⁻) / Kb':'Kb / c(OH⁻)')+' ≈ '+ratio.toFixed(2)+'。']);
    }
  ];

  globalThis.ChemTitration = {
    titration: rng => pick(rng,titration)(rng),
    application: rng => pick(rng,application)(rng)
  };
})();
