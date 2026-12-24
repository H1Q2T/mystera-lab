let db=new Map();
window.localStorage={get length(){return db.size},key(i){return [...db.keys()][i]},getItem(k){return db.get(k)??null},setItem(k,v){db.set(k,v)},removeItem(k){db.delete(k)}};
function pass(x){console.log('PASS',x)}
function eq(a,b){assert.deepEqual(JSON.parse(JSON.stringify(a)),JSON.parse(JSON.stringify(b)))}
function submit(){$('editForm').onsubmit({preventDefault(){}})}
function pick(i){$('preset').selectedIndex=i;scenario()}
function reboot(){profileMemory.clear();loadInitial()}
function readySpells(){
 let p=player();
 assert.equal(p.name,'Opal');assert.equal(p.max,987);assert.equal(p.hp,610);assert.equal(p.myst,3527);
 assert.equal(p.atk,79);assert.equal(p.bowRange,5.75);
 eq(p.lv,[3,3,3,5,5,5,4,3,1]);eq(order(p),[0,2,1,6,3,4,5,7]);
 assert(Client.getButton(p,7).ready&&Client.getButton(p,5).ready)
}
edit(player());$('maxSpells').click();$('name').value='Opal';$('max').value=987;$('hp').value=610;$('myst').value=3527;$('bowRange').value='5.75';$('atk').value=79;submit();
readySpells();assert(db.has(rosterPrefix+8));
pass('Player Apply saves stats, bow range, all levels and full eight-slot bank');
act(5);tick();assert(!Client.getButton(player(),5).ready);assert.equal(player().myst,3377);assert(Client.fxState().some(f=>f.kind==='frost'));
act(7);tick();assert(!Client.getButton(player(),7).ready);assert(fire.length>0);
assert(traces.some(a=>a.slot===6&&a.i===5)&&traces.some(a=>a.slot===7&&a.i===7));
pass('Seventh and eighth slot casts and cooldowns from an edited player');
$('reset').click();readySpells();assert.equal(fire.length,0);assert.equal(clock,0);
pass('Reset restores edited setup with resources and no cooldowns');
pick(3);assert.equal(player().lv[7],3);pick(8);readySpells();reboot();readySpells();assert.equal($('preset').selectedIndex,8);
pass('Per-scenario isolation, switch back and browser storage reload');
let o=player();
changeView(true);changeView(false);assert.equal(player(),o);
edit(o);$('lv7').value=0;$('cancel').click();$('reset').click();readySpells();
pass('Lab and Game share edits, Cancel discards drafts');
let q=ps[1];edit(q);$('name').value='Ash';$('lv5').value='3';$('lv7').value='2';editOrder=[7,5,0,2,1,6,3,4];submit();
reboot();assert.equal(player().name,'Ash');eq(order(player()).slice(0,2),[7,5]);
Client.key('q',true);Client.key('q',false);tick();assert(player().cd[7]>clock);
Client.key('e',true);Client.key('e',false);tick();assert(player().cd[5]>clock);
select(ps[0]);readySpells();pass('Second player selection, key order and spell levels survive reopening');
$('add').click();let third=chosen;assert.equal(ps.length,3);edit(player());$('name').value='Iona';submit();reboot();assert.equal(player().name,'Iona');assert.equal(ps.length,3);
edit(player());$('remove').click();reboot();assert.equal(ps.length,2);assert(!ps.some(p=>p.id===third));
pass('Added and removed players persist');
act(5);tick();let p=player(),after=p.myst;assert(after<3527);edit(p);$('name').value='Test';submit();assert.equal(player().myst,after);
$('reset').click();assert.equal(player().myst,3527);assert.equal(player().name,'Test');
pass('Editing one field mid-fight does not save spent myst');
pick(20);assert(fire.length);edit(player());$('name').value='Fenn';$('refillStats').click();$('maxSpells').click();submit();
$('reset').click();assert.equal(fire.length,0);assert.equal(player().myst,2000);assert.equal(player().name,'Fenn');
$('again').click();assert.equal(fire.length,8);assert.equal(player().name,'Vale');
$('reset').click();assert.equal(fire.length,0);assert.equal(player().name,'Fenn');reboot();assert.equal(player().name,'Fenn');
pass('Edited sample is playable on reset, original recording remains replayable');
pick(6);
for(let f=0;f<4;f++){
 let p=player();p.x=200;p.y=200;p.face=f;p.lv[6]=4;p.cd[6]=0;Client.reset();
 act(6);tick();
 let a=Client.fxState().find(a=>a.kind==='sprite_thrust');
 assert(a);assert.equal(a.first[2],.8);assert.equal(p.face,f);let loc=a.first.slice();
 for(let n=0;n<6;n++)tick();
 let b=Client.fxState().find(a=>a.kind==='sprite_thrust').first;
 assert(b[1]<loc[1]-12&&Math.abs(loc[0]-b[0])<.1);assert.equal(b[2],.8);assert.equal(traces.filter(s=>s.kind==='sprite_thrust').at(-1).d[1],0)
}
pass('All four facings have identical upward thrust and retain actor facing');
for(let face=0;face<4;face++){
 let [dx,dy]=dir[face];let [p,q]=ps;p.face=face;p.x=200;p.y=200;
 for(let tier=1;tier<=5;tier++){
  p.lv[5]=tier;let dist=tier+1;let cells=area(p,5);assert.equal(cells.length,dist*3);
  assert(cells.every(([x,y])=>{let depth=(x-p.x)*dx+(y-p.y)*dy,lat=(x-p.x)*dy-(y-p.y)*dx;return depth>=1&&depth<=dist&&Math.abs(lat)<=1}));
  q.x=p.x+dx*dist+dy;q.y=p.y+dy*dist-dx;
  assert(targets(cells).includes(q));q.x+=dx;q.y+=dy;assert(!targets(cells).includes(q));
 }
}
activeProfile['5-5']={...defaults(5,5),reach:2};assert.equal(rule(player(),5).reach,6);
pass('Frostbite tiers 1–5, laterals, maximum hits and first missed row including old profile import');

pick(8);$('preset').selectedIndex=0;
edit(player());$('lv7').value=2;submit();assert.equal(activePreset,8);assert(!db.has(rosterPrefix+0));reboot();assert.equal(player().lv[7],2);assert.equal(sceneName,'Crossroads');
pass('An out-of-date scenario selector cannot put a saved roster under the wrong map');
switchWeapon(793);reboot();assert.equal(weapon(player()),793);assert.equal(player().lv[7],2);
pass('Explicit weapon selection persists with learned tiers');
let old=exportState();old.sceneName='Testing edited map';importState(old);edit(player());$('name').value='Cat';submit();reboot();assert.equal(player().name,'Cat');assert.equal(sceneName,'Testing edited map');assert.equal(activePreset,7);
pass('Reload last edited custom map and player');
pick(8);assert.equal(player().name,'Test');window.confirm=()=>true;$('stock').click();assert.equal(player().name,'Vale');assert.equal(player().lv[7],3);assert(!db.has(rosterPrefix+8));
pass('Restoring scenario defaults does not change other saved rosters');
pick(15);window.localStorage.setItem=()=>{throw Error('Storage disabled')};
edit(player());$('lv7').value='2';submit();assert($('saveState').textContent.includes('tab'));pick(3);pick(15);assert.equal(player().lv[7],2);
pass('Storage disabled keeps edits in this session');
console.log('DONE profiles')
