function tapAt(x,y){assert(Client.hudDown(x,y),'press '+x+','+y);assert(Client.hudUp(x,y),'release '+x+','+y)}
function panelCheck(name){assert.equal(Client.panelName(),name);render(performance.now());fs.writeFileSync('test-output/panel-'+name+'.png',canvas.toBuffer('image/png'))}
function checkArray(actual,expected){assert.equal(JSON.stringify(actual),JSON.stringify(expected))}
function startFight(){ $('preset').selectedIndex=3;scenario(true);return ps }
function submitEdit(){$('editForm').onsubmit({preventDefault(){}})}
function pass(label){console.log('PASS',label)}
let [a,b]=startFight();
for(let p of ps){
 assert.equal(p.myst,50000000);assert.equal(p.build.traits.length,12);assert.equal(p.max,1260);
 assert.equal(p.hp,p.max);assert.equal(weapon(p),623);assert.equal(activeSlots(p),6);
 assert.equal(equipped(p.build).length,5);
 for(let piece of equipped(p.build))assert.equal(piece.quality,3);
 for(let u of progression)if(u.rank_cap!=null)assert.equal(p.build.ranks[u.name],u.rank_cap);
 for(let r of playerData.runes)assert.equal(statsFor(p).runes[r.name],r.combined_max);
 checkArray(p.lv,[3,3,3,5,5,5,4,3,1])
}
assert.equal(playerData.equipment.length,93);assert.equal(playerData.equipment.flatMap(g=>g.variants).length,372);
for(let item of playerData.equipment){
 let k=item.slot==='accessory'?'left':item.slot;
 for(let quality=0;quality<=3;quality++){
  let build=newBuild(false);build.gear[k]=newPiece(item.name,false);build.gear[k].quality=quality;
  const stats=derived(build);
  for(let key of ['max','atk','def','pace','hit','interval','dodge','rate','block'])assert(Number.isFinite(stats[key]),item.name+' '+key)
 }
}
pass('max fighters and all 372 equipment rows produce finite combat stats');
tapAt(629,14);panelCheck('stat');
for(let [n,x,y] of [['skill',275,291],['upg',372,291],['quest',370,321],['reinc',460,293],['commands',262,323],['appearance',461,323]]){
 tapAt(x,y);panelCheck(n);
 if(n==='skill'){tapAt(476,302);panelCheck('skill');assert.equal(Object.keys(Client.playerPacket('skill').obj).length,37)}
 if(n==='upg'){tapAt(491,257);panelCheck('upg')}
 if(n==='commands'){tapAt(250,126);assert(!a.build.pvp);Client.chatCommand('/pvp');assert(a.build.pvp)}
 if(n==='quest')checkArray(Object.keys(Client.playerPacket('quest').obj),['hunting']);
 if(n==='appearance'){
  tapAt(466,119);tapAt(410,191);tapAt(383,255);tapAt(251,318);tapAt(477,333);
  const t=traces.filter(l=>l.event==='appearance').at(-1).packet;
  checkArray([t.type,t.b,t.hc,t.cc,t.ec,t.n],['plr_tpl',2,2960169,14540253,9682175,a.name]);
  assert.equal(skins[a.id].body,'b2');assert.equal(savedSkins[a.id].body,'b2')
 }
 Client.dismissPanel();tapAt(627,17);panelCheck('stat')
}
Client.dismissPanel();tapAt(694,17);panelCheck('menu');tapAt(362,298);panelCheck('interface');Client.dismissPanel();
pass('Character, Skills, Upgrades, Commands, Quests, Reincarnation, Appearance and Menu controls');
tapAt(523,12);panelCheck('upg');
const price=Client.playerPacket('upg').obj.find(r=>r.n==='weight').c;
tapAt(254,161);tapAt(469,321);assert.equal(a.build.ranks['Pack Rat'],21);assert.equal(a.myst,defaultMyst-price);
tapAt(268,129);tapAt(469,321);assert.equal(a.myst,defaultMyst-price);Client.dismissPanel();
let sample=newBuild(false);sample.level=60;sample.skills.Exploration=32;sample.skills.Repairing=58;
sample.traits=['Healthy','Alert'];Object.assign(sample.ranks,{'Combat Drills':4,Defender:4,'Pack Rat':11,Vitality:10,Scholar:10,'Sage Wisdom':10,'Skill Mastery':5,'Moving Target':8,Precision:9});
a.build=sample;recalc(a,true);a.hp=427;let sheet=Client.playerPacket('stat').obj;
checkArray([sheet.level,sheet.hp,sheet.speed,sheet.exp_to_level,sheet.crit_chance,sheet.traits,sheet.weight.split('/')[1]],['60','427/450',1596,24200,'0%','healthy,alert','3750']);
checkArray(Client.playerPacket('upg').obj.map(r=>[r.l,r.c]),[[5,6200],[5,6200],[12,2700],[11,3800],[11,1500],[11,8200],[1,60],[6,58000],[9,3600],[10,8700],[1,10000],[1,500],[1,100]]);
assert.equal(Client.playerPacket('skill').tier,6);
let pos=idOf(a.x,a.y);
floors.set(pos,526);assert.equal(stepDuration(a),354);
floors.set(pos,105);assert.equal(stepDuration(a),604);floors.delete(pos);
assert.equal(Client.playerPacket('reinc').obj.skill,'repairing');
Client.openPanel('reinc');tapAt(375,289);assert.equal(a.build.stars.Repairing,1);assert.equal(a.build.lives,1);assert.equal(a.myst,0);assert.equal(a.build.level,0);
pass('packet ranks, thirteen next costs, myst deductions, capped purchases and reincarnation');
[a,b]=startFight();Client.chatCommand('/t '+b.name+' hey');Client.openPanel('commands');tapAt(490,218);
assert(Client.typing());assert.equal($('talkInput').value,'/t '+a.name+' ');Client.cancelChat();
select(b);Client.chatCommand('/ignore '+a.name);Client.openPanel('commands');tapAt(490,218);
assert(!Client.typing());Client.dismissPanel();
select(a);Client.openPanel('commands');tapAt(490,218);assert(Client.typing());Client.cancelChat();
Client.chatCommand('/swap 1 7');assert.equal(order(a)[0],5);Client.key('q',true);Client.key('q',false);assert.equal(a.myst,defaultMyst-150);
Client.chatCommand('/swap 1 8');assert.equal(order(a)[0],7);assert(!Client.getButton(a,5).ready);
Client.focusChat();$('talkInput').value='hey';$('talkInput').onkeydown({key:'Escape',preventDefault(){}});assert(!Client.typing());
pass('chat, whispers and swapping spells without losing cooldowns');
[a,b]=startFight();
let first=damageRoll(a,b,a.atk,8);restore();[a,b]=ps;
checkArray(damageRoll(a,b,a.atk,8),first);
setWeapon(a,507);assert.equal(statsFor(a).block,0);assert.equal(rule(a,8).cd,1000);
setWeapon(a,623);assert.equal(statsFor(a).block,60);assert.equal(statsFor(a).piercing,100);
b.shell=1000;hurt(a,b,500,7);assert.equal(b.hp,b.max-1);
b.shell=0;b.creature='Creeper';hurt(a,b,9999,7);assert.equal(Client.playerPacket('quest').obj.hunting.prog,'1/5');
[a,b]=startFight();let copy=structuredClone(exportState());importState(copy);checkArray(player().build,copy.players[0].build);
copy.players[0].build.ranks.Defender=11;let rejected=false;try{importState(copy,true)}catch{rejected=true}assert(rejected);
edit(player());$('baseBuild').click();submitEdit();assert.equal(player().build.level,60);assert.equal(player().atk,2);
edit(player());$('maxBuild').click();submitEdit();assert.equal(player().myst,50000000);
$('reset').click();assert.equal(player().build.traits.length,12);
pass('repeatable rolls, shield suppression, Shell, hunting progress and editable builds');
