// Preserve the historical input file. Apply the current rules to the data
// shared by the simulator, editor and reference download.
const playerData=@@players@@;
playerData.weapon_classes.Dagger.reach_or_behavior='No medium or heavy armor penalty against players.';
function experienceYield(base,bonus,serenity,zone=sceneName){
 return base*(1+bonus/100)*(serenity&&zone==='Wellington'?.75:1)
}
const weaponMs={Sword:850,Dagger:500,Unarmed:350,Clubbing:1100,Hammer:1200,Archery:1100,Whip:1200};
const inferredLevels={'Bronze Hammer':[1,44],'Stone Axe':[3,8],'Bone Axe':[3,13],'Chain Whip':[1,30]};
for(const item of playerData.equipment){
 if(item.slot==='weapon')item.attack_interval_ms=weaponMs[item.category]??1000;
 if(item.slot==='offhand'){
  item.interval_penalty_ms=item.category==='Targe'?0:item.name==='Wooden Buckler'?400:500;
  item.can_block=item.category!=='Targe'
 }
 const estimate=inferredLevels[item.name];
 if(estimate){
  const [tier,level]=estimate,row=item.variants[tier];
  if(row.equip_level==null){row.equip_level=level;row.level_source_marker='Estimated from same-class progression'}
 }
}
// The supplied Skills page gives the same accuracy gain for all weapons.
for(const name of ['Clubbing','Hammer']){
 playerData.weapon_classes[name].hit_bonus_at_skill_100=50;
 playerData.skills.find(s=>s.skill===name).effect='1 damage per 5 levels and +0.5 pp hit per level.'
}
const corrections={
 'Shield delay':[500,'Wooden Buckler adds 400 ms. A targe adds no delay and cannot block.'],
 'Disorient friendly targets':[true,'Swap positions with no damage.'],
 'Starting attack':[1,'Before upgrades and gear.'],
 'Base walking speed':[1500,'Before movement modifiers.'],
 'Ordinary speed ceiling':[1750,'Character display only.'],
 'Base critical chance':[0,'Before upgrades, traits and runes.'],
 'Critical multiplier':[2,'Applied before the human damage limit.'],
 'Human damage limiter':[4,'A single PvP hit deals at most one quarter of maximum HP.'],
 'Healing Potion':[100,'Estimated base plus Healing plus 20% of maximum HP, capped at 400. Poison halves the result.'],
 'Fountain heal':[80,'Newbie Village and Market Square. Underworld fountains restore full health.'],
 'Starting myst':[25,'Base character preset.']
};
for(const row of playerData.rules){
 if(row.name==='Club and hammer hit benefit'){
  Object.assign(row,{value:.5,detail:'Same precision gain as the other weapon skills.',sources:['Skills'],status:'wiki'})
 }
 if(!corrections[row.name])continue;
 [row.value,row.detail]=corrections[row.name];row.status=row.name==='Healing Potion'?'model':'player report'
}
for(const a of playerData.abilities)for(const t of a.tiers){
 if(a.name==='Firewall')t.damage_pct=25;
 if(a.name==='Intimidate'&&t.tier===4)t.duration_s=7;
 if(a.name==='Healing Rain'&&t.tier===4){t.heal_max_hp_pct=50;t.heal_estimate=true}
 if(a.name==='Frostbite')t.speed_loss_estimate=600
}
// Preserve all supplied prices. Extend the tail only within the lab's
// existing myst capacity. The last Ascension increments grow by ~72k.
for(const u of playerData.upgrades.filter(u=>u.rank_cap==null)){
 let rank=u.ranks.findLast(r=>r.myst!=null).rank;
 while(rank<1000){
  const prev=u.ranks[rank-1],before=u.ranks[rank-2];
  const cost=u.name==='Ascension'?2*prev.myst-before.myst+72000:
   Math.round(prev.myst*(u.name==='Vitality'?1.35:1.5)/1000)*1000;
  if(cost>99999999)break;
  u.ranks[rank]={rank:rank+1,myst:cost,cumulative_myst:prev.cumulative_myst+cost,
   total_rank_bonus:2*prev.total_rank_bonus-before.total_rank_bonus,cost_status:'estimated',cumulative_contains_estimates:true};
  rank++
 }
}
function recoverStep(p){
 if(p.build){p.build.steps++;activity(p,'step')}
 p.slow=Math.max(0,(p.slow||0)-battleTuning.recovery);
 p.caraway=Math.max(0,(p.caraway||0)-10)
}
function potionAmount(p){
 const normal=Math.min(400,100+statsFor(p).skills.Healing+Math.floor(p.max*.2));
 return p.poisonUntil>clock?Math.floor(normal/2):normal
}
function fountain(p,k){
 if(!stacks.get(k)?.some(([spr])=>spr===-309||spr===-310))return false;
 const full=/^(underworld|uw)\b/i.test(sceneName);
 if(!full&&!['Newbie Village','Market Square'].includes(sceneName))return false;
 const old=p.hp;p.hp=Math.min(p.max,old+(full?p.max:80));
 if(old<p.hp){Client.updateBar(p,old);effect(p.x,p.y,'#98ffd0','+'+(p.hp-old))}
 record('heal',p,{source:'fountain',amount:p.hp-old});return true
}

// The printed rates are rounded. At skill 100 use the published cutoffs
// explicitly, especially Medium (44 * 2.25 would otherwise stop at 99%).
function armorMitigation(stats,defense){
 if(stats.armorSkill===100&&defense>=stats.profile.approx_def_for_full_mitigation_at_100)return 100;
 return Math.min(100,defense*stats.rate)
}
function resolveArmor(base,penetration,mitigation,reduction){
 const incoming=Math.max(1,base);
 const piercingDamage=incoming*penetration/100;
 // A fully piercing attack has no ordinary component to round up.
 const normalDamage=penetration===100?0:Math.max(1,(incoming-piercingDamage)*(1-mitigation/100));
 const amount=Math.max(1,Math.round((normalDamage+piercingDamage)*(1-reduction/100)));
 return {amount,normalDamage,piercingDamage}
}
function surfaceSpeed(tile){
 if(tile===surfaces[33])return 150;
 if(tile===surfaces[34])return 100;
 if([1,526,234].includes(tile))return 50;
 if(tile===105||tile===121)return -200;
 return 0
}
// Training is logged as base XP and an estimate. It never silently levels
// a fighter during a repeatable trial.
function trainingCredit(p,skill,base){
 const s=statsFor(p),gearBonus=(s.gearSkills[skill]||0)*5;
 const estimatedXP=experienceYield(base,s.exp+gearBonus,p.build.serenity);
 record('training',p,{skill,base,gearBonus,estimatedXP})
}
// The Character page gives bounds, not exact per-action rates. Keep the
// three rates independent so measurements can be tested one at a time.
function activity(p,action){
 if(!p.build||!p.hp||p.creature||strict())return;
 const {regenPct,foodCost,starvePct}=battleTuning;
 if(!regenPct&&!foodCost&&!starvePct)return;
 const old=p.hp,food=p.food??100;
 if(food>0){
  p.hp=Math.min(p.max,old+Math.floor(p.max*Math.min(1,regenPct)/100));
  p.food=Math.max(0,Math.round((food-foodCost)*100)/100)
 }else{
  const floor=Math.ceil(p.max/4);
  if(old>floor&&starvePct)p.hp=Math.max(floor,old-Math.ceil(p.max*starvePct/100))
 }
 if(p.hp!==old)Client.updateBar(p,old);
 if(p.hp!==old||p.food!==food)record('activity',p,{action,food:p.food,hp:p.hp,delta:p.hp-old})
}
