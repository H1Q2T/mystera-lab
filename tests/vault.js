assert.equal(areaCopies.filter(e=>e.source==='Included').length,bundledMaps.length);
areaCopies.length=0;
$('preset').selectedIndex=3;scenario();
let [caster,victim]=ps;
Object.assign(caster,{x:6,y:4,face:1});caster.lv[5]=5;
Object.assign(victim,{x:9,y:4,hp:10});
wall.add(idOf(7,4));
assert(!line(caster,9,4));assert(!targets(area(caster,2)).includes(victim));
assert(cast(caster,4));assert(victim.hp>10);
assert(cast(caster,5));assert(victim.slow>0);
assert(cast(caster,6));for(let n=0;n<36;n++)tick();
assert(victim.mute>clock);
console.log('PASS healing, slow and delayed silence through a wall, Whirlwind still blocked');
W=H=21;caster.x=caster.y=10;
for(let d=0;d<4;d++)for(let tier=1;tier<=5;tier++){
 caster.face=d;caster.lv[5]=tier;fire=[];
 let [dx,dy]=dir[d],full=area(caster,5);
 assert.equal(full.length,3*(tier+1));
 for(let dist=1;dist<=tier+1;dist++)for(let lane of [-1,0,1]){
  fire=[{x:10+dist*dx+lane*dy,y:10+dist*dy-lane*dx,end:clock+1,owner:caster.id}];
  assert.deepEqual(area(caster,5),full.slice(0,3*(dist-1)));
  fire[0].end=clock;assert.deepEqual(area(caster,5),full)
 }
}
console.log('PASS Frostbite flat cutoff in all directions, distances, lanes and tiers');
$('preset').selectedIndex=8;scenario();openWorld();
const list=()=>$('areas').children.filter(n=>n.entry).map(n=>n.entry);
$('testMaps').click();assert(list().some(o=>o.i===16)&&list().some(o=>o.i===0));assert(!list().some(o=>o.i===8));
$('excelMaps').click();assert.equal(list()[0].i,4);
$('gameMaps').click();assert.equal(list()[0].i,8);
$('testMaps').click();openRegion(list().find(o=>o.i===16));assert.equal(activePreset,16);
assert.equal(mapKind,'test');
console.log('PASS selector groups and original spell demo launch');
const store=new Map(),files=new Map();
window.localStorage={get length(){return store.size},key(i){return [...store.keys()][i]},getItem(k){return store.get(k)},setItem(k,v){store.set(k,v)}};
const folder={name:'Archive',async *entries(){for(let [f,text] of files)yield [f,{kind:'file',getFile:async()=>({text:async()=>text})}]},
 async getFileHandle(f,opts){
  if(!files.has(f)&&!opts?.create)throw {name:'NotFoundError'};
  return {createWritable:async()=>({write:async data=>files.set(f,data),close:async()=>{}})}
 }};
window.showDirectoryPicker=async()=>folder;
acceptImport({...exportState(),mapKind:'excel',sceneName:'Planner'});
openWorld();await connectFolder();await backupCopies();assert.equal(files.size,1);
let cap={format:'ml-map/1',name:'Captured',W:50,H:50,cells:[[20,1,0,[]],[21,526,0,[]]]};
acceptImport(mergeCaptures([cap]));for(let i=0;i<12;i++)await Promise.resolve();
assert.equal(files.size,2);
disconnectFolder();store.clear();areaCopies.length=0;await connectFolder();
assert(areaCopies.some(e=>e.data.mapKind==='game'&&e.name==='Captured'));
assert(areaCopies.some(e=>e.data.mapKind==='excel'&&e.name==='Planner'));
openRegion(areaCopies.find(e=>e.name==='Captured'));assert.equal(floors.get(21),526);
console.log('PASS backup, automatic import saves and folder recovery with browser storage erased');
