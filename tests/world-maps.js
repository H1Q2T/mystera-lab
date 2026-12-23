// Exercise the selector and actual renderer with the project library.
const maps=areaCopies.filter(o=>o.source==='Included');
const byFile=file=>maps.find(o=>o.key===file);
const captureFiles=bundledMaps.filter(([,d])=>d.format==='ml-map/1');
const gale=byFile('Galebrook.json'),well=byFile('Wellington.json');
assert(gale&&well);
assert(captureFiles.length>=32);
openWorld();$('gameMaps').click();
const gameList=()=>$('areas').children.filter(b=>b.entry).map(b=>b.entry);
const sorted=gameList().map(e=>e.name);
assert.equal(JSON.stringify(sorted),JSON.stringify([...sorted].sort((a,b)=>a.localeCompare(b,'en'))));
assert(gameList().includes(gale)&&gameList().includes(well)&&gameList().some(o=>o.i===8));
assert(!gameList().some(o=>o.i===4));
$('findArea').value='Southsands';fillAreas();assert.equal(picked.name,'South Sands Desert');
$('findArea').value='Galebrook';$('excelMaps').click();assert.equal(picked.i,4);
$('gameMaps').click();assert.equal(picked,gale);
assert($('zoneCaption').textContent.includes('snow 0–99'));
console.log('PASS sorted game library, desert search and independent Galebrook base plan');
let total=0,complete=0;
for(const [file,source] of captureFiles){
 const entry=byFile(file);
 assert(entry,file);
 assert.equal(entry.name,source.name);
 describeArea(entry);
 openRegion(entry);
 assert.equal(sceneName,source.name);
 assert.equal(mapKind,'game');assert.equal(W,source.W);assert.equal(H,source.H);
 assert.equal(groundBands.length,0);
 const cells=new Map(source.cells.map(row=>[row[0],row]));
 total+=cells.size;
 assert.equal(terrain.size,cells.size);
 assert.equal(partial,cells.size!==W*H);
 if(!partial)complete++;
 for(const p of ps)assert(!block(p.x,p.y));
 for(let k=0;k<W*H;k++){
  const row=cells.get(k);
  if(!row){assert(missing(k));assert(block(k%W,Math.floor(k/W)));continue}
  assert(!missing(k));
  assert.equal(terrainSprite(k),row[1]);
  assert.equal(wall.has(k),!!row[2]);
  assert.equal(JSON.stringify(structureAt(k,terrain.get(k)).parts),JSON.stringify(row[3]),file+' tile '+k)
 }
 render(performance.now());
}
console.log('PASS '+captureFiles.length+' captures, '+total+' recorded tiles, '+complete+' complete grids, all unknowns blocked');
function verifyGround(entry,expected){
 openRegion(entry);
 assert.equal(sceneName,entry.name);assert.equal(W,500);assert.equal(H,500);
 assert(!partial&&!hasStairs());assert.equal(mappedTiles(entry.data),250000);
 assert(!terrain.size&&!floors.size&&!wall.size);
 assert.equal(mapKind,'game');
 for(let y=0;y<500;y++){
  const tiles=biomeTiles[expected(y)];
  for(let x=0;x<500;x++){
   const k=idOf(x,y);
   assert(tiles.includes(terrainSprite(k)));assert(!block(x,y))
  }
 }
 assert(block(500,499)&&block(499,500)&&block(-1,0)&&block(0,-1));
 for(const y of [0,99,100,399,400,499]){
  visit(250,y);render(performance.now());
  const k=idOf(250,y);
  assert.equal(structureAt(k,0).base,terrainSprite(k))
 }
 drawAtlas(true);
}
verifyGround(well,()=>'grass');
verifyGround(gale,y=>y<100?'snow':y<400?'grass':'sand');
console.log('PASS 500,000 walkable tiles, snow and sand cutoffs, overview and out-of-bounds');
const k=idOf(9,99),snow=terrainSprite(k);
function brush(v){gesture={changes:new Map()};paintID=v;paint(9,99);historyMap.push(gesture.changes);gesture=null}
brush(1);assert(wall.has(k));assert.equal(structureAt(k,1).base,snow);
brush(15);assert.equal(terrainSprite(k),526);
brush(0);assert(!wall.has(k));assert.equal(terrainSprite(k),526);
brush(32);assert.equal(terrainSprite(k),snow);
$('undo').click();assert.equal(terrainSprite(k),526);
snapshot();restore();assert.equal(terrainSprite(k),526);
const text=JSON.stringify(exportState());
assert(text.length<64000);
const csv=exportGrid();
assert(csv.length<1024);
for(let state of [JSON.parse(text),savedProfile().data,readPlanner(csvGrid(csv),'Gale').data]){
 importState(state);assert.equal(terrainSprite(k),526);assert.equal(groundBands.length,3);
 assert(biomeTiles.sand.includes(terrainSprite(idOf(7,400))));
 assert(biomeTiles.grass.includes(terrainSprite(idOf(9,100))))
}
assert.throws(()=>importState({...exportState(),groundBands:[[100,'snow'],[99,'grass']]},true));
assert.throws(()=>importState({...exportState(),groundBands:[[500,'water']]},true));
assert.throws(()=>importState({...exportState(),groundBands:[[499,'sand']]},true));
assert.throws(()=>importState({...exportState(),partial:true},true));
assert(!transferBase(50,50,'Blank').groundBands?.length);
$('preset').selectedIndex=8;scenario(true);assert.equal(groundBands.length,0);
console.log('PASS terrain survives floor and structure edits, undo, reset, roster, JSON and CSV without leaking into other maps');
