function duel(){$('preset').selectedIndex=3;scenario(true);return ps}
const build=newBuild(false);
assert.equal(derived(build).atk,1);assert.equal(derived(build).crit,0);
assert.equal(jobNames.length,37);assert.equal(battleTuning.critical,2);
for(const [kind,time] of Object.entries(weaponMs)){
 const item=playerData.equipment.find(g=>g.category===kind);
 build.gear.weapon=newPiece(item.name,false);assert.equal(derived(build).interval,time,kind)
}
build.gear.weapon=newPiece(playerData.equipment.find(g=>g.category==='Dagger').name,false);
for(const [shield,time] of [['Steel Shield',1000],['Wooden Buckler',900],['Steel Targe',500]]){
 build.gear.offhand=newPiece(shield,false);const stats=derived(build);
 assert.equal(stats.interval,time);assert.equal(stats.block>0,shield!=='Steel Targe')
}
assert.equal(gearByName.get('Stone Axe').variants[3].equip_level,8);
assert.equal(gearByName.get('Chain Whip').variants[1].equip_level,30);
assert.equal(experienceYield(100,0,true,'Wellington'),75);
assert.equal(experienceYield(100,0,true,'Galebrook'),100);
assert(progression.find(u=>u.name==='Ascension').ranks[38].myst>14570000);
console.log('PASS corrected attack, criticals, weapon and shield timings, skill count, level estimates and Serenity');
let [a,b]=duel();
assert.equal(rule(a,7).power,.25);assert.equal(rule(a,6).duration,7000);
assert.equal(defaults(4,4).power,.5);
for(let i=1;i<=4;i++){hurt(a,b,5000,7);assert.equal(b.hp,b.max*(4-i)/4)}
;[a,b]=duel();b.team=a.team;b.x=a.x+1;Client.sync(b);
const x=a.x;assert(cast(a,1));assert.equal(b.x,x);assert.equal(a.x,x+1);assert.equal(b.hp,b.max);
console.log('PASS four-hit PvP limit, friendly Disorient and corrected spell tiers');
;[a,b]=duel();
assert.equal(Client.playerPacket('stat').obj.speed,1750);assert(stepDuration(a)<250);
assert(cast(a,5));assert.equal(b.slow,600);clock+=30000;assert.equal(b.slow,600);
assert(walk(b,0,true));assert.equal(b.slow,600);assert(walk(b,0));assert.equal(b.slow,590);
assert(useRemedy(b,{spr:77}));assert.equal(b.slow,490);
;[a,b]=duel();const healthy=potionAmount(b);
Object.assign(battleTuning,{poisonSeconds:3,poisonDps:7});
applyHit(a,b,{amount:1},8);assert.equal(potionAmount(b),Math.floor(healthy/2));
clock=999;tickPlayer(b);assert.equal(b.hp,b.max-1);
clock=1000;tickPlayer(b);assert.equal(b.hp,b.max-8);useRemedy(b,{spr:324});
clock=2000;tickPlayer(b);assert.equal(b.hp,b.max-8);
sceneName='Market Square';stacks.set(idOf(a.x+1,a.y),[[-309,0,0,0]]);a.hp=10;
assert(useStructure(a));assert.equal(a.hp,90);sceneName='UW 5';assert(useStructure(a));assert.equal(a.hp,a.max);
console.log('PASS visual speed ceiling, persistent movement slow, Caraway, poison timing, potion penalty and fountains');
