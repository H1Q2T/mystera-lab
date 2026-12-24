function advance(n){let finish=clock+n;while(clock<finish)tick()}
function setup(i=3){$('preset').selectedIndex=i;scenario();return ps}
function draw(file){render(performance.now());fs.writeFileSync('test-output/'+file+'.png',canvas.toBuffer('image/png'))}
function mode(v){$('authority').value=v;$('authority').onchange()}
function pos(e,x,y){e.x=x;e.y=y;Client.sync(e)}
function keypress(k){Client.key(k,true);Client.key(k,false)}
function testlabel(t){console.log('PASS',t)}
function eq(a,b){assert.deepEqual(JSON.parse(JSON.stringify(a)),JSON.parse(JSON.stringify(b)))}
assert.equal(Object.keys(art).length,237);draw('start');
let [a,b]=ps;
eq([W,H,terrain.size,wall.size],[50,50,cross.cells.length,cross.cells.filter(c=>c[2]).length]);assert(block(11,41));assert(!block(24,29));
assert.equal(weapon(a),507);eq(order(a).map(i=>rule(a,i).icon),[895,911,909,894,905,910,925,891]);eq(order(a).map(i=>rule(a,i).cd/1000),[2,5,10,25,60,60,10,15]);
$('towerView').click();draw('towers');$('center').click();drawAtlas(true);testlabel('crossroads and eight max spells');
function clickActor(t){
 let [cx,cy]=Client.cameraPos();canvas.getBoundingClientRect=()=>({left:0,top:0,width:740,height:416});
 canvas.onclick({clientX:t.x*32+16+cx,clientY:t.y*32+16+cy})
}
function countShots(){return traces.filter(t=>t.event==='attack').length}
function space(down){keyHandle({key:' ',target:{matches:()=>false},preventDefault:()=>{}},down)}
[a,b]=setup(15);draw('practice');clickActor(b);assert.equal(a.lockOn,b.id);draw('lock');
play(true);advance(1050);assert.equal(b.hp,1000);assert.equal(countShots(),0);space(true);tick();assert.equal(b.hp,976);advance(1500);assert.equal(countShots(),2);space(false);advance(1000);assert.equal(countShots(),2);testlabel('click selects, hold Space repeats, release stops');
[a,b]=setup(15);play(true);space(true);advance(180);assert.equal(countShots(),0);clickActor(b);tick();assert.equal(countShots(),1);assert.equal(b.hp,976);clickActor(ps[2]);advance(1450);assert.equal(countShots(),1);assert.equal(a.lockOn,ps[2].id);keypress('1');tick();assert.equal(countShots(),2);assert.equal(ps[2].hp,976);assert.equal(b.hp,976);assert.equal(bagFor(a)[6].qty,98);draw('longbow');$('dropLock').click();advance(850);assert.equal(countShots(),2);space(false);advance(50);testlabel('Space before target, retarget, change weapons and clear');
[a,b]=setup(15);clickActor(b);pos(b,6,2);a.face=1;assert.equal(reachFor(a),3);assert.equal(rangedIssue(a,b),'');assert(tryAttack(a));advance(1450);pos(b,4,3);assert.equal(rangedIssue(a,b),'Out of range');assert(!tryAttack(a));pos(b,5,4);assert(tryAttack(a));testlabel('axis limit, off-axis and opposite facing');
[a,b]=setup(15);clickActor(b);pos(b,7,3);wall.add(idOf(7,4));assert.equal(rangedIssue(a,b),'');wall.add(idOf(8,3));assert.equal(rangedIssue(a,b),'Blocked');wall.clear();pos(b,6,3);wall.add(idOf(7,3));assert.equal(rangedIssue(a,b),'Blocked');setWeapon(a,482);assert(!tryAttack(a));wall.clear();assert(tryAttack(a));assert.equal(bagFor(a)[6].qty,98);testlabel('single corner, sealed corner, blocked sight, no ammo loss');
[a,b]=setup(15);play(true);clickActor(b);pos(b,3,7);space(true);advance(360);pos(b,6,3);tick();assert.equal(countShots(),1);pos(b,3,7);advance(1450);assert.equal(countShots(),1);pos(b,6,3);tick();assert.equal(countShots(),2);space(false);tick();testlabel('tracking out of range and immediate resume');
[a,b]=setup(15);clickActor(b);let c=ps[2];select(c);assert.equal(player().lockOn,null);clickActor(a);select(a);assert.equal(a.lockOn,b.id);assert.equal(c.lockOn,a.id);b.hp=2;assert(tryAttack(a));assert.equal(a.lockOn,null);advance(800);assert(!tryAttack(a));assert.equal(c.hp,c.max);testlabel('per-player locks and no silent retarget on KO');
[a,b]=setup(15);clickActor(b);a.shortRange=7.25;a.chainRange=3.5;let mcopy=JSON.parse(JSON.stringify(exportState()));importState(mcopy);[a,b]=ps;assert.equal(a.lockOn,b.id);setWeapon(a,507);assert.equal(reachFor(a),7.25);setWeapon(a,794);assert.equal(reachFor(a),3.5);mode('manual');play(true);space(true);advance(350);space(false);tick();assert.equal(b.hp,1000);mode('model');testlabel('per-weapon radii, saved targets and manual response mode');
[a,b]=setup(13);assert.equal(b.hp,0);eq(Client.fxState().map(x=>x.kind),['thwack','number','blood','death','myst']);assert.equal(Client.fxState()[1].label,'47');let v=traces.find(t=>t.event==='visual');assert.equal(v.d[4],Math.sqrt(5));assert.equal(v.source,'template');
for(let j=0;j<13;j++){
 let st=Client.fxState()[0],w=st.first;assert.equal(st.life,13);assert.equal(st.frame,j+1);
 let u=2*Math.min(j,13-j)/13,l=1-u,ox=a.x*32+16,oy=a.y*32,tx=b.x*32+16+.01*j,ty=b.y*32+16+.01*j;
 function curve(a,m,b){return a*l*l*l+m*3*l*l*u+m*3*l*u*u+b*u*u*u+.01}
 assert(Math.abs(w[0]-curve(ox,(ox+tx)/2,tx))<1e-8);
 assert(Math.abs(w[1]-curve(oy,(oy+ty)/2-8*Math.sqrt(5),ty))<1e-8);
 assert(Math.abs(w[2]-.1*(j+1))<1e-8);tick()
}
advance(550);assert(traces.some(t=>t.event==='sound cue'&&t.sound==='myst'));draw('return');advance(1500);pos(a,b.x,b.y);keypress('shift');assert(bagFor(a).some(o=>o?.spr===486));testlabel('all 13 whip frames, impact templates, homing myst and Raw Meat');
[a,b]=setup(10);assert.equal(Client.fxState()[1].label,'Miss');assert.equal(b.hp,200);
[a,b]=setup(14);let east=traces.find(t=>t.event==='visual');eq([east.kind,east.d,east.sound,east.source],['swing',1,'swish','estimated']);assert.equal(Client.fxState().length,1);assert.equal(weapon(a),0);assert.equal(b.hp,b.max);testlabel('zero displays Miss, unarmed direction 1 and status without duplicate attack');
assert.equal(a.food,21);assert(traces.some(t=>t.event==='observed status'&&t.k===67.64&&t.q===0));draw('hunting');advance(3600);draw('exp');testlabel('captured status HUD and skill fade');
[a,b]=setup(15);clickActor(b);play(true);space(true);advance(2600);space(false);tick();assert(Client.state().latched);let nshots=countShots();advance(1200);assert(countShots()>nshots);space(true);tick();space(false);tick();assert(!Client.state().latched);let oldShots=countShots();advance(850);assert.equal(countShots(),oldShots);testlabel('ranged action latch, automatic repeats and tap to unlock');
$('showRange').checked=false;


;[a,b]=setup(8);
console.log("DONE 0")