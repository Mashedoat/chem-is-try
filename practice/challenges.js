// Paired problems keep the quantities and assumptions visible in each standalone stem.
(() => {
  'use strict';
  const number = (label, answer, unit, hint) => ({
    label, answer, unit, hint, mode: 'number', tolerance: 1e-8
  });

  function magnesium(strict) {
    const limit = strict ? '1.75 × 10⁻⁵' : '7.00 × 10⁻⁵';
    const free = strict ? '4.00' : '2.00';
    const bound = strict ? '4.21' : '4.00';
    const sum = strict ? '8.21' : '6.00';
    return {
      id: strict ? 'pair-mg-175' : 'pair-mg-700',
      topic: 'challenge', lesson: '01',
      title: strict ? '把出水限值降至原来的四分之一' : '为两升水样除镁',
      stem: '2.00 L 水样中含 2.14 mmol Mg²⁺，起初不含 F⁻。加入 NaF 固体，使平衡时 c(Mg²⁺) 恰好降至 ' + limit + ' mol/L。\n' +
        '已知 MgF₂(s) ⇌ Mg²⁺ + 2F⁻，Kₛₚ = 7.00 × 10⁻¹¹。NaF 完全电离，忽略体积变化和其他反应。各空用 mmol 表示，保留两位小数。',
      fields: [
        number('留在水中的 F⁻', free, 'mmol', '用溶度积求 c(F⁻)，开平方后还要乘水样体积。'),
        number('进入沉淀的 F⁻', bound, 'mmol', '从 2.14 mmol 中扣掉留在水里的镁，再看 MgF₂ 中镁与氟的个数比。'),
        number('加入的 NaF', sum, 'mmol', '每 1 mmol NaF 提供 1 mmol F⁻。把固体和溶液两处的氟合起来。')
      ],
      hint: '溶度积里的浓度描述水中的离子。先圈出你碰到的每个数属于水还是沉淀。',
      steps: [
        'Kₛₚ = c(Mg²⁺) × c²(F⁻)。代入目标浓度后，c(F⁻) = √[Kₛₚ / c(Mg²⁺)] = ' +
          (strict ? '2.00 × 10⁻³ mol/L = 2.00' : '1.00 × 10⁻³ mol/L = 1.00') + ' mmol/L。乘 2.00 L，水中有 ' + free + ' mmol F⁻。',
        strict ? '水中剩余 Mg²⁺ 为 0.0175 × 2.00 = 0.0350 mmol。沉淀中的氟为 2 × (2.14 − 0.0350) = 4.21 mmol。'
          : '水中剩余 Mg²⁺ 为 0.0700 × 2.00 = 0.140 mmol。沉淀中的氟为 2 × (2.14 − 0.140) = 4.00 mmol。',
        '由氟元素守恒，加入的 NaF 共 ' + free + ' + ' + bound + ' = ' + sum + ' mmol。',
        strict ? '镁离子限值降为四分之一，水中 F⁻ 浓度需提高到原来的两倍。沉淀中的氟只增加 0.21 mmol，不能把总用量也翻倍。'
          : '若只加 4.00 mmol NaF，按这个目标形成沉淀后就没有氟留在水里，无法满足溶度积。'
      ]
    };
  }

  function titration(bubble) {
    const volume = bubble ? '10.20' : '10.00';
    const condition = bubble ? '滴定前，碱式滴定管尖嘴内有 0.20 mL 气泡，滴定结束时气泡完全消失。' : '滴定前后碱式滴定管尖嘴均充满液体，没有气泡。';
    return {
      id: bubble ? 'pair-acid-bubble' : 'pair-acid-clear',
      topic: 'challenge', lesson: '12',
      title: bubble ? '尖嘴中的气泡消失了' : '测定贝壳粉中的碳酸钙',
      stem: '0.200 g 贝壳粉与 4.00 mmol HCl 充分反应。除尽 CO₂ 后，用 0.100 mol/L NaOH 滴定全部余酸。到达终点时，实际进入锥形瓶的 NaOH 溶液共 10.00 mL。\n' +
        condition + ' 除 CaCO₃ 外，样品中其他成分均不反应。取 M(CaCO₃) = 100 g/mol，忽略其他误差。\n' +
        '实验员直接用滴定管的终读数减初读数来计算。求这个读数差、由此推算的滴定前余酸量及 CaCO₃ 质量分数。百分数填写数字即可。',
      fields: [
        number('滴定管读数差', volume, 'mL', '从有刻度的管身流出的液体，除了进入锥形瓶，还可能去了哪里？'),
        number('推算的剩余 HCl', bubble ? '1.02' : '1.00', 'mmol', '实验员用读数差计算。NaOH 与 HCl 等物质的量反应，0.100 mol/L 等于 0.100 mmol/mL。'),
        number('推算的 CaCO₃ 质量分数', bubble ? '74.5' : '75.0', '%', '用初始酸量减去推算的余酸量，再按 2 mol HCl 对应 1 mol CaCO₃ 换算。')
      ],
      hint: '把真正流进瓶中的体积与从管身读到的体积分开写。实验员计算时用了哪一个？',
      steps: [
        bubble ? '另有 0.20 mL 碱液填满了尖嘴。读数差为 10.00 + 0.20 = 10.20 mL，实际进入锥形瓶的仍是 10.00 mL。'
          : '尖嘴里的液体体积不变，读数差等于实际滴入锥形瓶的 10.00 mL。',
        bubble ? '实验员推算余酸为 0.100 × 10.20 = 1.020 mmol，推算样品消耗 HCl 为 4.00 − 1.020 = 2.98 mmol。'
          : '实验员推算余酸为 0.100 × 10.00 = 1.000 mmol，推算样品消耗 HCl 为 4.00 − 1.000 = 3.00 mmol。',
        'CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑。' + (bubble ? '由此算得 CaCO₃ 为 2.98 ÷ 2 = 1.49 mmol，即 0.149 g。'
          : '由此算得 CaCO₃ 为 3.00 ÷ 2 = 1.50 mmol，即 0.150 g。'),
        bubble ? '推算质量分数为 0.149 ÷ 0.200 × 100% = 74.5%。实际是 75.0%。高估余酸，就会低估被样品消耗的盐酸。'
          : '推算质量分数为 0.150 ÷ 0.200 × 100% = 75.0%。这次推算值和实际值相等。'
      ]
    };
  }

  function removal(concentrated) {
    const initial = concentrated ? 400 : 100;
    return {
      id: 'pair-rate-' + initial,
      topic: 'challenge', lesson: '01', title: concentrated ? '改变进水中的钙浓度' : '处理一升硬水',
      stem: '一份 1.00 L 水样经处理后，体积保持不变。每种离子的去除率都以该离子处理前的质量为基准。\n' +
        'Ca²⁺ 浓度从 ' + initial + ' mg/L 降至 60 mg/L。\nMg²⁺ 浓度从 10 mg/L 降至 2 mg/L。\n' +
        '分别计算去除率，再比较两种离子的去除质量和去除率。百分数填写数字即可。',
      fields: [
        number('Ca²⁺ 去除率', concentrated ? '85' : '40', '%', '用钙浓度的下降量除以处理前的钙浓度，再写成百分数。'),
        number('Mg²⁺ 去除率', '80', '%', '分母只取原水中的镁浓度。'),
        {label:'依次选出去除质量更大、去除率更高的离子',
          options:['Ca²⁺、Mg²⁺', 'Mg²⁺、Ca²⁺', 'Ca²⁺、Ca²⁺', 'Mg²⁺、Mg²⁺'],
          answer: concentrated ? 'Ca²⁺、Ca²⁺' : 'Ca²⁺、Mg²⁺',
          hint:'把去掉的毫克数排一次，再把去除百分数排一次，按题目规定的顺序选。'}
      ],
      hint: '水样体积为 1.00 L，浓度每下降 1 mg/L，就去除了 1 mg 对应的离子。',
      steps: [
        concentrated ? '钙离子去除质量为 (400 − 60) × 1.00 = 340 mg。去除率为 340 ÷ 400 × 100% = 85%。'
          : '钙离子去除质量为 (100 − 60) × 1.00 = 40 mg。去除率为 40 ÷ 100 × 100% = 40%。',
        '镁离子去除质量为 (10 − 2) × 1.00 = 8 mg。去除率为 8 ÷ 10 × 100% = 80%。',
        concentrated ? '340 mg 大于 8 mg，85% 也大于 80%。这次两项都选 Ca²⁺。出水浓度没变，但进水中的钙更多，去掉的比例也提高了。'
          : '40 mg 大于 8 mg，40% 却小于 80%。按质量选 Ca²⁺，按去除率选 Mg²⁺。'
      ]
    };
  }

  globalThis.ChemPairs = [
    {id:'mg', title:'除镁时，氟离子去了哪里？', subtitle:'只改变出水限值，重新计算沉淀剂的用量。', questions:[magnesium(false), magnesium(true)]},
    {id:'acid', title:'返滴定中的一枚气泡', subtitle:'同一份样品，尖嘴里的气泡如何改变测定结果？', questions:[titration(false), titration(true)]},
    {id:'rate', title:'去掉得多，去除率就高吗？', subtitle:'比较钙和镁的去除效果，再换一个进水浓度。', questions:[removal(false), removal(true)]}
  ];
})();
