function stand(x,y){
 let p=player();p.x=x;p.y=y;p.walk=0;Client.sync(p);assert(Client.actor(chosen).still())
}
function setupTravel(){$('preset').selectedIndex=8;scenario(true)}
setupTravel();
const a=player(),b=ps[1];b.hp=0;Client.updateBar(b,b.max);
a.myst=106870;a.hp-=10;const hp=a.hp;
const bag=bagFor(a);a.cd[0]=6000;a.lockOn=b.id;play(true);tick();
const when=clock;
wall.add(idOf(19,20));
stand(49,25);assert(walk(a,1,true));assert.equal(sceneName,'Crossroads');
assert(walk(a,1));assert.equal(sceneName,'Market Square');
assert.equal(a.x,0);assert.equal(a.y,50);
assert.equal(a.myst,106870);assert.equal(a.hp,hp);assert.equal(b.hp,0);
assert.equal(a.lockOn,null);assert.equal(clock,when);assert.equal(a.cd[0],6000);
assert.equal(bagFor(a),bag);assert.equal(chosen,a.id);assert(run);
assert(!Client.getButton(a,0).ready);
Client.key('a',true);tick();Client.key('a',false);
assert.equal(sceneName,'Crossroads');assert.equal(a.x,49);assert.equal(a.y,25);assert(wall.has(idOf(19,20)));
assert.equal(traces.filter(t=>t.event==='travel').length,2);
assert.equal(Client.actor(a.id).x,49);
console.log('PASS four-way edge checks, held keys, player identity, timers, bag, KO and return terrain');
setupTravel();
stand(31,18);assert(walk(player(),1));assert.equal(sceneName,'Snake Pit');assert.equal(player().x,41);assert.equal(player().y,8);
for(let i=0;i<35;i++)tick();
assert.equal(sceneName,'Snake Pit');
stand(40,8);ps[1].x=38;ps[1].y=8;Client.sync(ps[1]);Client.key('d',true);tick();Client.key('d',false);
assert.equal(sceneName,'Crossroads');assert.equal(player().x,32);assert.equal(player().y,18);
assert(walk(player(),3,true));assert.equal(sceneName,'Crossroads');
stand(0,10);assert(!walk(player(),3));assert.equal(sceneName,'Crossroads');
console.log('PASS stair arrivals on entry, no bounce on idle, unmapped border stays closed');
setupTravel();
for(let [f,t] of routePairs(borders)){
 const source=routeMaps().get(f[0]);assert(source,f[0]);
 const d=routeMaps().get(t[0]);assert(d,t[0]);
 const end=edgeArrival(d,t,(t[2]+t[3])>>1,landingGrid(d).open);
 assert(end,t[0]+' '+t[1])
}
for(let [f,t] of routePairs(passages)){
 const d=routeMaps().get(t[0]);assert(d,t[0]);assert(landingGrid(d).open(t[1],t[2]),t.join(','))
}
stand(25,49);assert(Client.hudDown(100,375));Client.hudUp(100,375);
assert.equal(sceneName,'Newbie Village');assert.equal(player().y,0);
setupTravel();stand(31,18);player().goal=[32,18];tick();assert.equal(sceneName,'Snake Pit');
setupTravel();
console.log('PASS D-pad edge travel and pathfinding onto stairs');
const names=[...routeMaps().keys()];assert(names.length>=35);
for(const name of names){
 if(sceneName===name)continue;
 Client.chatCommand('/travel '+name);assert.equal(sceneName,name,'failed to visit '+name);
 assert(!block(player().x,player().y));assert(!ps[1].hp||ps[1].x!==player().x||ps[1].y!==player().y);
 tick();render(performance.now())
}
console.log('PASS every default route landing and /travel to all '+names.length+' in-game maps');
setupTravel();
const db=new Map();window.localStorage={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)};
stand(24,29);openWorld();$('linkMap').value='Galebrook';$('linkMap').onchange();
$('linkX').value='10';$('linkY').value='-1';$('makeLink').click();assert.equal(customLinks.length,0);
$('linkY').value='20';$('makeLink').click();assert.equal(customLinks.length,1);
customLinks=[];bindExits();assert.equal(customLinks.length,1);
$('world').close();stand(23,29);walk(player(),1);
assert.equal(sceneName,'Galebrook');assert.equal(player().x,10);assert.equal(player().y,20);
assert.equal(groundBands.length,3);restore();assert.equal(W,500);assert.equal(player().x,10);
stand(9,20);walk(player(),1);assert.equal(sceneName,'Crossroads');
$('preset').selectedIndex=3;scenario(true);Client.chatCommand('/travel Galebrook');
assert.equal(mapKind,'test');assert.equal(journey.size,0);
console.log('PASS two-way custom travel, persistence, invalid tile refusal, checkpoint reset and practice isolation');
setupTravel();changeView(true);play(true);stand(49,25);Client.key('d',true);tick();Client.key('d',false);
assert.equal(sceneName,'Market Square');
assert(!Client.move(player(),1));
for(let i=0;i<70;i++)tick();
render(performance.now());fs.writeFileSync('test-output/arrival.png',canvas.toBuffer('image/png'));
assert(Client.move(player(),1));
for(let i=0;i<154;i++)tick();
render(performance.now());changeView(false);
console.log('PASS game transition, movement resumes after fade and title expires');
