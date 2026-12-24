const placed={1:870,2:936,3:881,4:928,5:928,6:-355,7:-355,8:781,9:817,10:784,11:-258,12:949,13:958,14:-177,18:937,22:-7,23:805,24:-239,26:-451,27:-327,29:798};
const structures=new Set([...Object.values(placed),-432,941,789,-149,-361,890,-356,285,945,1011,995,824,807,823,808,825]);
const solids=new Set([870,936,-355,781,817,784,-258,958,-177,805,-451,-327,798,-361,285,945,995,941]);
const composite=new Map([[-355,land.find(v=>v.label==='Arrow Tower').parts],[-177,land.find(v=>v.label==='Duel Statue').parts]]);
// Signed IDs select the item or terrain sheet.
composite.set(-258,[[-274,0,0,0],[-258,0,-1,1]]);
composite.set(958,[[990,0,0,0],[974,0,-1,1],[958,0,-2,1]]);
const gateSprites=new Map([[881,[881,881,897,897]],[928,[928,928,929,929]],[949,[949,949,948,948]]]);
for(const id of gateSprites.keys())solids.add(id);
for(const code of [3,4,5,12])blockedCodes.add(code);
let gates=new Map();
function spriteFor(v){return placed[v]??recipes[v-1000]?.s}
function newGate(p,open=false){return {owner:p.id,tribe:p.team,open,side:false}}
function loadGates(entries=[]){
 gates=new Map(entries);
 for(const [k,v] of terrain){
  if(!gateSprites.has(spriteFor(v)))continue;
  if(!gates.has(k))gates.set(k,newGate(ps[0],!!on(k%W,Math.floor(k/W))));
  if(gates.get(k).open)wall.delete(k);else wall.add(k)
 }
 groundCache={}
}
function linkAt(k,id){
 let x=k%W,y=Math.floor(k/W);
 for(const [dx,dy] of dir){
  if(!inside(x+dx,y+dy))continue;
  let key=idOf(x+dx,y+dy);
  if(spriteFor(terrain.get(key))===id)return key
 }
 return null
}
function structureAt(k,v){
 const floor=floors.get(k)??baseFloor(k);
 if(stacks.has(k))return {base:floor??21,parts:stacks.get(k),label:'Captured'};
 let m=modelFor(v),id=spriteFor(v),gate=gates.get(k);
 if(floor!==undefined)m={...(m||{parts:[],label:v&&mapCodes[v]?mapCodes[v]:'Ground'}),base:floor};
 if(!m)return m;
 if(gate?.open)return {...m,parts:[],label:m.label+' · Open'};
 if(gate&&gateSprites.has(id)){
  let frame=gateSprites.get(id)[+gate.side+2*gate.open];
  return {...m,parts:[[frame,0,0,0]],label:m.label+(gate.open?' · Open':' · Closed')+' · Owner '+gate.owner+' · Team '+(gate.tribe+1)}
 }
 if(id===784){
  let to=linkAt(k,817);
  return {...m,parts:[[to===null?784:to<k?818:816,0,0,0]],label:to===null?'Bellows · Unlinked':'Bellows → Bloomery '+to%W+', '+Math.floor(to/W)}
 }
 return m
}
function useStructure(p){
 if(!p?.hp||strict())return false;
 let [dx,dy]=dir[p.face],x=p.x+dx,y=p.y+dy;
 if(!inside(x,y))return false;
 let k=idOf(x,y),gate=gates.get(k);
 if(fountain(p,k))return true;
 if(gate){
  if(gate.owner!==p.id&&gate.tribe!==p.team){log(p,'cannot open this gate.');return true}
  if(on(x,y)||fire.some(f=>f.x===x&&f.y===y)){log(p,'doorway occupied.');return true}
  gate.open=true;gate.side=!!dx;wall.delete(k);
  p.x=x;p.y=y;p.walk=0;p.goal=null;Client.sync(p);closeVacated();
  groundCache={};
  record('gate',p,{x,y,...gate});log(p,gate.open?'opened the gate.':'closed the gate.');
  return true
 }
 if(spriteFor(terrain.get(k))!==784)return false;
 let to=linkAt(k,817);
 if(to===null)log(p,'needs a bloomery beside the bellows.');
 else{
  let tx=to%W,ty=Math.floor(to/W);
  record('bellows',p,{x,y,bloomery:[tx,ty]});effect(tx,ty,'#ffb456','+ Heat');log(p,'worked the bellows.')
 }
 return true
}
const models=new Map();
for(let [code,id] of [...Object.entries(placed),...recipes.map((r,j)=>[1000+j,r.s])]){
 models.set(+code,{base:[22,24].includes(+code)?10:21,parts:composite.get(id)||[[id,0,0,0]],label:recipeByID.get(id).n})
}
models.set(33,{parts:[],base:surfaces[33],label:'Stone road'});
models.set(34,{parts:[],base:surfaces[34],label:'Gravel road'});
models.set(99,{parts:[],base:21,label:'Painted ground'});
land.forEach((v,j)=>models.set(j+100,v));
const modelFor=v=>v<30&&assign[v]?null:models.get(v);
const missing=k=>partial&&!terrain.has(k);
function cellLabel(k){
 if(missing(k))return 'Unobserved';
 let v=terrain.get(k)||0,m=structureAt(k,v);
 if(!m)return mapCodes[v]||'Ground';
 let obj=m.parts.map(a=>a[0]).join(' / ');
 return (m.label||'Ground')+' · floor #'+m.base+(obj?' · '+obj:'')
}
function signedTile(g,id,x,y){Client.tileAt(g,id<0?'tile16':'item16',Math.abs(id),x,y)}
function drawBase(g,x,y,k,v,b){
 let i=x*32,j=y*32,m=structureAt(k,v);
 if(missing(k)){
  rect(g,'#142129',i,j,32,32);g.strokeStyle='#20303a';g.lineWidth=1;g.beginPath();g.moveTo(i,j+32);g.lineTo(i+32,j);g.stroke();return true
 }
 if(!m)return false;
 Client.tileAt(g,'tile16',flipTile&&altTiles[m.base]!==undefined?altTiles[m.base]:m.base,i,j);
 if(v>=99&&v<1000||stacks.has(k)||groundBands.length)Client.edge(g,x,y);
 for(let [id,dx,dy,f] of m.parts)if(!stacks.has(k)&&!f&&inside(x+dx,y+dy)){
  if(gates.get(k)?.side){g.save();g.translate(i+16,j+16);g.rotate(Math.PI/2);signedTile(g,id,-16,-16);g.restore()}
  else signedTile(g,id,i+dx*32,j+dy*32)
 }
 wallJoin(g,x,y,k,v);
 if(showBlocks&&b)rect(g,'#ed5b5e78',i,j,31,31);
 if(editWalls){g.strokeStyle='#fef3ce44';g.lineWidth=1;g.strokeRect(i+.5,j+.5,31,31)}
 return true
}
function drawHigh(g){
 let [cx,cy]=Client.cameraPos(),xx=Math.floor(-cx/32),yy=Math.floor(-cy/32);
 for(let y=Math.max(0,yy);y<Math.min(H,yy+17);y++)for(let x=Math.max(0,xx);x<Math.min(W,xx+25);x++){
  let key=idOf(x,y),m=structureAt(key,terrain.get(key));if(!m)continue;
  for(let [id,dx,dy,f] of m.parts)if(f&&inside(x+dx,y+dy))signedTile(g,id,(x+dx)*32,(y+dy)*32)
 }
}
