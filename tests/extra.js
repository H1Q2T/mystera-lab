function logpass(s){console.log('PASS',s)}
function setup(i){$('preset').selectedIndex=i;scenario()}
function key(s){keyHandle({key:s,target:{matches:()=>false},preventDefault:()=>{}},true);Client.key(s,false)}
function snapshotCheck(){return JSON.stringify([exportState(),clock,chosen,run,Client.state()])}
function assertThrows(d){assert.throws(()=>importState(d,true))}
let p=player(),q=ps[1];Client.mark(q.id);$('hud').checked=false;$('inspect').checked=true;$('showRange').checked=true;
showBlocks=true;let before=snapshotCheck();key('v');assert(gameView);assert.equal(before,snapshotCheck());
assert($('hud').checked&&!$('inspect').checked&&!$('showRange').checked&&!showBlocks);
key('m');key('b');key('i');assert(!editWalls&&!$('editor').open);
canvas.getBoundingClientRect=()=>({left:0,top:0,width:740,height:416});
canvas.onclick({clientX:322,clientY:236});
assert.equal(p.x,24);assert.equal(p.y,29);
key('v');assert(!gameView);assert.equal(snapshotCheck(),before);assert(!$('hud').checked&&$('inspect').checked&&$('showRange').checked&&showBlocks);
logpass('V preserves scene, selection and lab controls and prevents editing in game mode');
play(true);tick();let t=clock;changeView(true);assert.equal(clock,t);assert(run);tick();t=clock;changeView(false);assert.equal(clock,t);assert(run);play(false);
editing(true);changeView(true);assert(!editWalls);changeView(false);assert(editWalls);editing(false);
logpass('running view switches preserve time, paused brush restored');
let store=new Map();window.localStorage={get length(){return store.size},key(i){return [...store.keys()][i]},getItem(k){return store.get(k)},setItem(k,v){store.set(k,v)}};
areaCopies.length=0;openWorld();assert.equal(picked.i,8);assert.equal(picked.data.terrain.length,cross.cells.length);assert(atlasEntries.some(o=>o.i===4));
$('saveName').value='Checkpoint';keepArea();assert.equal(areaCopies.length,1);assert.equal(store.size,1);
areaCopies.length=0;readCopies();assert.equal(areaCopies.length,1);
$('findArea').value='Newbie Village';fillAreas();assert.equal(picked,blankEntry);assert.equal($('zoneName').value,'Newbie Village');startRegion();
assert.equal(sceneName,'Newbie Village');assert(!partial&&!missing(0)&&W===50&&H===50);assert(!block(4,4));assert.equal(terrain.size,0);assert(editWalls);
assert(previousMap.data.terrain.length===cross.cells.length);
openWorld();openRegion(areaCopies.find(e=>e.name==="Checkpoint"));assert.equal(terrain.size,cross.cells.length);assert.equal(partial,crossLayout.partial);assert.equal(sceneName,'Checkpoint');
assert.equal(player().lockOn,q.id);
logpass('zone catalog, stored snapshot, player lock and empty 50×50 grid vs partial data');
let original=structuredClone(exportState());delete original.sceneName;delete original.partial;importState(original);assert(partial);assert(!missing(0));
let base=atlasEntries.find(o=>o.i===4);openWorld();openRegion(base,true);assert.equal(terrain.size,base.data.terrain.length);assert.equal(terrain.size,6076);
assert(hasStairs());assert.equal(player().x,159);assert(!partial);drawAtlas(false);
logpass('legacy maps, Galebrook east entrance and overview');
for(let [x,y] of [[17,9],[17,150],[120,44],[500,500]]){
 openWorld();$('zoneName').value='Custom';$('zoneW').value=x;$('zoneH').value=y;startRegion();
 assert.equal(W,x);assert.equal(H,y);assert(!partial);assert(!hasStairs());
 assert(inside(player().x,player().y));drawAtlas(true);let d=exportState();importState(d);changeView(true);changeView(false);
}
let ex=exportState();assertThrows({...ex,W:501});assertThrows({...ex,H:0});assertThrows({...ex,partial:'true'});assertThrows({...ex,sceneName:{}});assertThrows({...ex,blocks:[250000]});
logpass('rectangular map boundaries, round trips, validation');
for(let [id,x,y,ms] of [[482,7,6,1100],[507,7,6,1100],[793,3,3,1400],[794,3,3,1200]]){
 importState(structuredClone(ex));let [a,b]=ps;setWeapon(a,id);Client.mark(b.id);
 b.x=a.x+x;b.y=a.y;Client.sync(b);
 assert.equal(rangedIssue(a,b),'');assert(attackCells(a).some(([x,y])=>x===b.x&&y===b.y));
 b.x++;assert.equal(rangedIssue(a,b),'Out of range');b.x=a.x;b.y=a.y+y+1;assert.equal(rangedIssue(a,b),'Out of range');b.y--;
 assert(tryAttack(a));assert.equal(a.cd[8]-clock,ms-100+(isWhip(id)?400:0));assert(!tryAttack(a));activeProfile['8-1']={...defaults(8,1),cd:800};assert.equal(rule(a,8).cd,800);delete activeProfile['8-1'];
}
logpass('four weapons, both axis limits, corners, cooldowns and calibration');
setup(15);let a=player();a.shortVertical=5;a.bowVertical=2;importState(structuredClone(exportState()));a=player();setWeapon(a,482);assert.equal(verticalReach(a),2);setWeapon(a,507);assert.equal(verticalReach(a),5);
window.localStorage.setItem=()=>{throw Error()};openWorld();keepArea();assert(areaCopies[0].temp);assert($('worldMsg').textContent.includes('Export JSON'));
logpass('vertical override persistence and blocked browser storage');
console.log('DONE additional tests')
