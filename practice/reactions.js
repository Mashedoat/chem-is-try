// 题型、题号与反应分开。新题直接写 reactionId，旧题由这里的稳定题号兼容。
(() => {
  'use strict';
  const legacy = new Map();
  function bind(reaction, keys) {
    for (const key of keys.split(' ')) legacy.set(key, reaction);
  }

  bind('fe-peroxide', 'write-iron half-iron bridge-peroxide-iron bridge-peroxide-iron-write balance-iron-peroxide');
  bind('chlorate-peroxide', 'write-chlorate half-chlorate bridge-peroxide-chlorate bridge-peroxide-chlorate-write');
  bind('zn-cu', 'write-cell strength-metal electrode-zinc electrode-salt-bridge');
  bind('cu-ag', 'write-silver');
  bind('fe-iodide', 'write-iodide');
  bind('permanganate-iron', 'write-permanganate strength-coexist redox-iron');
  bind('zn-ag', 'redox-zinc-silver');
  bind('iodide-iodine', 'redox-iodide');
  bind('peroxide-water', 'redox-peroxide-gain');
  bind('peroxide-oxygen', 'redox-peroxide-loss');
  bind('permanganate-mn2', 'redox-permanganate');
  bind('permanganate-mno2', 'redox-manganese-dioxide');
  bind('dichromate-cr3', 'redox-dichromate');
  bind('o2-hydroxide', 'redox-oxygen-base');
  bind('hypochlorite-chloride', 'redox-hypochlorite');
  bind('sulfite-sulfate-base', 'redox-sulfite');

  bind('mno2-hcl', 'bridge-mno2');
  bind('nf3-water', 'bridge-nf3');
  bind('so2-iodine', 'bridge-so2');
  bind('permanganate-hcl', 'bridge-cl-total');
  bind('sodium-peroxide-co2', 'bridge-peroxide-split');
  bind('fe-iodide-bromine', 'strength-iodide strength-iodide-reverse');
  bind('chlorine-iron-copper', 'strength-chain');
  bind('cl-iodide', 'strength-mixture');
  bind('cl-iron-bromide', 'strength-bromide');
  bind('br-iodide', 'strength-direction');

  bind('carbon-nitric-conc', 'balance-carbon');
  bind('cu-nitric-conc', 'balance-copper-conc');
  bind('cu-nitric-dilute', 'balance-copper-dilute');
  bind('pyrite-oxygen', 'balance-pyrite');
  bind('chlorine-hot-alkali', 'balance-chlorine');
  bind('permanganate-oxalate', 'balance-oxalate');
  bind('permanganate-peroxide', 'balance-permanganate-peroxide');
  bind('hypochlorite-ferrate', 'balance-ferrate');
  bind('dichromate-hcl', 'balance-dichromate');
  bind('cu-plating', 'electrode-plating electrode-copper-oxidation');
  bind('water-electrolysis', 'electrode-water');
  bind('o2-water', 'electrode-fuel-acid');
  bind('h2-water-base', 'electrode-fuel-base');
  bind('metal-reversible', 'electrode-reverse');

  // 同一反应的不同设问仍保留各自题号。只凭同一种试剂不能把两道题合并。
  bind('so2-oxygen', 'rate-intersection rate-oxygen transfer-rate');
  bind('ammonia-synthesis', 'rate-temperature rate-catalyst rate-ammonia rate-molar-mass');
  bind('methane-reforming', 'rate-ratio transfer-ratio');
  bind('peroxide-decomposition', 'rate-minutes');
  bind('mg-fluoride', 'pair-mg application-fluoride transfer-fluoride');
  bind('ca-fluoride', 'ksp-common');
  bind('ag-chloride', 'ksp-ion');
  bind('carbonate-back-titration', 'pair-acid-clear pair-acid-bubble transfer-acid titration-sample titration-error titration-portion');
  bind('hcl-naoh', 'titration-rinse titration-reading ion-neutral');
  bind('sulfuric-naoh', 'titration-sulfur');
  bind('sodium-carbonate', 'conservation-sodium-carbonate conservation-carbon-proton');
  bind('acetic-acid', 'ion-dilution ion-common');
  bind('acetate-hydrolysis', 'conservation-acetate');
  bind('ammonium-chloride', 'ion-ammonium conservation-ammonium');

  // 组合比较题会同时展示多条反应。预习的小例子也可能提前透露答案。
  const groups = new Map([
    ['fe-iodide-bromine', ['fe-iodide', 'br-iron']],
    ['chlorine-iron-copper', ['cl-iron', 'fe3-cu', 'fe-cu']],
    ['cl-iron-bromide', ['cl-iron', 'cl-bromide']]
  ]);
  const examples = new Map();
  function example(key, main, extra) {
    bind(main, key);
    if (extra) examples.set(key, extra);
  }
  example('peek-bridge-0', 'fe-cu', 'zn-cu');
  example('peek-bridge-1', 'al-al3', 'fe2-fe3');
  example('peek-bridge-2', 'fe-ag', 'mg-cu');
  example('peek-redox-0', 'zn-zn2', 'fe2-fe3');
  example('peek-redox-1', 'zn-cu');
  example('peek-redox-2', 'agplus-ag', 'fe3-fe2');
  example('peek-strength-0', 'fe-cu', 'zn-cu');
  example('peek-strength-1', 'fe-cu', 'zn-cu');
  example('peek-strength-2', 'br-iodide', 'cl-bromide');
  example('peek-balance-0', 'permanganate-iron', 'al-cu');
  example('peek-balance-1', 'al-ag', 'zn-ag');
  example('peek-balance-2', 'fe2-fe3', 'iodide-iodine');
  example('peek-electrode-0', 'zn-cu');
  example('peek-electrode-1', 'mg-mg2', 'zn-cu');
  example('peek-electrode-2', 'cu2-cu', 'agplus-ag');
  example('peek-application-0', 'mg-fluoride');
  example('peek-ksp-0', 'mg-fluoride', 'ag-chloride');
  example('peek-ksp-1', 'ag-chloride');
  example('peek-ksp-2', 'ag-chloride');
  example('peek-ion-2', 'ammonium-chloride', 'acetate-hydrolysis');
  example('peek-titration-0', 'hcl-naoh');
  example('peek-titration-2', 'sulfuric-naoh');
  examples.set('rate-molar-mass', 'hi-synthesis');

  // 单独建表以区分方向和介质。例如铜片失电子与铜离子得电子不能互相代替。
  const halves = new Map([
    ['fe-peroxide', ['fe2-fe3', 'peroxide-water']],
    ['chlorate-peroxide', ['peroxide-oxygen', 'chlorate-clo2']],
    ['permanganate-iron', ['fe2-fe3', 'permanganate-mn2']],
    ['permanganate-hcl', ['chloride-chlorine', 'permanganate-mn2']],
    ['mno2-hcl', ['chloride-chlorine', 'mno2-mn2']],
    ['so2-iodine', ['so2-sulfate', 'iodine-iodide']],
    ['fe-iodide', ['fe3-fe2', 'iodide-iodine']],
    ['br-iron', ['br2-br', 'fe2-fe3']],
    ['cl-iron', ['cl2-cl', 'fe2-fe3']],
    ['cl-bromide', ['cl2-cl', 'bromide-bromine']],
    ['cl-iodide', ['cl2-cl', 'iodide-iodine']],
    ['br-iodide', ['br2-br', 'iodide-iodine']],
    ['fe3-cu', ['fe3-fe2', 'cu-cu2']],
    ['ce-iron', ['fe2-fe3', 'ce4-ce3']],
    ['sn-iron', ['sn2-sn4', 'fe3-fe2']],
    ['zn-cu', ['cu2-cu', 'zn-zn2']],
    ['cu-ag', ['cu-cu2', 'agplus-ag']],
    ['zn-ag', ['zn-zn2', 'agplus-ag']],
    ['fe-cu', ['fe-fe2', 'cu2-cu']],
    ['fe-ag', ['fe-fe2', 'agplus-ag']],
    ['mg-cu', ['mg-mg2', 'cu2-cu']],
    ['al-cu', ['al-al3', 'cu2-cu']],
    ['al-ag', ['al-al3', 'agplus-ag']],
    ['ni-cu', ['ni-ni2', 'cu2-cu']],
    ['m-cu', ['m-m3', 'cu2-cu']],
    ['al-ni', ['al-al3', 'ni2-ni']],
    ['gold-cu', ['cu-cu2', 'au3-au']],
    ['cu-plating', ['cu-cu2', 'cu2-cu']],
    ['carbon-nitric-conc', ['carbon-co2', 'nitrate-no2']],
    ['cu-nitric-conc', ['cu-cu2', 'nitrate-no2']],
    ['cu-nitric-dilute', ['cu-cu2', 'nitrate-no']],
    ['chlorine-hot-alkali', ['cl2-cl', 'chlorine-chlorate']],
    ['permanganate-oxalate', ['oxalate-co2', 'permanganate-mn2']],
    ['permanganate-peroxide', ['peroxide-oxygen', 'permanganate-mn2']],
    ['hypochlorite-ferrate', ['hypochlorite-chloride', 'feoh3-ferrate']],
    ['dichromate-hcl', ['chloride-chlorine', 'dichromate-cr3']]
  ]);
  const single = new Set(['ag-agplus', 'o2-water', 'o2-hydroxide', 'h2-water-base',
    'permanganate-mno2', 'sulfite-sulfate-base']);
  for (const pair of halves.values()) for (const half of pair) single.add(half);

  function id(q) {
    if (q && q.reactionId) return q.reactionId;
    const key = q && q.id;
    if (!key || typeof key !== 'string') return '';
    // 预习末尾的数字区分题目，先按完整题号匹配，再处理带数值参数的旧题。
    return legacy.get(key) || legacy.get(key.replace(/(?:-\d+(?:\.\d+)?)+$/, '')) || '';
  }
  function ids(q) {
    const main = id(q);
    if (!main) return [];
    const result = [main, ...(groups.get(main) || [])];
    if (examples.has(q.id)) result.push(examples.get(q.id));
    return result;
  }
  function parts(q) {
    const result = new Set();
    for (const key of ids(q)) {
      if (single.has(key)) result.add(key);
      else for (const half of halves.get(key) || []) result.add(half);
    }
    return [...result];
  }
  globalThis.ChemReactions = {id, ids, parts};
})();
