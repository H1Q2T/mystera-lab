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
[a,b]=setup();for(let i=0;i<4;i++)$('add').click();assert.equal(ps.length,6);edit(player());$('lv0').value='0';$('bowRange').value='11';$('editForm').onsubmit({preventDefault(){}});assert.equal(order(player())[0],2);assert.equal(player().bowRange,11);edit(player());$('remove').click();assert.equal(ps.length,5);assert.equal(player().id,1);testlabel('add, edit, remove current player, hotbar');
[a,b]=setup(4);let m=JSON.parse(JSON.stringify(exportState()));importState(m);assert.equal(terrain.size,6076);eq(exportState().skins,m.skins);assert.equal(ps[0].x,80);draw('gale');testlabel('Gale import');
[a,b]=setup();$('tune').click();$('cfcd').value='2350';$('applyRule').click();assert.equal(rule(a,0).cd,2350);act(0);advance(2350);assert(!Client.getButton(a,0).ready);advance(50);assert(Client.getButton(a,0).ready);$('defaultRule').click();$('rules').close();testlabel('calibration');
[a,b]=setup();for(let i=1;i<=148;i++){skins[a.id].suit=''+i;for(let face=0;face<4;face++)for(let frame=0;frame<3;frame++)Client.icon(ctx,a,0,0,face,frame,true)}
testlabel('148 costume sheets × 12 poses');
[a,b]=setup(8);Client.mark(b.id);$('openTrial').click();trial.rows=[{id:a.id,type:'strike',at:0}];$('arm').click();assert(strict());tick();assert(Client.fxState().length);assert.equal(ps[1].hp,1260);mode('model');testlabel('timeline weapon FX');
[a,b]=setup(1);$('all').click();setWeapon(b,793);$('lag').value='200';advance(18000);draw('bots');assert(traces.some(t=>t.event==='accepted'));testlabel('4 bots');
[a,b]=setup(8);$('kitChoice').value=0;$('supplyKit').click();eq([weapon(a),a.pace,bagFor(a).filter(Boolean).length],[0,488,28]);$('kitChoice').value=1;$('supplyKit').click();eq([weapon(a),a.pace,bagFor(a).filter(Boolean).length,bagFor(a)[39].qty,bagFor(a)[67].spr],[482,514,40,49,487]);Client.pageBag(4);keypress('tab');draw('inv5');Client.hudAlt(660,135,true);assert(!bagFor(a)[67]);let stored=JSON.parse(JSON.stringify(exportState()));importState(stored);assert.equal(bagFor(player()).length,75);
$('kitChoice').value=2;$('supplyKit').click();assert.equal(player().pace,407);assert.equal(bagFor(player()).filter(Boolean).length,9);testlabel('captured kits, page five and slot 67');
[a,b]=setup();Client.key(' ',true);advance(2550);Client.key(' ',false);tick();assert(Client.state().latched);Client.key('w',true);tick();Client.key('w',false);assert(!Client.state().latched);advance(500);assert.equal(a.y,3);testlabel('continuous action release');
[a,b]=setup();Client.position(b,8,4,3,300);let mob=Client.actor(b.id);assert.equal(mob.x,8);assert.equal(mob.fromx,10);advance(150);assert.equal(mob.tweenx,-32);advance(150);assert(mob.still());Client.position(a,4,4,3,300);assert.equal(Client.state().sprite[0],126);testlabel('client position correction');
[a,b]=setup(8);$('openTrial').click();$('demo').click();$('arm').click();advance(200);assert.equal(ps[1].hp,1230);assert.equal(ps[0].x,27);mode('model');testlabel('timeline trial demo');
[a,b]=setup(9);assert.equal(bagFor(a)[39].qty,49);tick();draw('arrow2');tick();draw('arrow3');advance(1400);assert(Client.fxState().length===1);advance(1000);assert(Client.fxState().length===0);
$('preset').selectedIndex=8;scenario(true);[a,b]=ps;Client.mark(b.id);$('frames').checked=true;$('hud').checked=false;act(8);tick();draw('nohud');assert(traces.some(t=>t.event==='sample'&&t.effects.length&&t.weapon===507));testlabel('effects in frame traces, HUD off');
console.log('QA COMPLETE')
console.log("DONE 3")