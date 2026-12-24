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
testlabel('six samples, trajectory, eight rotations, zero, cleanup and replay');
[a,b]=setup();$('motionLog').checked=true;wall.add(idOf(6,3));assert(!walk(a,0));assert(!walk(a,0));advance(500);console.log('wall',traces.map(t=>t.event));assert.equal(traces.filter(t=>t.event==='turn').length,1);assert(!traces.some(t=>t.event==='move'));
assert(walk(a,1));assert.equal(a.x,7);advance(50);assert(!Client.actor(a.id).still());advance(150);assert(Client.actor(a.id).still());tick();assert(walk(a,3,true));assert.equal(a.x,7);console.log('walking',traces.map(t=>t.event));assert(traces.some(t=>t.event==='move'));assert(traces.some(t=>t.event==='stop'));
testlabel('Uncapped build movement and repeated wall contact');
[a,b]=setup();mode('manual');for(let k of 'qertf')keypress(k);eq(pending.map(a=>a.i),[0,2,1,6,3]);settle(pending[0],'accept');assert.equal(a.myst,defaultMyst);assert.equal(b.hp,b.max);settle(pending[0],'reject');assert(Client.getButton(a,2).ready);advance(2100);assert(Client.getButton(a,0).ready);
mode('model');$('lag').value='150';[a,b]=setup();act(0);advance(100);assert.equal(pending.length,1);advance(50);assert.equal(a.x,9);assert.equal(b.hp,1204);assert.equal(a.myst,defaultMyst-15);$('lag').value='0';
testlabel('keyboard order, manual confirm, reject and delayed model');
[a,b]=setup();for(let i=0;i<9;i++){
 [a,b]=setup();a.lv[5]=5;a.lv[7]=3;Client.reset();pos(b,7,4);if(i===4)a.hp=50;act(i);assert(traces.some(t=>t.event==='model outcome'&&t.i===i||i===8&&t.event==='attack'));advance(200);draw('spell'+i);advance(500);if(i===4)assert.equal(a.hp,743);if(i===6)assert(b.mute>clock);if(i===7)assert(fire.length);advance(5200)
}
testlabel('eight spells and sword model');
[a,b]=setup();console.log('weapons',armory.length);for(let id of armory){if(bagFor(a).indexOf(null)===-1)bagFor(a).fill(null,9);assert(setWeapon(a,id),'id '+id)}a.trail=0x77dd55;for(let i=0;i<4;i++){a.face=i;Client.attackVisual(a,'sprite_swing',675,[a.x,a.y+1],a.trail);advance(65);draw('swing'+i);advance(550)}
testlabel('weapon list, tinted trails, all facings');
[a,b]=setup();keypress('tab');assert(Client.bag());draw('inventory');Client.hudDown(610,60);Client.hudDrag(660,60);Client.hudUp(660,60);assert.equal(bagFor(a)[0].spr,793);Client.hudAlt(610,60,true);assert.equal(bagFor(a)[0],null);keypress('shift');assert.equal(bagFor(a)[0].spr,793);a.hp=100;keypress('6');assert.equal(a.hp,500);
bagFor(a)[15]=freshItem(507);Client.hudDown(706,251);Client.hudUp(706,251);Client.hudAlt(610,60,false);assert.equal(weapon(a),507);draw('inventory2');Client.hudAlt(610,60,true);assert(!bagFor(a)[15]);assert(bagFor(a)[0]);testlabel('inventory, swap, drop and page offsets');
console.log("DONE 2")