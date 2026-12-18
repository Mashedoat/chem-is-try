// A short check addresses one observable difficulty. Only a direct choice can
// carry evidence here. A wrong number on its own may have several explanations.
(() => {
 'use strict';
 const pool={direction:[],atoms:[],species:[],hydrogen:[],lcm:[]};
 const num=(label,answer,unit,hint)=>({label,answer:String(answer),unit,hint,mode:'number'});
 function add(skill,reactionId,title,stem,fields,hint,steps){
  pool[skill].push({id:'micro-'+skill+'-'+reactionId,kind:'micro',skill,topic:'writing',reactionId,
   lesson:'00',title,stem,fields,hint,steps});
 }
 function either(label,options,answer,hint,skill){
  return {label,options,answer,hint,evidence:{[options.find(x=>x!==answer)]:skill}};
 }

 // One change at a time. A reversed direction is visible directly in the response.
 for(const [id,from,to,change,kind,equation] of [
  ['zn-zn2','Zn','Zn²⁺','0 价升至 +2 价','失电子','Zn → Zn²⁺ + 2e⁻'],
  ['fe3-fe2','Fe³⁺','Fe²⁺','+3 价降至 +2 价','得电子','Fe³⁺ + e⁻ → Fe²⁺'],
  ['ag-agplus','Ag','Ag⁺','0 价升至 +1 价','失电子','Ag → Ag⁺ + e⁻'],
  ['cu2-cu','Cu²⁺','Cu','+2 价降至 0 价','得电子','Cu²⁺ + 2e⁻ → Cu']
 ]){
  add('direction',id,'先看转化方向',from+' 变成 '+to+'。只判断这一步，暂时不用算个数。',
   [either(from+' 在这一步怎样变化？',['得电子','失电子'],kind,'电子带负电。比较前后的电荷。','direction')],
   '先看起点和终点。电荷向更正的方向变，还是向更负的方向变？',
   ['化合价从 '+change+'，因此'+kind+'。','半反应为 '+equation+'。']);
 }

 // Include both the diatomic factor and a separate coefficient to disambiguate the two.
 for(const [id,source,product,element,initial,final,molecules] of [
  ['cl2-cl','Cl₂','Cl⁻','Cl',0,-1,1],
  ['o2-water','O₂','H₂O','O',0,-2,1],
  ['peroxide-water','H₂O₂','H₂O','O',-1,-2,1],
  ['peroxide-oxygen','H₂O₂','O₂','O',-1,0,2]
 ]){
  const perAtom=Math.abs(final-initial),atoms=2*molecules,kind=final>initial?'失去':'得到';
  const label=x=>String(x).replace('-','−');
  add('atoms',id,'从一个原子数到全部',
   molecules+' 个 '+source+' 分子中的 '+element+' 原子全部转入 '+product+'。'+element+' 从 '+label(initial)+' 价变到 '+label(final)+' 价。',
   [num('变价的 '+element+' 原子共有',atoms,'个','分子个数乘每个分子里的目标原子数。'),
    num('这些原子合计'+kind+'的电子数',atoms*perAtom,'个','每个原子的变价幅度要乘上变价原子总数。')],
   '先圈出分子式中 '+element+' 右下角的数字，再看一共有几个分子。',
   [molecules+' × 2 = '+atoms+'，共有 '+atoms+' 个 '+element+' 原子变价。',
    '每个 '+element+' 原子'+kind+' '+perAtom+' 个电子，合计 '+atoms+' × '+perAtom+' = '+(atoms*perAtom)+' 个。']);
 }

 for(const [id,story,question,metal,ion,answer,formula,why] of [
  ['zn-cu','锌片放入硫酸铜溶液，表面出现红色的铜。','反应前溶液里参与反应的是哪种含铜微粒？',
   'Cu','Cu²⁺','Cu²⁺','Cu²⁺ + 2e⁻ → Cu','铜原来在溶液中以离子形式存在，得到电子后成为金属铜。'],
  ['cu-ag','铜丝放入硝酸银溶液，表面出现银，溶液里有了 Cu²⁺。','哪种含铜微粒放出了电子？',
   'Cu','Cu²⁺','Cu','Cu → Cu²⁺ + 2e⁻','铜丝里的铜原子失去电子，进入溶液后才成为铜离子。'],
  ['agplus-ag','一枚银饰表面又镀上了一层银，镀液里的 Ag⁺ 逐渐减少。','新镀上的银层由哪种微粒得到电子形成？',
   'Ag','Ag⁺','Ag⁺','Ag⁺ + e⁻ → Ag','银离子得到电子后成为银原子，留在银饰表面。'],
  ['zn-zn2','一片锌在反应中逐渐变薄，溶液里出现了 Zn²⁺。','失电子之前，锌以哪种形式存在于锌片中？',
   'Zn','Zn²⁺','Zn','Zn → Zn²⁺ + 2e⁻','锌片里的锌原子失去电子，有了正电荷才成为锌离子。']
 ]){
  add('species',id,'分清反应前和反应后',story,
   [either(question,[metal,ion],answer,'题目问的是哪一个时刻、哪一个位置？','species')],
   '在纸上把固体表面和溶液分开，标出反应前后的微粒。',[why,formula+'。']);
 }

 for(const [id,lhs,rhs,oxygen,hydrogen,electrons] of [
  ['permanganate-mn2','MnO₄⁻','Mn²⁺',4,8,5],
  ['peroxide-water','H₂O₂','2H₂O',0,2,2],
  ['chlorate-clo2','ClO₃⁻','ClO₂',1,2,1],
  ['nitrate-no','NO₃⁻','NO',2,4,3]
 ]){
  const coeff=x=>x===1?'':String(x);
  const water=oxygen?' + '+coeff(oxygen)+'H₂O':'';
  const eq=lhs+' + '+hydrogen+'H⁺ + '+coeff(electrons)+'e⁻ → '+rhs+water;
  const body=lhs+' + aH⁺ + '+coeff(electrons)+'e⁻ → '+rhs+(oxygen?' + bH₂O':'');
  const fields=[];
  if(oxygen) fields.push(num('水的系数 b',oxygen,'','数一数等号右边比左边少几个氧。系数为 1 也填。'));
  fields.push(num('H⁺ 的系数 a',hydrogen,'','数清水中的氢，再扣掉反应物已经带来的氢。'));
  add('hydrogen',id,'酸性条件下补齐原子','只填空缺的系数，系数为 1 也要填。\n'+body,fields,
   '先数氧，用 H₂O 补齐。再数氢，用 H⁺ 补齐。',
   [oxygen?'右侧缺 '+oxygen+' 个氧，要补 '+oxygen+' 个 H₂O。因此 a = 2 × '+oxygen+' = '+hydrogen+'。':
    '氧已配平。右边有 4 个氢，左边的 H₂O₂ 已有 2 个氢，再补 2 个 H⁺ 即可。',eq+'。']);
 }

 for(const [id,give,take,total] of [
  ['batch-2-3',2,3,6],['batch-5-2',5,2,10],['batch-2-4',2,4,4],['batch-1-3',1,3,3]
 ]){
  add('lcm',id,'两边各重复几次？','甲式每次失去 '+give+' 个电子，乙式每次得到 '+take+' 个电子。把两式相加，要求电子全部消去，倍数取最小正整数。',
   [num('甲式要乘',total/give,'','先找两个电子数的最小公倍数，再除以甲式每次放出的个数。'),
    num('乙式要乘',total/take,'','先核对放出电子的总数，再除以乙式每次接收的个数。')],
   '分别列出 '+give+' 和 '+take+' 的正整数倍，找第一个相同的数。',
   [give+' 和 '+take+' 的最小公倍数是 '+total+'。','甲式乘 '+total/give+'，乙式乘 '+total/take+'。两边各有 '+total+' 个电子，可以消去。']);
 }

 // Only the visible story and requested quantity appear before the learner asks for help.
 const unseen=[];
 function scene(id,difficulty,title,stem,label,amount,hint,steps){
  unseen.push({id:'unseen-'+id,topic:'transfer',kind:'unseen',reactionId:id,difficulty,lesson:'00',
   title,stem,fields:[num(label,amount,'mol',hint)],hint,steps});
 }
 scene('ni-cu',1,'金属片上的红色薄层',
  '一片镍浸入蓝色溶液。蓝色来自 Cu²⁺，反应后镍表面析出铜，溶液中出现 Ni²⁺。只发生这个反应。若析出 0.4 mol 铜，有多少镍进入溶液？',
  '进入溶液的镍',0.4,'比较一个 Ni 变成 Ni²⁺ 和一个 Cu²⁺ 变成 Cu 时的电荷变化。',
  ['Ni → Ni²⁺ + 2e⁻，Cu²⁺ + 2e⁻ → Cu。','一个镍原子恰好对应一个铜原子，所以有 0.4 mol 镍进入溶液。']);
 scene('fe-ag',1,'银色的细晶',
  '实验记录中，一根铁丝表面出现了 0.6 mol 银。银来自溶液中的 Ag⁺，铁只以 Fe²⁺ 的形式进入溶液，不发生其他反应。铁丝中的铁消耗了多少？',
  '消耗的铁',0.3,'分别写出铁原子和银离子的变化，看看一个铁原子对应几个银原子。',
  ['Fe → Fe²⁺ + 2e⁻，Ag⁺ + e⁻ → Ag。','1 mol 铁提供的电子能让 2 mol 银离子变成银，消耗的铁为 0.6 ÷ 2 = 0.3 mol。']);
 scene('br-iodide',1,'一瓶变色的溶液',
  '向含 I⁻ 的溶液中加入少量溴水。Br₂ 变成 Br⁻，I⁻ 变成 I₂。忽略其他反应。若有 0.3 mol Br₂ 参与反应，生成多少 I₂？',
  '生成的 I₂',0.3,'分别看 1 个溴分子变成溴离子和生成 1 个碘分子时转移多少电子。',
  ['Br₂ + 2e⁻ → 2Br⁻，2I⁻ → I₂ + 2e⁻。','每消耗 1 mol Br₂ 生成 1 mol I₂，所以生成 0.3 mol I₂。']);
 scene('m-cu',2,'蓝色溶液里的金属片',
  '某金属 M 浸入蓝色溶液后，表面析出红色金属，溶液中出现 M³⁺。蓝色来自 Cu²⁺，红色金属为铜。只发生这个反应。每析出 3 mol 铜，有多少 M 进入溶液？',
  '进入溶液的 M',2,'把 M 原子变为 M³⁺ 和 Cu²⁺ 变为 Cu 的过程分开写。',
  ['Cu²⁺ + 2e⁻ → Cu。析出 3 mol Cu 需 3 × 2 = 6 mol 电子。','M → M³⁺ + 3e⁻。1 mol M 提供 3 mol 电子，因此有 6 ÷ 3 = 2 mol M 进入溶液。']);
 scene('al-ni',2,'收集到的灰色粉末',
  '某简化实验中，铝片与含 Ni²⁺ 的溶液反应，消耗 0.4 mol 铝。铝全部转成 Al³⁺，Ni²⁺ 转成金属镍。忽略其他反应。收集到多少镍？',
  '收集到的镍',0.6,'从已知的铝出发，先求它给出的电子总量。',
  ['Al → Al³⁺ + 3e⁻。0.4 mol Al 给出 0.4 × 3 = 1.2 mol 电子。','Ni²⁺ + 2e⁻ → Ni。每析出 1 mol 镍需要 2 mol 电子，因此收集到 1.2 ÷ 2 = 0.6 mol 镍。']);
 scene('gold-cu',2,'铜片上的金色薄膜',
  '在一个简化模型中，溶液中的 Au³⁺ 在铜片表面变成金，铜以 Cu²⁺ 的形式进入溶液。只发生这一个反应。若薄膜中有 0.2 mol 金，铜片中的铜消耗了多少？',
  '消耗的铜',0.3,'从已经出现的金出发，想想这些金原子是怎样生成的。',
  ['Au³⁺ + 3e⁻ → Au。0.2 mol Au 共接受 0.2 × 3 = 0.6 mol 电子。','Cu → Cu²⁺ + 2e⁻。每消耗 1 mol 铜给出 2 mol 电子，因此消耗 0.6 ÷ 2 = 0.3 mol 铜。']);
 globalThis.ChemMicro={pool,unseen};
})();
