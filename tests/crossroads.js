const source=JSON.parse(fs.readFileSync('maps/seeds/crossroads.json','utf8'));
assert.equal(source.name,'Crossroads');
assert.equal(source.W*source.H,2500);
assert(source.cells.length>=2465&&source.cells.length<=2500);
assert.equal(terrain.size,source.cells.length);
assert.equal(partial,source.cells.length!==2500);
let positions=new Set();
for(let [k,f,b,parts] of source.cells){
 assert(!positions.has(k));positions.add(k);
 assert.equal(terrainSprite(k),f);
 assert.equal(wall.has(k),!!b);
 assert.equal(JSON.stringify(structureAt(k,terrain.get(k)).parts),JSON.stringify(parts))
}
for(let k=0;k<2500;k++)if(!positions.has(k)){
 assert(missing(k));assert(block(k%50,Math.floor(k/50)))
}
console.log('PASS Crossroads seed matches every recorded floor, object layer and collision');
let old=savedProfile();
for(let key of ['terrain','floors','stacks','blocks']){
 old.data[key]=old.data[key].filter(row=>{
  let k=key==='blocks'?row:row[0];
  return k%50>=12&&k%50<=47&&k>=16*50&&k<42*50
 })
}
assert.equal(old.data.terrain.length,936);
old.data.partial=true;old.data.players[0].name='Veteran';
old.data.floors[0][1]=526;
profileMemory.set(rosterPrefix+8,JSON.stringify(old));
assert(loadProfile(8));assert.equal(player().name,'Veteran');assert.equal(terrain.size,source.cells.length);
assert.equal(floors.get(old.data.floors[0][0]),526);
console.log('PASS legacy Crossroads profile picks up additional tiles and keeps local edits');
