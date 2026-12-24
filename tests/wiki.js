function testPair(){
 $('preset').selectedIndex=3;scenario(true);
 battleTuning={...modelDefaults};
 for(const p of ps){p.build=newBuild(false);p.build.ranks['Skill Mastery']=9;recalc(p,true)}
 return ps
}
let [a,b]=testPair();
for(const [name,category,cap,dodge,penalty] of [
 ['Feather Cape','Unarmored',54,20,0],['Pelt Armor','Light',54,10,0],
 ['Hide Armor','Medium',44,0,50],['Steel Plate Armor','Heavy',34,-20,100]]){
 const skill=category==='Unarmored'?category:category+' Armor';
 a.build.gear.body=newPiece(name,false);a.build.skills[skill]=100;
 recalc(a);const s=statsFor(a);
 assert.equal(s.armor,category);assert.equal(s.dodge,dodge);
 assert.equal(s.armorSkill,100);assert.equal(armorMitigation(s,cap),100);
 assert(armorMitigation(s,cap-1)<100);
 a.recent=0;assert.equal(stepDuration(a),500);
 a.recent=clock+100;assert.equal(stepDuration(a),500+penalty);
 a.build.skills[skill]=0;recalc(a);
 assert.equal(statsFor(a).rate,1.333);assert(armorMitigation(statsFor(a),cap)<100)
}
assert.equal(resolveArmor(150,0,100,0).amount,1);
assert.equal(resolveArmor(150,50,100,0).amount,76);
assert.equal(resolveArmor(150,50,100,75).amount,19);
assert.equal(resolveArmor(150,100,100,0).amount,150);
assert.equal(resolveArmor(150,100,100,95).amount,8);
assert.equal(resolveArmor(1,0,100,95).amount,1);
console.log('PASS wiki armor caps, combat speed, dodge, piercing floor and shield order');
;[a,b]=testPair();
for(const type of Object.keys(playerData.weapon_classes)){
 const item=playerData.equipment.find(g=>g.category===type);
 a.build.gear.weapon=newPiece(item.name,false);
 a.build.skills[type]=100;recalc(a);assert.equal(statsFor(a).hit,50,type)
}
a.build.skills.Assassin=40;a.build.skills.Hunting=80;recalc(a);
battleTuning.hitRolls=false;battleTuning.variance=0;
assert.equal(damageRoll(a,b,a.atk,8).mastery,40);
b.creature='Creeper';assert.equal(damageRoll(a,b,a.atk,8).mastery,60);
a.build.gear.body=newPiece('Pelt Armor',false);
a.build.gear.body.skill='Light Armor';a.build.gear.body.bonus=2;recalc(a,true);
for(let i=0;i<31;i++)applyHit(b,a,{amount:1,blocked:i===0},8);
const credits=traces.filter(e=>e.event==='training');
assert.equal(credits.filter(e=>e.skill==='Shield Block').length,1);assert.equal(credits[0].base,10);
assert.equal(credits.filter(e=>e.skill==='Light Armor').length,30);
assert.equal(credits[1].gearBonus,10);assert.equal(credits[1].base,3);
assert.equal(a.build.skills['Light Armor'],0);
assert(!useRemedy(b,{spr:767}));assert(!useRemedy(a,{spr:767}));
clock=3100;assert(useRemedy(a,{spr:767}));applyHit(b,a,{amount:1},8);assert.equal(a.aloeTicks,0);
console.log('PASS weapon precision, target-specific skill damage, training trace and Aloe restrictions');
;[a,b]=testPair();
const k=idOf(a.x,a.y);
for(let [sprite,dt] of [[36,500],[2,350],[254,400],[526,450],[234,450],[1,450],[105,700],[121,700]]){
 floors.set(k,sprite);assert.equal(stepDuration(a),dt);
 assert.equal(Client.playerPacket('stat').obj.speed,2000-dt)
}
for(let [kit,tile] of [[807,254],[808,2]]){
 gesture={changes:new Map()};paintID=1000+recipes.findIndex(r=>r.s===kit);paint(2,2);
 const key=idOf(2,2);assert.equal(terrainSprite(key),tile);
 assert(!wall.has(key));assert(importState(exportState(),true));
 const savedRoad=readPlanner(csvGrid(exportGrid()),'Road test').data;
 assert.equal(new Map(savedRoad.floors).get(key),tile);assert(importState(savedRoad,true));
 paintID=1;paint(2,2);assert(wall.has(key));assert.equal(terrainSprite(key),tile);
 paintID=0;paint(2,2);assert.equal(terrainSprite(key),tile)
}
console.log('PASS terrain timing, road kits, layered walls and map round trips');
;[a,b]=testPair();
a.build.level=60;a.build.skills.Logic=100;a.build.logicMyst=true;recalc(a,true);
assert.equal(Client.playerPacket('stat').obj.myst_bonus,'25%');
clock=86400000;assert.equal(Client.playerPacket('stat').obj.myst_bonus,'0%');
clock=0;a.hp=100;a.food=1;Object.assign(battleTuning,{regenPct:1,starvePct:1,foodCost:1});
tickPlayer(a);assert.equal(a.hp,100);assert.equal(a.food,1);
assert(walk(a,0,true));assert.equal(a.hp,100);
assert(walk(a,0));assert.equal(a.hp,102);assert.equal(a.food,0);
assert(tryAttack(a));assert.equal(a.hp,100);
assert(!tryAttack(a));assert.equal(a.hp,100);
for(let i=0;i<40;i++)activity(a,'step');
assert.equal(a.hp,50);a.hp=20;activity(a,'step');assert.equal(a.hp,20);
assert(importState(exportState(),true));assert.equal(a.food,0);
console.log('PASS Logic buff, activity-only food and regeneration, starvation floor and no free healing');
