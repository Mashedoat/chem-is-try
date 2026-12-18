// Reverse practice: identify a role, combine given half-equations, or check a proposed line.
(() => {
'use strict';
const samples=[];
const choice=(label,options,answer,hint)=>({label,options:[...options],answer,hint});
const formula=(mode,label,answer,tokens,hint)=>({mode,label,answer,tokens,hint});
function roles(reactionId,title,equation,options,donor,receiver,n,steps) {
  samples.push({
    id:'roles-'+reactionId,reactionId,kind:'roles',topic:'writing',lesson:'00',title,
    stem:'已知反应按下式发生。回想锌铜原电池，在反应物中找出扮演相同角色的微粒。\n'+equation,
    fields:[
      choice('谁扮演锌原子的角色？',options,donor,'锌原子变成 Zn²⁺。找出化合价同样升高的元素。'),
      choice('谁扮演铜离子的角色？',options,receiver,'放电时，铜片表面出现新生成的铜。想一想反应开始时是哪种微粒接收电子。')
    ],
    hint:'先找反应前的微粒，再追踪它们各自变成了什么。',
    flow:[donor,receiver,n],steps
  });
}
roles('fe-cu','铁片上的红色金属','Fe + Cu²⁺ → Fe²⁺ + Cu',['Fe²⁺','Cu²⁺','Fe','Cu'],'Fe','Cu²⁺',2,
  ['Fe 从 0 价升到 +2 价，Fe → Fe²⁺ + 2e⁻，它和锌一样给出电子。',
   'Cu²⁺ + 2e⁻ → Cu。接收电子的是溶液中的 Cu²⁺，红色的 Cu 是产物。']);
roles('br-iodide','换成两种卤素','Br₂ + 2I⁻ → 2Br⁻ + I₂',['Br₂','I₂','I⁻','Br⁻'],'I⁻','Br₂',2,
  ['2I⁻ → I₂ + 2e⁻。I 从 −1 价升到 0 价，是 I⁻ 给出电子。',
   'Br₂ + 2e⁻ → 2Br⁻。Br 从 0 价降到 −1 价，接收电子的是 Br₂。']);
roles('sn-iron','溶液中都是阳离子','2Fe³⁺ + Sn²⁺ → 2Fe²⁺ + Sn⁴⁺',['Fe²⁺','Sn⁴⁺','Fe³⁺','Sn²⁺'],'Sn²⁺','Fe³⁺',2,
  ['Sn²⁺ → Sn⁴⁺ + 2e⁻。锡的化合价升高，Sn²⁺ 扮演锌的角色。',
   'Fe³⁺ + e⁻ → Fe²⁺。铁的化合价降低，两个 Fe³⁺ 共接收两个电子。']);

function join(reactionId,title,first,second,n,answer,tokens,steps){
  samples.push({
    id:'join-'+reactionId,reactionId,kind:'synthesize',topic:'writing',lesson:'00',title,
    stem:'已知同一反应的两条半反应。\n① '+first+'\n② '+second+'\n请合并成总离子方程式，约去两边共有的微粒。',
    fields:[
      {mode:'number',label:'按最简整数比，转移几个电子？',unit:'个',answer:String(n),
       hint:'找两条半反应中电子数的最小公倍数。只数交出去的那一份。'},
      formula('net','总离子方程式',answer,tokens,'把需要放大的半反应整条乘上倍数，然后合并、约去电子，再检查其他相同微粒。')
    ],
    hint:'让一条半反应放出的电子数正好等于另一条接收的电子数。',
    steps:[...steps,'总离子方程式为 '+answer+'。']
  });
}
join('zn-cu','从两个电极回到总反应',
  'Zn → Zn²⁺ + 2e⁻','Cu²⁺ + 2e⁻ → Cu',2,
  'Zn + Cu²⁺ → Zn²⁺ + Cu',['Zn','Cu²⁺','Zn²⁺','Cu'],
  ['① 放出 2 个电子，② 接收 2 个电子，已经相等。两个电子从锌转给铜离子，只计一次。',
   '两式相加，约去两边的 2e⁻。两边总电荷都是 +2。']);
join('cu-ag','一条半反应要写几次？',
  'Ag⁺ + e⁻ → Ag','Cu → Cu²⁺ + 2e⁻',2,
  'Cu + 2Ag⁺ → Cu²⁺ + 2Ag',['Cu','Ag⁺','Cu²⁺','Ag'],
  ['① 每次接收 1 个电子，② 每次放出 2 个电子。最小公倍数是 2。',
   '把①整体乘 2，得到 2Ag⁺ + 2e⁻ → 2Ag。加上②并消去电子，两边总电荷均为 +2。']);
join('ce-iron','两个离子都变了价',
  'Fe²⁺ → Fe³⁺ + e⁻','Ce⁴⁺ + e⁻ → Ce³⁺',1,
  'Fe²⁺ + Ce⁴⁺ → Fe³⁺ + Ce³⁺',['Fe²⁺','Ce⁴⁺','Fe³⁺','Ce³⁺'],
  ['① 给出 1 个电子，② 恰好接收 1 个电子。两式都不用放大。',
   '相加后消去电子。左边总电荷 +2 + 4 = +6，右边为 +3 + 3 = +6。']);
join('fe-iodide','从碘离子到碘分子',
  '2I⁻ → I₂ + 2e⁻','Fe³⁺ + e⁻ → Fe²⁺',2,
  '2Fe³⁺ + 2I⁻ → 2Fe²⁺ + I₂',['Fe³⁺','I⁻','Fe²⁺','I₂'],
  ['① 放出 2 个电子。② 每次只接收 1 个电子，所以②要乘 2。',
   '两个 Fe³⁺ 生成两个 Fe²⁺。① 已配平，仍为两个 I⁻ 生成一个 I₂。']);
join('fe-peroxide','保留酸性溶液中的氢离子',
  'Fe²⁺ → Fe³⁺ + e⁻','H₂O₂ + 2H⁺ + 2e⁻ → 2H₂O',2,
  '2Fe²⁺ + H₂O₂ + 2H⁺ → 2Fe³⁺ + 2H₂O',['Fe²⁺','Fe³⁺','H₂O₂','H⁺','H₂O'],
  ['② 接收 2 个电子，① 要乘 2。两个 Fe²⁺ 各给出 1 个电子。',
   '相加后消去 2e⁻。2H⁺ 只出现在左边，需要保留。两边总电荷都是 +6。']);
join('chlorate-peroxide','两边都出现了氢离子',
  'H₂O₂ → O₂ + 2H⁺ + 2e⁻','ClO₃⁻ + 2H⁺ + e⁻ → ClO₂ + H₂O',2,
  'H₂O₂ + 2ClO₃⁻ + 2H⁺ → O₂ + 2ClO₂ + 2H₂O',['H₂O₂','O₂','H⁺','ClO₃⁻','ClO₂','H₂O'],
  ['① 给出 2 个电子，所以②要乘 2，成为 2ClO₃⁻ + 4H⁺ + 2e⁻ → 2ClO₂ + 2H₂O。',
   '两式相加，先消去电子。左边的 4H⁺ 和右边的 2H⁺ 再约去 2H⁺，左边还剩 2H⁺。']);
join('permanganate-iron','酸性溶液中的两条半反应',
  'MnO₄⁻ + 8H⁺ + 5e⁻ → Mn²⁺ + 4H₂O','Fe²⁺ → Fe³⁺ + e⁻',5,
  'MnO₄⁻ + 8H⁺ + 5Fe²⁺ → Mn²⁺ + 4H₂O + 5Fe³⁺',['MnO₄⁻','H⁺','Fe²⁺','Mn²⁺','H₂O','Fe³⁺'],
  ['① 接收 5 个电子，② 只放出 1 个电子，故②整体乘 5。',
   '相加并消去电子。左边总电荷为 −1 + 8 + 10 = +17，右边为 +2 + 15 = +17。']);

function repair(key,reactionId,title,attempt,element,atomOK,chargeOK,directionOK,instruction,answer,tokens,steps){
  const yesNo=['是','否'];
  samples.push({
    id:'repair-'+key,reactionId,kind:'repair',topic:'writing',lesson:'00',title,
    stem:'同学按题目要求的反应方向写下了这条半反应。\n'+attempt+'\n先检查原式，再修正。'+instruction,
    fields:[
      choice(element+'原子数守恒吗？',yesNo,atomOK?'是':'否','数一数两边的原子，系数和下标都要算。'),
      choice('两边的总电荷相等吗？',yesNo,chargeOK?'是':'否','电子带一个单位负电荷。把每种微粒的电荷乘上它前面的系数，再分别相加。'),
      choice('只看电子所在的一侧，方向符合化合价变化吗？',yesNo,directionOK?'是':'否','先看变价元素升价还是降价。暂时不考虑电子个数。'),
      formula('equation','写出修正后的半反应',answer,tokens,'保留题目中给出的转化方向。修正后再检查原子和电荷。')
    ],
    hint:'把原子数、电荷和电子方向分开检查。某一项通过，其他项也要逐一核对。',
    steps:[...steps,'修正后为 '+answer+'。']
  });
}
repair('fe2-fe3','fe2-fe3','检查亚铁离子这一行',
  'Fe²⁺ + e⁻ → Fe³⁺','铁',true,false,false,'只移动一个微粒，不改系数。',
  'Fe²⁺ → Fe³⁺ + e⁻',['Fe²⁺','Fe³⁺'],
  ['左右各有 1 个铁原子。原式左边总电荷为 +2 − 1 = +1，右边为 +3。',
   '铁从 +2 价升到 +3 价，失去 1 个电子。把 e⁻ 移到右边，右边总电荷变成 +3 − 1 = +2。']);
repair('zn-zn2','zn-zn2','检查锌溶解这一行',
  'Zn → Zn²⁺ + e⁻','锌',true,false,true,'只改一个系数。',
  'Zn → Zn²⁺ + 2e⁻',['Zn','Zn²⁺'],
  ['两边各有 1 个锌原子。原式左边总电荷为 0，右边为 +2 − 1 = +1。',
   '锌从 0 价升到 +2 价，电子写在右边的方向正确。每个锌原子要放出 2 个电子。']);
repair('cu2-cu','cu2-cu','检查铜析出这一行',
  'Cu²⁺ → Cu + 2e⁻','铜',true,false,false,'只移动一项，不改系数。',
  'Cu²⁺ + 2e⁻ → Cu',['Cu²⁺','Cu'],
  ['两边各有 1 个铜原子。原式左边总电荷为 +2，右边为 −2。',
   '铜从 +2 价降到 0 价，需要得到 2 个电子。把 2e⁻ 移到左边，两边总电荷就都是 0。']);
repair('iodide','iodide-iodine','检查碘分子这一行',
  'I⁻ → I₂ + e⁻','碘',false,true,true,'保留所有微粒的位置，只改系数。',
  '2I⁻ → I₂ + 2e⁻',['I⁻','I₂'],
  ['原式左边有 1 个碘原子，右边有 2 个。尽管两边总电荷恰好都是 −1，原子数仍不守恒。',
   '碘从 −1 价升到 0 价，电子方向正确。每个 I⁻ 给出 1 个电子，生成一个 I₂ 要用两个 I⁻，共放出 2 个电子。']);
repair('peroxide','peroxide-water','检查酸性溶液中的一行',
  'H₂O₂ + 2e⁻ → 2H₂O','氢',false,false,true,'酸性条件下只需补上一种离子。',
  'H₂O₂ + 2H⁺ + 2e⁻ → 2H₂O',['H₂O₂','H⁺','H₂O'],
  ['原式左边有 2 个氢原子，右边有 4 个。原式左边总电荷为 −2，右边为 0。',
   '氧从 −1 价降到 −2 价，电子方向正确。在左边补 2H⁺，氢原子数和总电荷就同时守恒。']);
globalThis.ChemReverse={samples,byId:id=>samples.find(q=>q.id===id)};
})();
