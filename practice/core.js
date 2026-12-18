// Chem is Try · 题目只依赖传入的随机数函数。相同的题目 ID 对应相同的数值与正确答案。
(() => {
  'use strict';
  const pick = (rng, pool) => pool[Math.floor(rng() * pool.length)];
  const decimal = n => String(+n.toFixed(7));
  const numeric = (label, value, hint, unit = '') =>
    ({label, answer:decimal(value), mode:'number', unit, hint});
  const choose = (label, answer, wrong, hint) =>
    ({label, answer, options:[answer, ...wrong], hint});
  const trend = (label, answer, hint) =>
    ({label, answer, options:['增大','减小','不变'], hint});
  const make = (topic, lesson) => (name, title, stem, fields, hint, steps) =>
    ({id:topic+'-'+name, topic, title, stem, fields, hint, steps, lesson});
  const red = make('redox', '00');
  const balance = make('conservation', '10');
  const ion = make('ion', '14');
  const water = make('ion', '17');
  const salt = make('ion', '15');

  // 每个半反应指定反应介质、生成物与基准系数。空格顺序与输入顺序一致。
  const half = [
    ['permanganate','酸性','MnO₄⁻ + aH⁺ + be⁻ → Mn²⁺ + cH₂O',
      [8,5,4], ['右边每个水分子需要两个氢原子。','Mn 从 +7 价变到 +2 价，电子在左边。','左边有四个氧原子。'],
      '左边 4 个 O 对应 4H₂O，再用 8H⁺ 补齐 8 个 H。','反应前 Mn 为 +7 价，反应后为 +2 价，得到 5 个电子。左边电荷为 −1 + 8 − 5 = +2。'],
    ['dichromate','酸性','Cr₂O₇²⁻ + aH⁺ + be⁻ → 2Cr³⁺ + cH₂O',
      [14,6,7], ['先补齐 7 个氧原子，再数右侧的 H。','两个 Cr 原子都会从 +6 价降到 +3 价。','产物中只有水含氧。'],
      '7 个氧原子对应 7H₂O，因此左边需要 14H⁺。','两个 Cr 共得到 2 × 3 = 6 个电子。左边总电荷 −2 + 14 − 6 = +6，等于右边两个 Cr³⁺ 的总电荷。'],
    ['peroxide-gain','酸性','H₂O₂ + aH⁺ + be⁻ → 2H₂O',
      [2,2], ['右边共有 4 个 H，左边 H₂O₂ 已经带有 2 个 H。','H₂O₂ 中的每个 O 都从 −1 价降到 −2 价。'],
      '氧原子已经守恒。左侧补入 2H⁺，两边各有 4 个氢原子。','两个 O 各得 1 个电子，合计 2 个电子。左边电荷 +2 − 2 = 0。'],
    ['peroxide-loss','酸性','H₂O₂ → O₂ + aH⁺ + be⁻',
      [2,2], ['左边两个氢原子需要在右边找到去向。','电子在右边，每个氧的化合价从 −1 升到 0。'],
      '氧原子已守恒，在右边补 2H⁺ 使氢原子也守恒。','两个 O 共失去 2 个电子，写到生成物一侧。右边电荷 +2 − 2 = 0。'],
    ['oxygen-base','碱性','O₂ + aH₂O + be⁻ → 4OH⁻',
      [2,4], ['四个 OH⁻ 共含 4 个 H，水提供这些氢原子。','左边只有电子带电。右边的总电荷为多少？'],
      '右边有 4 个 H，需要左边补入 2H₂O。这使两边各有 4 个 O。','右边 4OH⁻ 共带 4 个单位负电荷，左边需 4e⁻，每个 O₂ 分子得到 4 个电子。'],
    ['hypochlorite','碱性','ClO⁻ + aH₂O + be⁻ → Cl⁻ + cOH⁻',
      [1,2,2], ['设水为 a，按氢守恒 c = 2a，按氧守恒 c = 1 + a。','Cl 从 +1 价变为 −1 价。','用左边水中的氢原子数检查。'],
      '氢守恒给出 2a = c，氧守恒给出 1 + a = c，所以 a = 1、c = 2。','Cl 从 +1 价变为 −1 价，得到 2 个电子。两边电荷都为 −3。'],
    ['sulfite','碱性','SO₃²⁻ + aOH⁻ → SO₄²⁻ + bH₂O + ce⁻',
      [2,1,2], ['对照两侧的 O 和 H，先列出 3 + a = 4 + b 和 a = 2b。','水的系数是参加反应的 OH⁻ 系数的一半。','硫由 +4 价变到 +6 价。'],
      '按氢守恒有 a = 2b，按氧守恒有 3 + a = 4 + b，解得 a = 2、b = 1。','每个 S 失去 2 个电子。两边电荷分别为 −2 − 2 和 −2 − 2，均为 −4。'],
    ['manganese-dioxide','中性或弱碱性','MnO₄⁻ + aH₂O + be⁻ → MnO₂ + cOH⁻',
      [2,3,4], ['水提供氢。氢守恒给出 c = 2a，氧守恒给出 4 + a = 2 + c。','这里 Mn 的产物是 MnO₂，先判断其中 Mn 的化合价。','左边每个 H₂O 可提供两个氢原子。'],
      '由 c = 2a、4 + a = 2 + c 得 a = 2、c = 4。','Mn 由 +7 价降至 +4 价，得到 3 个电子。左边总电荷为 −1 − 3 = −4，与右边相同。']
  ];
  const halfTemplates = half.map(([id,medium,eq,answers,hints,atoms,charge]) => () => {
    const names = ['a','b','c'];
    const filled = answers.reduce((s,n,i)=>s.replace(names[i],n===1?'':String(n)),eq);
    return red(id,medium+'条件下的半反应',
      '在'+medium+'溶液中补全下列半反应。按最简整数比填系数，系数为 1 也要填。\n'+eq,
      answers.map((value,i)=>numeric('系数 '+names[i],value,hints[i])),
      '先补齐氢和氧，再比较两边的总电荷，电子每个带一个单位负电荷。',
      [atoms,charge,filled]);
  });

  const redox = [
    ...halfTemplates,
    rng => {
      const n=pick(rng,[2,3,4,6,8]);
      return red('iron-'+n,'用电子守恒配对',
        '酸性溶液中，MnO₄⁻ 被还原为 Mn²⁺，Fe²⁺ 被氧化为 Fe³⁺。仅发生这一反应。若 '+n+' mmol MnO₄⁻ 恰好反应完，求下列量。',
        [numeric('每个 MnO₄⁻ 得到的电子数',5,'从 Mn 的化合价变化入手。','个'),
         numeric('消耗的 Fe²⁺',n*5,'一个 Fe²⁺ 变为 Fe³⁺ 时只提供一个电子。','mmol')],
        '把两种离子的半反应分别写在纸上，令得、失电子数相等。',
        ['MnO₄⁻ + 8H⁺ + 5e⁻ → Mn²⁺ + 4H₂O。每个 MnO₄⁻ 得到 5 个电子。','Fe²⁺ → Fe³⁺ + e⁻。失去 5 个电子需要 5 个 Fe²⁺。','消耗的 Fe²⁺ 为 5 × '+n+' = '+5*n+' mmol。']);
    },
    rng => {
      const n=pick(rng,[2,4,6,8,10]);
      return red('iodide-'+n,'从碘离子追踪电子',
        'I⁻ 发生氧化反应，生成 I₂。恰有 '+n+' mmol I⁻ 转化，未发生其他反应。',
        [numeric('生成的 I₂',n/2,'一个 I₂ 分子含几个碘原子？','mmol'),
         numeric('转移的电子',n,'一个碘原子的化合价从 −1 变为 0。','mmol')],
        '先配平碘原子，再写出电子所在的一侧。',
        ['半反应为 2I⁻ → I₂ + 2e⁻，原子数和电荷都守恒。','每 2 mmol I⁻ 生成 1 mmol I₂，所以生成 '+n+' ÷ 2 = '+n/2+' mmol I₂。','每 1 mmol I⁻ 失去 1 mmol 电子，共转移 '+n+' mmol 电子。']);
    },
    rng => {
      const n=pick(rng,[2,4,6,8,12]);
      return red('zinc-silver-'+n,'同一电路的两个电极',
        '某电池仅发生下列两个电极反应。\nZn → Zn²⁺ + 2e⁻\nAg⁺ + e⁻ → Ag\n电路中通过 '+n+' mmol 电子，两个电极的物质各变化多少？',
        [numeric('消耗的 Zn',n/2,'每个锌原子失去两个电子。','mmol'),
         numeric('析出的 Ag',n,'Ag⁺ 和电子按 1∶1 反应。','mmol')],
        '把同一批电子分别代入两个半反应。',
        ['失去 '+n+' mmol 电子需消耗 '+n+' ÷ 2 = '+n/2+' mmol Zn。','正极得到同样多的电子，析出 '+n+' mmol Ag。','总反应 Zn + 2Ag⁺ → Zn²⁺ + 2Ag，得失电子量不能重复相加。']);
    }
  ];

  // 钠盐的物料守恒按总酸根计。质子守恒从电荷式中消去 Na⁺。
  const carbonate = '忽略气体交换，用 H₂CO₃ 合并表示溶解的 CO₂ 和碳酸。';
  const concentration = ' 下文用 [X] 表示微粒 X 的浓度。';
  const conservation = [
    () => balance('sodium-carbonate','同一种离子，两个系数',
      '只用 Na₂CO₃ 和水配制溶液。'+carbonate+concentration+
      '\n电荷守恒　[Na⁺] + [H⁺] = [OH⁻] + [HCO₃⁻] + a[CO₃²⁻]\n物料守恒　[Na⁺] = b × ([CO₃²⁻] + [HCO₃⁻] + [H₂CO₃])',
      [numeric('电荷式中的 a',2,'一个 CO₃²⁻ 带几个单位负电荷？'),
       numeric('物料式中的 b',2,'Na₂CO₃ 中 Na 和 C 的原子数之比是多少？')],
      '电荷式按电荷数计，物料式按投入时的原子数计。',
      ['每个 CO₃²⁻ 带两个单位负电荷，所以 a = 2。','每份 Na₂CO₃ 提供两个 Na⁺ 和一个 C。溶液中的 C 分散在三种含碳微粒中，合计后乘 2 即得 [Na⁺]，所以 b = 2。']),
    () => balance('sodium-bicarbonate','换成碳酸氢钠',
      '只用 NaHCO₃ 和水配制溶液。'+carbonate+concentration+
      '\n电荷守恒　[Na⁺] + [H⁺] = [OH⁻] + [HCO₃⁻] + a[CO₃²⁻]\n物料守恒　[Na⁺] = b × ([CO₃²⁻] + [HCO₃⁻] + [H₂CO₃])',
      [numeric('电荷式中的 a',2,'CO₃²⁻ 带的电荷与由哪种盐配制溶液无关。'),
       numeric('物料式中的 b',1,'只看投料 NaHCO₃ 中 Na 和 C 的个数。')],
      '先圈出投料化学式，再检查带电微粒的右上角。',
      ['每个 CO₃²⁻ 仍贡献两个单位负电荷，所以 a = 2。','NaHCO₃ 中 Na 与 C 的个数比是 1∶1，故 b = 1。','消去 [Na⁺]，可得 [H⁺] + [H₂CO₃] = [OH⁻] + [CO₃²⁻]。']),
    () => balance('phosphate','磷酸盐的电荷与物料',
      '仅用 Na₂HPO₄ 和水配制溶液，考虑磷酸的全部四种存在形式。'+concentration+
      '\n[Na⁺] + [H⁺] = [OH⁻] + [H₂PO₄⁻] + a[HPO₄²⁻] + b[PO₄³⁻]',
      [numeric('系数 a',2,'看 HPO₄²⁻ 的电荷。'),
       numeric('系数 b',3,'看 PO₄³⁻ 的电荷。'),
       numeric('[Na⁺] 是总磷浓度的几倍？',2,'根据配制时钠原子与磷原子的个数比判断。','倍')],
      '先按电荷数写电荷式，再回到盐的化学式数原子。',
      ['每个 HPO₄²⁻、PO₄³⁻ 分别带 2、3 个单位负电荷。因此 a = 2，b = 3。','每份 Na₂HPO₄ 中有 2 个 Na 和 1 个 P。','[Na⁺] = 2 × ([H₃PO₄] + [H₂PO₄⁻] + [HPO₄²⁻] + [PO₄³⁻])。']),
    () => balance('ammonium','氨从哪里来？',
      '只用 NH₄Cl 和水配制溶液，不考虑氨挥发。溶液中未电离的氨用 NH₃·H₂O 表示。'+concentration+'\n质子守恒　[H⁺] = [OH⁻] + □',
      [choose('方框里应填什么？','[NH₃·H₂O]',['[NH₄⁺]','[Cl⁻]','2[NH₃·H₂O]'],'由氮元素守恒写出 [Cl⁻]，再把它代入电荷式。')],
      'NH₄⁺ 水解一次，产生一份 NH₃·H₂O 和一份 H⁺。',
      ['电荷守恒给出 [H⁺] + [NH₄⁺] = [OH⁻] + [Cl⁻]。','氮元素与氯元素的初始物质的量相等，因此 [Cl⁻] = [NH₄⁺] + [NH₃·H₂O]。','代入并消去 [NH₄⁺]，得到 [H⁺] = [OH⁻] + [NH₃·H₂O]。']),
    () => balance('acetate','醋酸根水解后',
      '只用 CH₃COONa 和水配制溶液，忽略挥发。'+concentration+'\n[Na⁺] + [H⁺] = [CH₃COO⁻] + [OH⁻]\n[Na⁺] = [CH₃COO⁻] + □',
      [choose('物料式中缺少哪一项？','[CH₃COOH]',['[OH⁻]','[H⁺]','2[CH₃COOH]'],'水解后，原来的醋酸根还可能以哪种中性分子存在？'),
       choose('由两式求 [OH⁻] − [H⁺]','[CH₃COOH]',['[CH₃COO⁻]','[Na⁺]','0'],'代入物料式消去 [Na⁺]。')],
      '追踪 CH₃COO 这一原子团的去向，水解前后原子团总数相同。',
      ['投入的 Na⁺ 与醋酸根等量。水解后有 [Na⁺] = [CH₃COO⁻] + [CH₃COOH]。','代入电荷式，左右两边消去 [CH₃COO⁻]。','[OH⁻] = [H⁺] + [CH₃COOH]，因此所求差为 [CH₃COOH]。']),
    () => balance('phosphate-proton','以 H₂PO₄⁻ 为起点',
      '只用 NaH₂PO₄ 和水配制溶液。以 H₂PO₄⁻、H₂O 为质子参考微粒。'+concentration+
      '\n[H⁺] + [H₃PO₄] = [OH⁻] + a[HPO₄²⁻] + b[PO₄³⁻]',
      [numeric('系数 a',1,'H₂PO₄⁻ 失去几个 H⁺ 会变成 HPO₄²⁻？'),
       numeric('系数 b',2,'比较 H₂PO₄⁻ 和 PO₄³⁻ 中的氢原子数。')],
      '每种含磷微粒都和同一参考微粒比较。画出 H₂PO₄⁻ 向两侧转化的过程。',
      ['H₂PO₄⁻ 接受 1 个 H⁺ 变成 H₃PO₄，故 [H₃PO₄] 与 [H⁺] 在同侧。','H₂PO₄⁻ 失去 1 个或 2 个 H⁺，分别成为 HPO₄²⁻ 或 PO₄³⁻。','所以 a = 1、b = 2。这里的系数看相对起点损失的质子数。']),
    () => balance('carbon-proton','碳酸根的两步水解',
      '只用 Na₂CO₃ 和水配制溶液。'+carbonate+concentration+
      '\n质子守恒　[OH⁻] = [H⁺] + a[HCO₃⁻] + b[H₂CO₃]',
      [numeric('系数 a',1,'从初始 CO₃²⁻ 到 HCO₃⁻ 需要多少个 H⁺？'),
       numeric('系数 b',2,'把 CO₃²⁻ 作为起点，数到 H₂CO₃ 一共接受的 H⁺。')],
      '以 CO₃²⁻ 为起点，画出 CO₃²⁻ → HCO₃⁻ → H₂CO₃。',
      ['CO₃²⁻ 得 1 个 H⁺ 形成 HCO₃⁻，再得 1 个 H⁺ 形成 H₂CO₃。','对照起点，两者分别接受 1 个、2 个质子。','所以 [OH⁻] = [H⁺] + [HCO₃⁻] + 2[H₂CO₃]。中性分子也参与质子守恒。']),
    rng => {
      const n=pick(rng,[2,3,4,5,6]),v=pick(rng,[1,2,4]);
      return balance('mixture-'+n+'-'+v,'两种盐，一份总碳',
        '将 '+n+' mmol Na₂CO₃ 与 2 mmol NaHCO₃ 加水配成 '+v+'.00 L 溶液。'+carbonate+' 计算 Na⁺ 的浓度及溶液中各种无机碳形态的浓度之和。',
        [numeric('Na⁺ 的浓度',(2*n+2)/v,'两种盐每毫摩尔分别带来多少毫摩尔 Na⁺？先合计，再除以体积。','mmol/L'),
         numeric('总无机碳浓度',(n+2)/v,'每个化学式中都只有一个 C。','mmol/L')],
        '先用 mmol 分别数 Na 和 C，再把两个总量各自除以溶液体积。',
        ['总 Na⁺ 为 2 × '+n+' + 2 = '+(2*n+2)+' mmol，故 c(Na⁺) = '+decimal((2*n+2)/v)+' mmol/L。','无机碳总量为 '+n+' + 2 = '+(n+2)+' mmol，故总无机碳浓度为 '+decimal((n+2)/v)+' mmol/L。','水解或电离改变各形态的分配，体系内 Na、C 的总量各自保持不变。']);
    }
  ];

  const ions = [
    () => ion('dilution','稀释前后看三件事',
      '25 ℃ 时，将 10 mL 0.10 mol/L 的醋酸溶液加水稀释至 100 mL。达到新平衡后，与原溶液相比，各量如何变化？',
      [trend('醋酸的电离度','增大','水稀释后，按比例降低全部浓度，比较此时的浓度商与 Kₐ。'),
       trend('溶液中 c(H⁺)','减小','比较同一弱酸的浓、稀溶液，注意体积也扩大了。'),
       trend('醋酸的 Kₐ','不变','两次的温度是否相同？')],
      '把“电离的比例”“单位体积中的量”“平衡常数”分别判断。',
      ['醋酸电离为 CH₃COOH ⇌ CH₃COO⁻ + H⁺。稀释瞬间浓度商降至原来的十分之一，电离正向移动，电离度增大。','稀释后部分醋酸继续电离，但不足以补回浓度的下降。最终 c(H⁺) 减小，pH 增大。','同一温度下 Kₐ 保持不变。']),
    () => ion('common','加入醋酸钠',
      '25 ℃ 时，向 0.10 mol/L 的醋酸溶液加入少量 CH₃COONa 固体使之完全溶解，忽略体积变化。新平衡与原平衡相比，以下各量如何变化？',
      [trend('c(H⁺)','减小','新增 CH₃COO⁻ 后，电离平衡向哪边移动？'),
       trend('pH','增大','pH = −lg c(H⁺)，注意负号。'),
       trend('醋酸的 Kₐ','不变','在题设温度下，加入同离子是否改变电离常数？')],
      '写出 Kₐ = c(H⁺) × c(CH₃COO⁻) / c(CH₃COOH)，圈出首先受到影响的那一项。',
      ['CH₃COONa 完全电离，直接增加溶液中的 CH₃COO⁻。','CH₃COOH ⇌ CH₃COO⁻ + H⁺ 向左移动，消耗一部分 H⁺，所以 c(H⁺) 下降，pH 上升。','温度不变，Kₐ 不变。']),
    () => salt('fluoride','NaF 溶液的酸碱性',
      '25 ℃ 时，只用水和 NaF 配成 0.10 mol/L 的溶液。已知 HF 是弱酸。判断下列问题。',
      [choose('哪一种离子会明显水解？','F⁻',['Na⁺','两者都不水解'],'回想 NaF 是哪种酸和碱生成的盐。'),
       choose('与中性水相比，pH 如何？','更大',['更小','相同'],'F⁻ 从水分子取得 H⁺ 后，溶液中多了什么？')],
      '从 F⁻ 和水出发，试写生成弱酸 HF 的反应。',
      ['NaF 完全电离生成 Na⁺ 和 F⁻。Na⁺ 的水解可忽略。','F⁻ + H₂O ⇌ HF + OH⁻。水解使 c(OH⁻) 大于 c(H⁺)。','溶液呈碱性，25 ℃ 时 pH 大于 7。']),
    () => salt('ammonium','氯化铵溶液的稀释',
      '25 ℃ 时，取 0.10 mol/L 的 NH₄Cl 溶液加水稀释 10 倍，忽略氨挥发。判断稀释前的酸碱性和稀释后的变化。',
      [choose('原溶液的酸碱性','酸性',['中性','碱性'],'关注 NH₄⁺ 水解能产生哪种离子。'),
       trend('稀释后 NH₄⁺ 的水解程度','增大','在水解反应式两边比较改变浓度后浓度商的大小。'),
       trend('稀释后的 pH','增大','水解程度增加与 c(H⁺) 增加是两回事。')],
      '先写 NH₄⁺ 的水解方程式，再分开判断水解程度与 c(H⁺)。',
      ['NH₄⁺ + H₂O ⇌ NH₃·H₂O + H⁺。氯离子水解可忽略，原溶液呈酸性。','稀释瞬间，浓度商小于水解平衡常数，水解正向移动，水解程度增大。','体积的增幅超过 H⁺ 物质的量的增幅，c(H⁺) 降低，pH 增大并趋近于 7。']),
    rng => {
      const ratio=pick(rng,[0.1,0.5,1,2,5]);
      return ion('weak-acid-'+decimal(ratio),'用浓度比求氢离子浓度',
        '某一元弱酸 HA 在给定温度下的 Kₐ = 2.0 × 10⁻⁵。某溶液平衡时 c(A⁻) / c(HA) = '+ratio+'。若 c(H⁺) = x × 10⁻⁵ mol/L，求 x。',
        [numeric('x 的值',2/ratio,'把 Kₐ 写成 c(H⁺) 与题给浓度比的乘积。')],
        '先写电离方程式。检查题目中 A⁻ 和 HA 谁在分子位置。',
        ['HA ⇌ H⁺ + A⁻，Kₐ = c(H⁺) × c(A⁻) / c(HA)。','c(H⁺) = Kₐ ÷ '+ratio+' = '+decimal(2/ratio)+' × 10⁻⁵ mol/L，所以 x = '+decimal(2/ratio)+'。']);
    },
    rng => {
      const ratio=pick(rng,[0.1,0.5,1,2,5]);
      return ion('weak-base-'+decimal(ratio),'氨水中的浓度比',
        '已知 25 ℃ 时 Kb(NH₃·H₂O) = 1.8 × 10⁻⁵。平衡溶液中 c(NH₃·H₂O) / c(NH₄⁺) = '+ratio+'。若 c(OH⁻) = x × 10⁻⁵ mol/L，求 x。',
        [numeric('x 的值',1.8*ratio,'把 c(OH⁻) 孤立在等式左边，再检查应乘还是除以给定的比值。')],
        'Kb 表达式的分母是 NH₃·H₂O。题给的比值中，它出现在分子。',
        ['NH₃·H₂O ⇌ NH₄⁺ + OH⁻。Kb = c(NH₄⁺) × c(OH⁻) / c(NH₃·H₂O)。','c(OH⁻) = Kb × c(NH₃·H₂O) / c(NH₄⁺)。','代入得 x = 1.8 × '+ratio+' = '+decimal(1.8*ratio)+'。']);
    },
    () => water('hot-water','pH 低于 7 的纯水',
      '某温度下水的离子积 Kw = 1.0 × 10⁻¹²。求此时纯水的 pH 并判断酸碱性。',
      [numeric('纯水的 pH',6,'纯水中 c(H⁺) 与 c(OH⁻) 相等，先对离子积开平方。'),
       choose('该温度下纯水呈','中性',['酸性','碱性'],'中性的标准是两种离子的浓度相等。')],
      '先写 c(H⁺) × c(OH⁻) 的数值，再代入中性条件。',
      ['纯水中 c(H⁺) = c(OH⁻)，故两者都等于 1.0 × 10⁻⁶ mol/L。','pH = 6，纯水仍呈中性。判断中性需要比较两种离子的浓度。']),
    rng => {
      const n=pick(rng,[2,3,4]),extra=pick(rng,[10,20,30]);
      const k=n-1,delta=extra*10,volume=delta+extra;
      const concentrationField = numeric('过量离子的浓度', +(.02*k*extra*1000/volume).toFixed(2), '两种溶液对应的物质的量相减后，再除以混合总体积。','mmol/L');
      concentrationField.tolerance = 0.005;
      return water('neutral-'+n+'-'+extra,'混合后还剩哪种离子？',
        '25 ℃ 时，将 '+(delta/2)+' mL '+decimal(0.02*k)+' mol/L 盐酸与 '+(delta/2+extra)+' mL '+decimal(0.02*k)+' mol/L NaOH 溶液混合。忽略体积变化和水的电离对过量离子浓度的影响。结果保留两位小数。',
        [choose('混合后过量的是','OH⁻',['H⁺','均无过量'],'两种溶液浓度相同，比较各自的体积。'),
         concentrationField],
        '先把 mL × mol/L 换成 mmol，再把混合总体积换成 L。',
        ['H⁺ 与 OH⁻ 按 1∶1 中和，碱液多出 '+extra+' mL。','过量 OH⁻ 为 '+extra+' × '+decimal(.02*k)+' = '+decimal(extra*.02*k)+' mmol。','混合后体积为 '+decimal(volume/1000)+' L，所以 c(OH⁻) ≈ '+(.02*k*extra*1000/volume).toFixed(2)+' mmol/L。']);
    },
    rng => {
      const from=pick(rng,[1,2,3]), factor=pick(rng,[10,100]),to=from+Math.round(Math.log10(factor));
      return water('dilution-'+from+'-'+factor,'稀释一份盐酸',
        '25 ℃ 时，取 pH = '+from+' 的盐酸 10.0 mL，加水至溶液总体积为 '+10*factor+' mL。忽略水的电离对 c(H⁺) 的贡献。',
        [numeric('稀释倍数',factor,'总体积除以初始体积。','倍'),numeric('最终 pH',to,'将 c(H⁺) 除以稀释倍数，再求负对数。')],
        '强酸稀释时，溶质 HCl 提供的 H⁺ 物质的量保持不变。',
        ['稀释倍数为 '+10*factor+' ÷ 10.0 = '+factor+'。','c(H⁺) 降至原来的 1/'+factor+'，所以 pH 增加 lg '+factor+' = '+(to-from)+'。','最终 pH = '+from+' + '+(to-from)+' = '+to+'。']);
    }
  ];

  // 只整理选项位置，避免正确选项固定。传入相同的随机序列可复现整题。
  const generator = pool => rng => {
    const q=pick(rng,pool)(rng);
    for(const f of q.fields){
      if(!f.options)continue;
      for(let i=f.options.length-1;i>0;i--){
        const j=Math.floor(rng()*(i+1));
        [f.options[i],f.options[j]]=[f.options[j],f.options[i]];
      }
    }
    return q;
  };
  globalThis.ChemCore = {redox:generator(redox), conservation:generator(conservation), ion:generator(ions)};
})();
