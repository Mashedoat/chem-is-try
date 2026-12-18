// 4.1.1 · 根据单线桥和强弱比较的常见课堂情境改编。
// 单线桥均按所写的计量数，电子按得失的任一侧计一次。
(() => {
  'use strict';
  const choice = (label,answer,other,hint) => ({label,answer,options:[answer,...other],hint});
  const number = (label,value,unit,hint) => ({label,answer:String(value),mode:'number',unit,hint});
  const question = topic => (key,title,stem,fields,hint,steps) =>
    ({id:topic+'-'+key,topic,lesson:'00',title,stem,fields,hint,steps});
  const bridge=question('bridge'), strength=question('strength');
  const role=(label,answer,hint)=>choice(label,answer,
    ['氧化剂','还原剂','既是氧化剂又是还原剂'].filter(x=>x!==answer),hint);
  const electrons=n=>number('单线桥上标的电子数',n,'个','按所写的方程式，选失电子或得电子的一侧，乘上变价原子数。');
  const elementary=[
    bridge('mno2','四份盐酸，几份被氧化？',
      'MnO₂ + 4HCl（浓） → MnCl₂ + Cl₂↑ + 2H₂O\n按此反应生成 1 mol Cl₂。分别求参加反应的 HCl、其中被氧化的 HCl 和转移电子的物质的量。',
      [number('参加反应的 HCl',4,'mol','先找方程式中 HCl 与 Cl₂ 的系数比。'),
       number('其中被氧化的 HCl',2,'mol','沿着 Cl 原子找去向。进入 MnCl₂ 的 Cl 发生变价了吗？'),
       number('转移的电子',2,'mol','看每个变价的 Cl 从几价变到几价。')],
      '把 4 个 Cl 分成两组，分别标出它们在两种产物中的化合价。',
      ['每生成 1 mol Cl₂，共消耗 4 mol HCl。','其中 2 mol Cl⁻ 进入 MnCl₂，仍为 −1 价。另 2 mol Cl⁻ 变成 1 mol Cl₂，化合价升至 0，被氧化。','2Cl⁻ → Cl₂ + 2e⁻，转移 2 mol 电子。Mn 从 +4 降至 +2，正好接收这些电子。']),
    bridge('nf3','单线桥的两端都是氮？',
      '3NF₃ + 5H₂O → 2NO + HNO₃ + 9HF\nF 在化合物中为 −1 价。按所写的方程式，把参与变价的 NF₃ 分成两组，再确定单线桥上的数字。',
      [role('NF₃ 在整个反应中的作用','既是氧化剂又是还原剂','分别看生成 NO 和 HNO₃ 的氮。'),
       choice('失电子的那组 N 最后进入哪里？','HNO₃',['NO','两种产物都有'],'失电子的一组，氮的化合价会升高。'),
       electrons(2)],
      '在左边想象三份 NF₃，给生成 NO 的两份和生成 HNO₃ 的一份分别标价。',
      ['NF₃ 中 N 为 +3 价。NO 中 N 为 +2 价，HNO₃ 中 N 为 +5 价。','1 个 N 从 +3 升到 +5，失去 2 个电子，该份 NF₃ 是还原剂。另 2 个 N 从 +3 降到 +2，各得 1 个电子，这两份 NF₃ 是氧化剂。','单线桥从反应物中将升价的 N 指向将降价的 N，标 2e⁻。得失两端记录的是同一批电子。']),
    bridge('so2','单线桥从哪个原子出发？',
      'SO₂ + I₂ + 2H₂O → H₂SO₄ + 2HI\n单线桥两端都落在反应物上。下列箭头中，S 指 SO₂ 中的硫，I 指 I₂ 中的碘。',
      [choice('电子转移方向','S → I',['I → S','O → I','S → H'],'从失电子、化合价升高的原子出发。'),
       electrons(2),
       choice('氧化剂','I₂',['SO₂','HI','H₂SO₄'],'找接受电子的反应物。')],
      '先标出 S 和 I 在反应前后的化合价。再找出谁失去电子。',
      ['S 从 +4 升至 +6，失去 2 个电子，SO₂ 是还原剂。','2 个 I 从 0 降至 −1，共得 2 个电子，I₂ 是氧化剂。','从左侧 SO₂ 中的 S 指向左侧 I₂ 中的 I，桥上标 2e⁻。']),
    bridge('peroxide-iron','过氧化氢遇到亚铁离子',
      '2Fe²⁺ + H₂O₂ + 2H⁺ → 2Fe³⁺ + 2H₂O\n按这个总反应判断 H₂O₂ 的作用。箭头中的 O 指 H₂O₂ 中的氧。',
      [role('H₂O₂ 的作用','氧化剂','先看 H₂O₂ 里的 O 变成水中的 O 时如何变价。'),
       choice('单线桥方向','Fe → O',['O → Fe','H → O'],'观察 Fe²⁺ 变为 Fe³⁺ 时得失电子的方向。'),
       electrons(2)],
      '先从 2Fe²⁺ 出发，确定它们一共失去几个电子。再找接收者。',
      ['Fe 从 +2 升到 +3，每个 Fe²⁺ 失去 1 个电子，两个共失去 2 个。','H₂O₂ 中的 O 从 −1 降到 −2，两个 O 共得到 2 个电子，H₂O₂ 作氧化剂。','单线桥从 Fe²⁺ 中的 Fe 指向 H₂O₂ 中的 O，标 2e⁻。']),
    bridge('peroxide-chlorate','再看一次过氧化氢的角色',
      '2NaClO₃ + H₂O₂ + H₂SO₄ → 2ClO₂↑ + O₂↑ + Na₂SO₄ + 2H₂O\n反应放出的 O₂ 来自 H₂O₂。箭头中的 O 只指 H₂O₂ 中的氧。',
      [role('H₂O₂ 的作用','还原剂','从 H₂O₂ 到 O₂，氧的化合价怎样变化？'),
       choice('单线桥方向','O → Cl',['Cl → O','S → Cl'],'看 NaClO₃ 中 Cl 的化合价比 ClO₂ 中高还是低。'),
       electrons(2)],
      '沿着 H₂O₂ → O₂ 和 NaClO₃ → ClO₂ 两条线分别标价。',
      ['H₂O₂ 中的 O 从 −1 升到 0，两个 O 共失去 2 个电子，H₂O₂ 作还原剂。','Cl 从 +5 降到 +4，两个 Cl 共得到 2 个电子。','单线桥从 H₂O₂ 中的 O 指向 NaClO₃ 中的 Cl，标 2e⁻。']),
    bridge('cl-total','有多少氯离子变成了氯气？',
      '2KMnO₄ + 16HCl（浓） → 2KCl + 5Cl₂↑ + 2MnCl₂ + 8H₂O\n若按该方程式恰好消耗 16 mol HCl，求下列各量。',
      [number('被氧化的 Cl⁻',10,'mol','每个 Cl₂ 由几个 Cl 原子组成？'),
       number('仍以 −1 价存在的氯元素',6,'mol','分别数 KCl 和 MnCl₂ 中的氯原子。'),
       number('转移的电子',10,'mol','每个 Mn 从 +7 降到 +2，再看 Mn 的个数。')],
      '先数生成的氯气里有多少氯原子。再核对各种产物中的氯原子总数。',
      ['5 mol Cl₂ 含 10 mol Cl 原子，由 10 mol Cl⁻ 失电子生成。','2 mol KCl 和 2 mol MnCl₂ 分别含 2 mol 和 4 mol Cl⁻，共 6 mol。10 + 6 = 16。','每个变价的 Cl 失去 1 个电子，转移 10 mol 电子。2 mol Mn 各降 5 价，得电子总量也为 10 mol。']),
    bridge('valence','同一元素，两种价态',
      'NH₄NO₃ 可看作由 NH₄⁺ 和 NO₃⁻ 组成。H 为 +1 价，O 为 −2 价。分别求两种离子中 N 的化合价。',
      [choice('NH₄⁺ 中的 N','−3',['−4','+3','+5'],'氮和四个 H 的化合价之和等于 +1。'),
       choice('NO₃⁻ 中的 N','+5',['+6','−3','+3'],'氮和三个 O 的化合价之和等于 −1。')],
      '先把两个离子拆开。每个离子里，元素化合价的代数和等于这个离子的电荷数。',
      ['NH₄⁺ 中，x + 4 × (+1) = +1，所以 x = −3。','NO₃⁻ 中，y + 3 × (−2) = −1，所以 y = +5。','合在一起算只能得到氮的平均价 +1。题目要求分别写出两种氮的价态。']),
    bridge('sulfur','硫的平均价是什么意思？',
      '在 Na₂S₂O₃ 中取 Na 为 +1 价，O 为 −2 价。只利用化学式求硫的平均化合价。',
      [choice('S 的平均化合价','+2',['+4','−2','+6'],'化学式里有两个 S，设它们的平均价为 x。'),
       choice('能仅由平均价断定两个 S 各自都取这个价态吗？','不能',['能'],'平均数能唯一确定两个数分别是多少吗？')],
      '先求两个 S 的化合价之和，再求平均数。',
      ['两个 Na 合计 +2，三个 O 合计 −6。两个 S 的化合价之和应为 +4。','平均价为 +4 ÷ 2 = +2。仅凭化合价之和不能确定每个 S 各自的价态。']),
    bridge('peroxide-split','同一种过氧化物能兼任两种角色吗？',
      '2Na₂O₂ + 2CO₂ → 2Na₂CO₃ + O₂\n按高中化合价分析，判断发生变价的元素和对应物质的作用。',
      [choice('发生变价的元素','O',['C','Na','C 和 O'],'比较 CO₂ 和 CO₃²⁻ 中碳的价态。'),
       role('Na₂O₂ 的作用','既是氧化剂又是还原剂','在过氧化物里，氧处于 −1 价。分别看它变成 −2 和 0 的方向。'),
       electrons(2)],
      '先看 Na 和 C 的化合价有没有变，再追踪过氧化物中的氧。',
      ['Na 始终为 +1，C 在 CO₂ 和 CO₃²⁻ 中均为 +4。','按价态分析，Na₂O₂ 中 2 个 O 从 −1 升至 0，另 2 个 O 从 −1 降至 −2。Na₂O₂ 兼作氧化剂和还原剂。','得、失电子数各为 2，单线桥上标 2e⁻。'])
  ];
  const iodide='相同条件下，以下反应均能按箭头方向进行。\n① 2Fe³⁺ + 2I⁻ → 2Fe²⁺ + I₂\n② Br₂ + 2Fe²⁺ → 2Br⁻ + 2Fe³⁺';
  const iron='相同条件下，以下反应均能按箭头方向进行。\n① 2Fe²⁺ + Cl₂ → 2Fe³⁺ + 2Cl⁻\n② 2Fe³⁺ + Cu → 2Fe²⁺ + Cu²⁺\n③ Fe + Cu²⁺ → Fe²⁺ + Cu';
  const compareHint='逐式圈出得电子的反应物和失电子后生成的物质，再找前后两式共有的微粒。';
  const order=[
    strength('iodide','从两条反应排还原性',
      iodide+'\n按题设条件，比较三种还原剂的还原性。',
      [choice('① 中失去电子的是谁？','I⁻',['Fe³⁺','Fe²⁺','I₂'],'先找化合价升高的那种反应物。'),
       choice('还原性由强到弱','I⁻ ＞ Fe²⁺ ＞ Br⁻',['Br⁻ ＞ Fe²⁺ ＞ I⁻','Fe²⁺ ＞ I⁻ ＞ Br⁻','I⁻ ＞ Br⁻ ＞ Fe²⁺'],'每个反应中，比较还原剂与还原产物的还原性。')],
      '① 和 ② 都有 Fe²⁺。找出它分别是哪条还原性不等式的哪一端。',
      ['① 中 I⁻ 失电子，Fe³⁺ 得电子生成 Fe²⁺。还原性 I⁻ ＞ Fe²⁺。','② 中 Fe²⁺ 失电子，Br₂ 得电子生成 Br⁻。还原性 Fe²⁺ ＞ Br⁻。','按由强到弱排列，I⁻ ＞ Fe²⁺ ＞ Br⁻。']),
    strength('iodide-reverse','反应相同，换成氧化性',
      iodide+'\n根据这两式，把氧化性从弱到强排列。',
      [choice('① 中的氧化剂','Fe³⁺',['I⁻','I₂','Fe²⁺'],'先找得电子的反应物。'),
       choice('氧化性由弱到强','I₂ ＜ Fe³⁺ ＜ Br₂',['Br₂ ＜ Fe³⁺ ＜ I₂','Fe³⁺ ＜ I₂ ＜ Br₂','I₂ ＜ Br₂ ＜ Fe³⁺'],'每个反应中，氧化剂的氧化性强于氧化产物。题目要求最弱的排在左边。')],
      compareHint,
      ['① 中 Fe³⁺ 氧化 I⁻ 得到 I₂，氧化性 Fe³⁺ ＞ I₂。','② 中 Br₂ 氧化 Fe²⁺ 得到 Fe³⁺，氧化性 Br₂ ＞ Fe³⁺。','题目要求弱者在前，故 I₂ ＜ Fe³⁺ ＜ Br₂。']),
    strength('metal','哪一个才是氧化产物？',
      'Zn + Cu²⁺ → Zn²⁺ + Cu 在给定条件下自发进行。按该反应比较有关微粒的氧化性与还原性。',
      [choice('氧化产物','Zn²⁺',['Cu','Zn','Cu²⁺'],'由失电子的反应物变成了什么？'),
       choice('氧化性较强','Cu²⁺',['Zn²⁺'],'氧化剂的氧化性强于氧化产物。'),
       choice('还原性较强','Zn',['Cu'],'还原剂的还原性强于还原产物。')],
      'Zn → Zn²⁺。先标出这一步转移的电子，再确定它属于氧化还是还原。',
      ['Zn 失电子，是还原剂，生成的 Zn²⁺ 是氧化产物。','Cu²⁺ 得电子，是氧化剂，生成的 Cu 是还原产物。','因此氧化性 Cu²⁺ ＞ Zn²⁺，还原性 Zn ＞ Cu。']),
    strength('chain','三式串联找最强氧化剂',
      iron+'\n只比较 Cl₂、Fe³⁺、Cu²⁺、Fe²⁺ 的氧化性。',
      [choice('氧化性最强','Cl₂',['Fe³⁺','Cu²⁺','Fe²⁺'],'从反应①中找得电子的反应物。'),
       choice('氧化性从强到弱的最后两位','Cu²⁺ ＞ Fe²⁺',['Fe²⁺ ＞ Cu²⁺','Fe³⁺ ＞ Cu²⁺','Cu²⁺ ＞ Fe³⁺'],'比照反应③，留心 Fe 和 Fe²⁺ 的身份。')],
      compareHint,
      ['① 表明氧化性 Cl₂ ＞ Fe³⁺。','② 表明 Fe³⁺ ＞ Cu²⁺，③ 表明 Cu²⁺ ＞ Fe²⁺。','串起来为 Cl₂ ＞ Fe³⁺ ＞ Cu²⁺ ＞ Fe²⁺。']),
    strength('mixture','少量氯水，谁先被氧化？',
      '混合溶液含等物质的量的 Cl⁻、Br⁻ 和 I⁻。已知还原性 Cl⁻ ＜ Br⁻ ＜ I⁻，加入少量氯水。按还原性强者优先、忽略副反应的模型，I⁻ 始终过量。',
      [choice('优先失电子的离子','I⁻',['Cl⁻','Br⁻'],'从还原性顺序中找最易失去电子的离子。'),
       choice('首先生成的卤素单质','I₂',['Br₂','Cl₂'],'找到该离子失电子后对应的单质。')],
      '少量氧化剂进入多种还原剂组成的体系，先找最容易给出电子的那一个。',
      ['I⁻ 还原性最强，优先被氧化。','Cl₂ + 2I⁻ → 2Cl⁻ + I₂。按题目约定，首先生成 I₂。']),
    strength('bromide','溴化亚铁里谁先反应？',
      '某 FeBr₂ 溶液中含 2 mol Fe²⁺ 和 4 mol Br⁻。已知还原性 Fe²⁺ ＞ Br⁻ ＞ Cl⁻。按还原性强者优先反应的模型，加入 1.5 mol Cl₂，忽略副反应。',
      [choice('先与 Cl₂ 反应的离子','Fe²⁺',['Br⁻'],'先找两种还原剂中还原性较强的。'),
       number('氧化全部 Fe²⁺ 所需的 Cl₂',1,'mol','Fe²⁺ 升到 +3 价，而每个 Cl₂ 能得到 2 个电子。'),
       number('最终生成的 Br₂',0.5,'mol','用加入的 Cl₂ 总量减去第一步用量。再看 Cl₂ 和 Br₂ 的系数比。')],
      '把氯气分两笔用。先算第一种还原剂用完时，氯气还剩多少。',
      ['Fe²⁺ 先反应。2Fe²⁺ + Cl₂ → 2Fe³⁺ + 2Cl⁻，2 mol Fe²⁺ 消耗 1 mol Cl₂。','剩余 1.5 − 1 = 0.5 mol Cl₂。','Cl₂ + 2Br⁻ → 2Cl⁻ + Br₂。按 1∶1 生成 0.5 mol Br₂。']),
    strength('direction','给出的反应方向可行吗？',
      '已知在给定条件下，还原性 Cl⁻ ＜ Br⁻ ＜ I⁻。只考虑卤素单质与卤离子之间的置换。',
      [choice('可自发发生的置换','Br₂ + 2I⁻ → 2Br⁻ + I₂',['I₂ + 2Br⁻ → 2I⁻ + Br₂','Br₂ + 2Cl⁻ → 2Br⁻ + Cl₂'],'检查反应物中的卤离子能否比生成物中的卤离子更容易失电子。'),
       choice('若改用 I₂ 氧化 Cl⁻ 生成 Cl₂，是否可行？','不可行',['可行'],'比较 Cl⁻ 和反应后将生成的 I⁻ 的还原性。')],
      '把每个箭头两侧的卤离子分别找出来，比较还原性。',
      ['还原性 I⁻ ＞ Br⁻，所以 Br₂ 可以把 I⁻ 氧化为 I₂。逆向不成立。','Cl⁻ 比 Br⁻、I⁻ 的还原性都弱，在题设条件下 Br₂ 和 I₂ 均不能把它氧化为 Cl₂。']),
    strength('coexist','同样不能共存，原因一样吗？',
      '水溶液中，已知酸性条件下 MnO₄⁻ 能把 Fe²⁺ 氧化为 Fe³⁺。另有 Ba²⁺ 和 CO₃²⁻ 能形成难溶盐。只考虑题中所说的反应。',
      [choice('因发生氧化还原反应而不能大量共存的一组','Fe²⁺、H⁺、MnO₄⁻',['Ba²⁺、Na⁺、CO₃²⁻','K⁺、Na⁺、Cl⁻'],'逐组看能否找出发生化合价升降的元素。'),
       choice('上述氧化还原反应中的还原剂','Fe²⁺',['MnO₄⁻','H⁺','Fe³⁺'],'谁失电子使对方被还原？')],
      '先圈出题目指定的反应类型，再找同时发生升价和降价的一组。',
      ['Fe²⁺ 失电子形成 Fe³⁺，MnO₄⁻ 得电子，在酸性条件下两者不能大量共存。Fe²⁺ 作还原剂。','Ba²⁺ + CO₃²⁻ → BaCO₃↓，各元素化合价均未变。这组因为沉淀而不能大量共存。'])
  ];
  // Field option arrays are shuffled by the engine. Keep every draw independent.
  function clone(q){
    return {...q,steps:q.steps.slice(),fields:q.fields.map(f=>f.options?{...f,options:f.options.slice()}:{...f})};
  }
  const draw=bank=>rng=>clone(bank[Math.floor(rng()*bank.length)]);
  globalThis.ChemBridge={bridge:draw(elementary),strength:draw(order),samples:[...elementary,...order].map(clone)};
})();
