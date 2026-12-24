
// The reference includes provenance and unknown values. Keep assumptions used
// in free play separate from the captured numbers and literal packet examples.

const gearByName=new Map(playerData.equipment.map(g=>[g.name,g]));
const gearBySprite=new Map(playerData.equipment.filter(g=>g.client).map(g=>[g.client.sprite,g]));
const progression=playerData.upgrades;
const jobNames=playerData.skills.map(s=>s.skill);
const qualitySlots=['weapon','body','offhand','left','right'];
const abilityData=spells.slice(0,8).map(([name])=>playerData.abilities.find(a=>a.name===name).tiers);
const defaultMyst=50000000;
const tierLimit=u=>u.rank_cap??u.ranks.findLast(r=>r.myst!=null).rank;
const upgradeSchema=[
 ['attack',173,'Hit harder! Damage +1'],['defense',174,'Reduce the damage you take. Defense +1'],
 ['weight',191,'Increases your inventory weight capacity: +250'],['hp',189,'Increase your maximum health: +25'],
 ['exp',175,'Earn more experience for every action: +20%'],['ups',237,'Earn more myst for slaying foes: +10%'],
 ['crit',205,'Chance to do critical damage: +1%'],['star',25,'Unlock the next tier of skill stars.'],
 ['dodge',157,'Increases your chance to dodge attacks: +4%'],['precision',142,'Increases your chance to land attacks: +4%'],
 ['cap',158,'Boost your level cap without reincarnating: +5 Levels'],['refund',323,'Gain back some of your spent myst after reincarnating: +10% Refunded'],
 ['ability',336,'Increase your active ability slots by 1']
].map(([n,s,d],i)=>({n,s,d,u:progression[[0,1,2,4,3,5,6,7,8,9,10,11,12][i]]}));
const modelDefaults={regenPct:0,foodCost:0,starvePct:0,variance:10,critical:2,baseHit:100,recovery:10,poisonDps:0,poisonPct:0,poisonSeconds:0,intimidateDodge:20,hitRolls:true};
let battleTuning={...modelDefaults};
function newPiece(name,full=true){
 const m=gearByName.get(name),two=playerData.weapon_classes[m?.category]?.two_handed,cap=two?10:5;
 const boost=full&&name!=='Glasteel Hammer'?cap:0;
 return {name,quality:full&&name!=='Glasteel Hammer'?3:0,attack:boost,defense:boost,
  skill:m?.slot==='weapon'?m.category:'Assassin',bonus:boost*2,
  runes:Object.fromEntries(playerData.runes.map(r=>[r.name,full?cap:0]))}
}
function newBuild(full=true){
 const defaults={'Pack Rat':20,Vitality:30,Ascension:28};
 return {level:full?200:0,stars:{},steps:0,lives:0,dust:full?60500:0,earned:0,daily:0,hunt:0,pvp:true,offsets:{},
 ranks:Object.fromEntries(progression.map(u=>[u.name,full?u.rank_cap??defaults[u.name]:0])),
 traits:full?playerData.traits.map(t=>t.name):[],
 skills:Object.fromEntries(jobNames.map(k=>[k,full?100:0])),
 gear:Object.fromEntries(qualitySlots.map((k,i)=>[k,newPiece(full?['Steel Sword','Steel Plate Armor','Steel Shield','Spiked Band','Spiked Band'][i]:'',full)]))};
}
function activeSlots(p){return p.build?1+p.build.ranks.Academic:6}
function validateBuild(b,ok,num){
 ok(b&&typeof b==='object'&&b.ranks&&b.gear&&b.skills&&b.stars&&b.offsets&&typeof b.pvp==='boolean');
 if(b.logicMyst!=null)ok(typeof b.logicMyst==='boolean');
 if(b.serenity!=null)ok(typeof b.serenity==='boolean');
 for(let k of ['level','steps','lives','dust','earned','daily','hunt'])ok(num(b[k],0,k==='level'?3000:1e10));
 for(let k of ['max','def','atk','pace'])ok(b.offsets[k]==null||num(b.offsets[k],-9999,9999));
 ok(Array.isArray(b.traits)&&b.traits.length<=12&&new Set(b.traits).size===b.traits.length&&b.traits.every(n=>playerData.traits.some(t=>t.name===n)));
 for(let u of progression)ok(num(b.ranks[u.name],0,tierLimit(u)));
 for(let n of jobNames)ok(num(b.skills[n],0,100)&&num(b.stars[n]??0,0,10));
 for(let k of qualitySlots){
  let a=b.gear[k],m=gearByName.get(a?.name);
  ok(a&&(a.name===''||m?.slot===(k==='left'||k==='right'?'accessory':k)));
  let cap=playerData.weapon_classes[m?.category]?.two_handed?10:5;
  ok(num(a.quality,0,3)&&num(a.attack,0,cap)&&num(a.defense,0,cap)&&a.runes&&jobNames.includes(a.skill)&&num(a.bonus,0,cap*2));
  for(let r of playerData.runes)ok(num(a.runes[r.name],0,cap))
 }
}
function equipped(b){
 let two=playerData.weapon_classes[gearByName.get(b.gear.weapon.name)?.category]?.two_handed;
 return qualitySlots.filter(k=>b.gear[k].name&&!(two&&k==='offhand')).map(k=>b.gear[k])
}
function equipmentLevel(a){
 const lv=gearByName.get(a.name)?.variants[a.quality].equip_level;
 return lv==null?null:lv+2*a.attack+4*a.defense+Math.floor(2*a.bonus/3)+3*playerData.runes.reduce((s,r)=>s+a.runes[r.name],0)
}
function derived(b){
 const rank=n=>b.ranks[n],trait=n=>b.traits.includes(n)?1:0;
 let max=80+b.level*2+rank('Vitality')*25+30*trait('Sturdy'),atk=1+rank('Combat Drills')+3*trait('Strong'),def=rank('Defender')+3*trait('Tough');
 const skills={},gearSkills={},runes={},cap=10+10*rank('Skill Mastery');
 let blue=0,armor='Unarmored',shield=null,weaponClass='Unarmed',delay=0;
 for(let n of jobNames){let stars=b.stars[n]||0;blue+=stars;skills[n]=Math.max(10*stars,Math.min(cap,b.skills[n]+10*stars))}
 for(let r of playerData.runes)runes[r.name]=0;
 for(let a of equipped(b)){
  const g=gearByName.get(a.name),q=g.variants[a.quality];
  atk+=q.attack+a.attack;def+=q.defense+a.defense;
  if(g.slot==='body')armor=g.category;
  if(g.slot==='offhand'){shield=g;delay=g.interval_penalty_ms}
  if(g.slot==='weapon')weaponClass=g.category;
  for(let [k,v] of Object.entries(g.skill_bonus))gearSkills[k]=(gearSkills[k]||0)+v;
  gearSkills[a.skill]=(gearSkills[a.skill]||0)+a.bonus;
  for(let r of playerData.runes)runes[r.name]=Math.min(r.combined_max,runes[r.name]+a.runes[r.name])
 }
 for(let n of jobNames)skills[n]=Math.min(100,skills[n]+(gearSkills[n]||0));
 const profile=playerData.armor_profiles.find(g=>g.category===armor),skill=skills[armor==='Unarmored'?armor:armor+' Armor'];
 const speed=1500+3*skills.Exploration+60*trait('Fast')+8*runes.Humming;
 const cls=playerData.weapon_classes[weaponClass];
 return {max,atk,def,speed,pace:Math.max(100,2000-speed),skills,gearSkills,runes,armor,profile,armorSkill:skill,weaponClass,cap,blue,
  interval:Math.max(100,(gearByName.get(b.gear.weapon.name)?.attack_interval_ms||750)+delay-100*trait('Quick')),
  crit:rank('Savagery')+4*trait('Deadly')+runes.Stained,
  hit:4*rank('Precision')+10*trait('Precise')+skills[weaponClass]*cls.hit_bonus_at_skill_100/100,
  dodge:4*rank('Moving Target')+15*trait('Alert')+profile.wiki_dodge_modifier_pp,
  block:shield?.can_block?Math.min(60,10+skills['Shield Block']*.5):0,
  rate:profile.approx_pct_per_def_at_skill_0+(profile.pct_per_def_at_skill_100-profile.approx_pct_per_def_at_skill_0)*skill/100,
  piercing:4*runes.Glowing,innate:cls.innate_armor_penetration_pct,
  exp:rank('Scholar')*20+15*trait('Wise')+10*runes.Ancient+blue*5,
  myst:rank('Sage Wisdom')*10+15*trait('Reverent')+6*runes.Radiant+blue*5,
  capacity:1000+rank('Pack Rat')*250+1000*trait('Organized'),limit:60+rank('Ascension')*5+b.lives}
}
const derivedCache=new WeakMap();
function statsFor(p){
 if(!derivedCache.has(p))derivedCache.set(p,derived(p.build));
 return derivedCache.get(p)
}
function recalc(p,heal=false){
 if(!p.build)return;
 derivedCache.delete(p);
 const a=statsFor(p);
 for(let [k,lo,hi] of [['pace',100,2000],['max',1,9999],['atk',1,999],['def',0,999]])p[k]=Math.max(lo,Math.min(hi,a[k]+(p.build.offsets[k]||0)));
 p.hp=heal?p.max:Math.min(p.hp,p.max);p.level=p.build.level
}
function maxOut(p){
 p.build=newBuild();p.myst=defaultMyst;p.lv=spells.map(s=>s[1]);p.food=100;
 recalc(p,true);return p
}
function bagLoadout(p){
 if(!p.build)return;
 let b=bagFor(p),remaining=equipped(p.build).map(a=>gearByName.get(a.name).client?.sprite).filter(Boolean);
 // Preserve the specific item the player selected when both rings are identical.
 for(let o of b.filter(v=>v&&gearBySprite.has(v.spr)).sort((a,b)=>+b.equip-+a.equip)){
  const i=remaining.indexOf(o.spr);o.equip=i>=0;
  if(i>=0)remaining.splice(i,1)
 }
 for(let s of remaining){let index=b.indexOf(null);if(index>=0)b[index]={...freshItem(s),equip:true}}
}
function updatePiece(p,k,name){
 if(!p.build)return;
 let prev=p.build.gear[k];
 if(prev.name!==name){
  let full=prev.quality===3&&prev.attack>=5;
  let next=newPiece(name,full);
  if(!full&&name!=='Glasteel Hammer'){
   let cap=playerData.weapon_classes[gearByName.get(name)?.category]?.two_handed?10:5;
   next={...structuredClone(prev),name,attack:Math.min(cap,prev.attack),defense:Math.min(cap,prev.defense),bonus:Math.min(cap*2,prev.bonus)};
   for(let r of playerData.runes)next.runes[r.name]=Math.min(cap,next.runes[r.name])
  }
  p.build.gear[k]=next
 }
 recalc(p);bagLoadout(p)
}
function togglePiece(p,o){
 const m=gearBySprite.get(o.spr),g=p.build.gear;
 let k=m.slot;
 if(k==='accessory')k=o.equip?(g.left.name===m.name?'left':'right'):g.left.name?'right':'left';
 if(k==='offhand'&&playerData.weapon_classes[gearByName.get(g.weapon.name)?.category]?.two_handed)return log(p,'needs a one-handed weapon to equip a shield.');
 o.equip=!o.equip;updatePiece(p,k,o.equip?m.name:'')
}
// Stable rolls make Reset repeat the same experiment. Each check is logged.
let rollState=12345;
function battleRoll(){rollState=(Math.imul(1664525,rollState)+1013904223)>>>0;return rollState/4294967296}
function damageRoll(p,q,raw,i){
 const a=statsFor(p),b=statsFor(q),t=battleTuning;
 const chance=Math.max(b.profile.derived_min_hit_against_pct,Math.min(b.profile.derived_max_hit_against_pct,
  t.baseHit+a.hit-b.dodge+(q.mute>clock?t.intimidateDodge:0)));
 let penetration=Math.min(100,a.piercing+(i===2?0:a.innate));
 const mitigation=armorMitigation(b,q.def);
 if(i===7)return {amount:Math.max(1,Math.round(raw)),placement:true};
 if(t.hitRolls&&battleRoll()*100>=chance)return {amount:0,miss:true,chance};
 const critical=battleRoll()*100<a.crit,blocked=battleRoll()*100<b.block;
 const reduction=blocked?75+20*battleRoll():0;
 const mastery=Math.floor(a.skills[a.weaponClass]/5)+Math.floor(a.skills[q.creature?'Hunting':'Assassin']/2);
 const variance=Math.floor(battleRoll()*(2*t.variance+1))-t.variance;
 let base=(raw+mastery*(raw/Math.max(1,p.atk)))*(critical?t.critical:1)+variance;
 const split=resolveArmor(base,penetration,mitigation,reduction);
 return {...split,mastery,variance,chance,critical,blocked,reduction,penetration,mitigation}
}
function stepDuration(p){
 let dt=p.pace;
 if(p.build){
  const tile=terrainSprite(idOf(p.x,p.y));
  const terrainDelta=surfaceSpeed(tile);
  const combatDelta=p.recent>clock?statsFor(p).profile.wiki_combat_speed_delta:0;
  const excess=p.pace===100?Math.max(0,statsFor(p).speed-1900):0;
  dt-=terrainDelta+combatDelta+excess
 }
 return Math.max(100,dt+(p.slow||0)-(p.caraway||0))
}
function useRemedy(p,o){
 if(o.spr===77){p.caraway=100;p.slow=Math.max(0,(p.slow||0)-100);return true}
 if(!p.build||o.spr!==242&&o.spr!==767&&o.spr!==323&&o.spr!==324)return null;
 if(o.spr===242){
  if(p.hp===p.max||p.potionUntil>clock)return false;
  const old=p.hp;p.potionUntil=clock+15000;
  p.hp=Math.min(p.max,p.hp+potionAmount(p));
  Client.updateBar(p,old);record('heal',p,{amount:p.hp-old,source:'potion'})
 }else if(o.spr===767){if(p.recent>clock)return false;p.aloe=clock+1000;p.aloeTicks=5}
 else if(o.spr===324)p.poisonUntil=0;
 else {if(p.recent>clock||p.protectedUntil-clock>=10000)return false;p.protectedUntil=Math.max(clock,p.protectedUntil||0)+300000}
 return true
}
function tickPlayer(p){
 if(p.poisonTick&&p.poisonTick<=clock&&p.poisonTick<=p.poisonUntil){
  p.poisonTick+=1000;
  const source=ps.find(q=>q.id===p.poisonSource);
  if(source)applyHit(source,p,{amount:p.poisonDamage,poison:true},9);
  if(!p.hp)return
 }
 if(p.unstuckAt&&clock>=p.unstuckAt){
  p.unstuckAt=0;let spot=free();if(spot){[p.x,p.y]=spot;Client.sync(p)}
 }
 if(p.aloeTicks&&clock>=p.aloe){const old=p.hp;p.hp=Math.min(p.max,p.hp+10);p.aloe+=1000;p.aloeTicks--;Client.updateBar(p,old)}
}
