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
let snap=JSON.parse(JSON.stringify(exportState()));importState(snap);assert.equal(terrain.size,cross.cells.length);assert.equal(weapon(player()),507);[a,b]=ps;
assert.equal(traces.length,1);$('hit').click();assert.equal(b.hp,1260);assert.equal(bagFor(a)[6].qty,99);Client.mark(b.id);$('hit').click();assert.equal(b.hp,1227);assert.equal(bagFor(a)[6].qty,98);advance(70);draw('freebow');advance(1400);assert.equal(Client.fxState().length,0);
wall.add(idOf(26,29));$('hit').click();assert.equal(b.hp,1227);assert.equal(bagFor(a)[6].qty,98);wall.delete(idOf(26,29));Client.mark(null);a.face=0;$('hit').click();assert.equal(bagFor(a)[6].qty,98);Client.mark(b.id);a.face=1;bagFor(a)[6]=null;assert(!tryAttack(a));
testlabel('bow ammo, range, empty lane and wall');
$('category').value='all';$('searchSprites').value='';$('catalogBtn').click();assert.equal($('sprites').children.length,164);for(let b of $('sprites').children)b.click();
$('category').value='recipes';filterCatalog();assert.equal($('sprites').children.length,146);
$('category').value='all';$('searchSprites').value='793';filterCatalog();$('catalogEquip').click();assert.equal(weapon(a),793);assert(!tryAttack(a));pos(b,26,29);assert(tryAttack(a));advance(105);draw('whip');
$('searchSprites').value='arrow tower';filterCatalog();$('collect').click();assert.equal(bagFor(a)[6].spr,-355);$('stamp').click();gesture={changes:new Map()};paint(24,28);assert(wall.has(idOf(24,28)));assert.equal(modelFor(terrain.get(idOf(24,28))).parts.length,3);draw('towerbrush');importState(JSON.parse(JSON.stringify(exportState())));draw('afterbrush');
testlabel('catalog search, equip, add, signed IDs, brush, composites and map round trip');
for(let i=9;i<=14;i++){
 [a,b]=setup(i);draw('sample'+i);let s=Client.fxState();console.log(i,s[0]);assert(s.length);
 if(i===9){assert.equal(b.hp,0);assert.equal(s[0].life,12.5);assert(traces.some(t=>t.number===shotSample.number))}
 if(i===10){assert.equal(b.hp,200);assert(traces.some(t=>t.value===0))}
 if(i===11)assert.equal(s[0].first[4],7);
 for(let j=0;j<7;j++)tick();draw('sample'+i+'step');
 if(i===11){let w=Client.fxState()[0].first;assert.equal(w[4],0);assert(Math.abs(w[2]+2.6)<.000001);tick();assert(Math.abs(Client.fxState()[0].first[3]-.92)<.001)}
 advance(2250);assert.equal(Client.fxState().length,0);$('again').click();eq(Client.fxState(),s)
}
console.log("DONE 1")