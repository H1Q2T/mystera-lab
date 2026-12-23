// Each band ends just before the specified y coordinate. Store only painted
// cells in the layers above it. This keeps large editable maps small on disk.
let groundBands=[];
const biomeTiles={
 snow:[711,711,711,711,713,713,712],
 grass:[36,36,21],
 sand:[829,830,831,892,895]
};
function validateBands(bands,height){
 if(!Array.isArray(bands)||bands.length>height)return false;
 let start=0;
 for(const band of bands){
  if(!Array.isArray(band)||band.length!==2)return false;
  const [end,name]=band;
  if(!Number.isInteger(end)||end<=start||end>height||typeof name!=='string'||!Object.hasOwn(biomeTiles,name))return false;
  start=end
 }
 return !bands.length||start===height
}
function baseFloor(k){
 if(!groundBands.length)return;
 const y=Math.floor(k/W);
 for(const [end,name] of groundBands)if(y<end){
  // Stable variation from the supplied terrain sheet, independent of combat RNG.
  const sprites=biomeTiles[name];
  let h=Math.imul(k+1,0x9e3779b1);
  h=Math.imul(h^(h>>>16),0x21f0aaad);
  return sprites[((h^(h>>>15))>>>0)%sprites.length]
 }
}
function drawBands(g,bands,x,y,width,scale){
 let start=0;
 for(const [end,name] of bands||[]){
  const top=Math.round(y+start*scale);
  rect(g,mapColor(biomeTiles[name][0],false),x,top,width,Math.round(y+end*scale)-top);
  start=end
 }
}
function mappedTiles(d){return d.groundBands?.length?d.W*d.H:d.terrain.length}
function terrainMap(data){
 mapCheck(data.groundBands?.length&&validateBands(data.groundBands,data.H),'Invalid terrain bands.');
 const d=transferBase(data.W,data.H,data.name);
 d.mapKind='game';d.groundBands=structuredClone(data.groundBands);
 return spawnOnMap(d)
}
function unpackMap(data){
 if(data.format==='lab-terrain/1')return terrainMap(data);
 if(data.format==='ml-map/1')return mergeCaptures([data]);
 return data
}
