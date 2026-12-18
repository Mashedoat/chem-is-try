// Use the Zn/Cu cell as a memory aid, then remove the cues.
// The labels refer to electron transfer roles only. These reactions need not be cells.
(() => {
'use strict';
const formula=(label,answer,hint,tokens)=>({label,answer,hint,mode:'equation',tokens});
const cell={
 id:'write-cell',topic:'writing',lesson:'00',title:'把锌铜原电池拆开',
 stem:'锌片浸在 ZnSO₄ 溶液中，铜片浸在 CuSO₄ 溶液中。用盐桥和导线连好，电池放电。锌片变轻，铜片变重。请凭记忆写出两条电极反应式。',
 fields:[
  formula('锌片上','Zn → Zn²⁺ + 2e⁻','锌片上的原子进入溶液后，带了几个正电荷？',['Zn','Zn²⁺']),
  formula('铜片上','Cu²⁺ + 2e⁻ → Cu','哪种离子从溶液里来到铜片上？',['Cu','Cu²⁺'])
 ],
 hint:'锌原子变成锌离子，电子流出锌片。铜离子得到这些电子，变成铜原子。先在两边写出物质，再用电子把电荷配平。',
 flow:['Zn','Cu²⁺',2],
 steps:['锌片变轻，Zn 失去 2 个电子，Zn → Zn²⁺ + 2e⁻。写成 Zn − 2e⁻ → Zn²⁺ 也可以。','铜片变重，溶液中的 Cu²⁺ 得到 2 个电子，Cu²⁺ + 2e⁻ → Cu。','把两式相加，左右的 2e⁻ 抵消，得到 Zn + Cu²⁺ → Zn²⁺ + Cu。下一题只借用这里的分工，溶液中也可以直接发生电子转移。']
};
const samples=[cell];
function pair(id,title,stem,tag,other,donor,receiver,e,notes,eq,hint){
 samples.push({id:'write-'+id,topic:'writing',title,stem,lesson:'00',fields:[tag,other],
  flow:[donor,receiver,e],hint,steps:[...notes,'相加后消去电子，得到 '+eq+'。']});
}
pair('iron','谁站在锌那一边？',
 '酸性溶液中，Fe²⁺ 和 H₂O₂ 反应，产物是 Fe³⁺ 和 H₂O。想想锌铜原电池的分工。请分别写出两条半反应，可用 H⁺ 和 H₂O 配平。',
 formula('锌那半边 · 谁把电子给出去？','Fe²⁺ → Fe³⁺ + e⁻','从 +2 价变到 +3 价，要送走几个电子？',['Fe²⁺','Fe³⁺']),
 formula('铜那半边 · 谁接住电子？','H₂O₂ + 2H⁺ + 2e⁻ → 2H₂O','先数氧原子，再补 H⁺，最后检查电荷。',['H₂O₂','H⁺','H₂O']),
 'Fe²⁺','H₂O₂',2,
 ['Fe²⁺ 相当于锌，失电子，作还原剂。每个 Fe²⁺ 只给出 1 个电子。','H₂O₂ 相当于铜离子。氧从 −1 价降到 −2 价，两个氧一共得到 2 个电子，H₂O₂ 作氧化剂。','H₂O₂ 要变成 2H₂O，左边先补 2H⁺，再用 2e⁻ 抵消多出的正电荷。为提供 2 个电子，第一式需乘 2。'],
 '2Fe²⁺ + H₂O₂ + 2H⁺ → 2Fe³⁺ + 2H₂O',
 '锌放出电子，铜离子接收电子。先找出哪个元素升价，再看 H₂O₂ 中的两个氧各变了多少。');
pair('chlorate','过氧化氢换了搭档',
 '在酸性溶液里，H₂O₂ 与 ClO₃⁻ 反应。过氧化氢中的氧变成 O₂，氯酸根转化为 ClO₂。写出两条半反应，可用 H⁺ 和 H₂O 配平。',
 formula('H₂O₂ 参与的半反应','H₂O₂ → O₂ + 2H⁺ + 2e⁻','O₂ 是单质。过氧化氢里的氧走到这个价态，是升价还是降价？',['H₂O₂','O₂','H⁺']),
 formula('ClO₃⁻ 参与的半反应','ClO₃⁻ + 2H⁺ + e⁻ → ClO₂ + H₂O','氯酸根比 ClO₂ 多一个氧。在缺氧的一边加水。',['ClO₃⁻','ClO₂','H⁺','H₂O']),
 'H₂O₂','ClO₃⁻',2,
 ['这次 H₂O₂ 中的氧从 −1 价升到 0 价，两个氧一共失去 2 个电子。H₂O₂ 做了锌那半边的事，作还原剂。氧已守恒，右边补 2H⁺ 和 2e⁻。','Cl 从 +5 价降至 +4 价，每个 ClO₃⁻ 只接 1 个电子。先在右边补 1 个 H₂O，再在左边补 2H⁺ 和 1 个电子。第二式乘 2。','合并后，左边 4H⁺ 和右边 2H⁺ 可以约去 2H⁺。'],
 'H₂O₂ + 2ClO₃⁻ + 2H⁺ → O₂ + 2ClO₂ + 2H₂O',
 '看今天的产物。H₂O₂ 变成 O₂，先判断氧的化合价往哪边走，再决定电子写在箭头哪边。');
pair('iodide','换成溶液中的两种离子',
 'Fe³⁺ 与 I⁻ 反应生成 Fe²⁺ 和 I₂。按给出的顺序写出两条半反应。',
 formula('含铁的半反应','Fe³⁺ + e⁻ → Fe²⁺','比较铁的两个价态。',['Fe²⁺','Fe³⁺']),
 formula('含碘的半反应','2I⁻ → I₂ + 2e⁻','一个碘分子含有几个碘原子？',['I₂','I⁻']),
 'I⁻','Fe³⁺',2,
 ['I⁻ 像锌，失电子。2 个 I⁻ 才能组成一个 I₂，共给出 2 个电子。','Fe³⁺ 像铜离子，每个得到 1 个电子，含铁的一式要乘 2。'],
 '2Fe³⁺ + 2I⁻ → 2Fe²⁺ + I₂','先想哪一个离子的正电荷变少了。这次题干中排在前面的微粒也可能接收电子。');
pair('silver','铜丝表面出现了银',
 '铜丝放入硝酸银溶液，生成 Ag 和 Cu²⁺。写出电子转移涉及的两条半反应。',
 formula('含银的半反应','Ag⁺ + e⁻ → Ag','银离子变为银原子，电荷怎样变？',['Ag⁺','Ag']),
 formula('含铜的半反应','Cu → Cu²⁺ + 2e⁻','这里参加反应的是铜丝中的原子。',['Cu²⁺','Cu']),
 'Cu','Ag⁺',2,
 ['这里 Cu 失电子，扮演了锌铜原电池中锌的角色。','每个 Ag⁺ 只接收 1 个电子，要用 2 个 Ag⁺ 接住 1 个 Cu 给出的 2 个电子。'],
 'Cu + 2Ag⁺ → Cu²⁺ + 2Ag','先区分金属铜和铜离子。铜这次从什么价变到什么价？');
pair('permanganate','酸性条件下的紫色溶液',
 '酸性溶液中，MnO₄⁻ 和 Fe²⁺ 反应生成 Mn²⁺ 和 Fe³⁺。写出两条半反应，可用 H⁺ 和 H₂O 配平。',
 formula('含锰的半反应','MnO₄⁻ + 8H⁺ + 5e⁻ → Mn²⁺ + 4H₂O','4 个氧先变为 4H₂O，接着补氢。',['MnO₄⁻','Mn²⁺','H⁺','H₂O']),
 formula('含铁的半反应','Fe²⁺ → Fe³⁺ + e⁻','先看 Fe 的化合价升高了多少。',['Fe²⁺','Fe³⁺']),
 'Fe²⁺','MnO₄⁻',5,
 ['锰从 +7 价降至 +2 价。补水和氢离子后，左边总电荷为 +7，右边为 +2，左边补 5e⁻。','一个 Fe²⁺ 变为 Fe³⁺ 提供 1 个电子，含铁的一式乘 5。'],
 'MnO₄⁻ + 8H⁺ + 5Fe²⁺ → Mn²⁺ + 4H₂O + 5Fe³⁺','先用水补氧，再用 H⁺ 补氢，最后用电子补电荷。');
const byId=id=>samples.find(q=>q.id==='write-'+id);
globalThis.ChemRecall={samples,byId,writing:rng=>samples[Math.floor(rng()*samples.length)]};
})();
