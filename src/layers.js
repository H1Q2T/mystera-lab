// A floor entry stores the terrain-sheet ID independently of the object brush.
let floors=new Map(), stacks=new Map();
const surfaces={15:526,16:1,17:234,19:325,20:105,21:22,33:2,34:254};
function underGroup(v){
 if([1,2,22,24].includes(v))return 0;
 if([3,4,5,12].includes(v))return 2;
 return [6,7,8,9,10,11,13,14,18,23,25,26,27,28,29].includes(v)?1:-1
}
function validateLayers(d,ok,num,size){
 if(d.groundBands!==undefined)ok(validateBands(d.groundBands,d.H)&&(!d.groundBands.length||!d.partial));
 const seen=new Set();
 for(let [items,parts] of [[d.floors??[],false],[d.stacks??[],true]]){
  seen.clear();ok(Array.isArray(items)&&items.length<=size);
  for(let entry of items){
   ok(Array.isArray(entry)&&entry.length===2);
   let [k,v]=entry;ok(num(k,0,size-1)&&!seen.has(k));seen.add(k);
   if(parts)ok(Array.isArray(v)&&v.length<=96&&v.every(a=>Array.isArray(a)&&a.length===4&&num(a[0],-1023,1023)&&num(a[1],-32,32)&&Number.isFinite(a[2])&&Math.abs(a[2])<=32&&num(a[3],0,1)));
   else ok(num(v,0,1023))
  }
 }
}
function rememberCell(k){
 if(!gesture.changes.has(k))gesture.changes.set(k,[terrain.get(k)||0,wall.has(k),gates.get(k),floors.get(k),stacks.get(k)]);
 groundCache={}
}
function paint(x,y){
 if(!inside(x,y))return;
 let k=idOf(x,y),old=terrain.get(k)||0;
 let v=({825:15,823:16,824:17,808:33,807:34})[recipes[paintID-1000]?.s]??paintID;
 let structure=!!old&&!(old in surfaces)&&old!==99||stacks.has(k);
 if(old>=100&&old<1000&&v!==32&&v!==30&&v!==31&&!floors.has(k)&&!stacks.has(k)){
  if(blockedCodes.has(v)&&on(x,y))return;
  rememberCell(k);floors.set(k,modelFor(old).base)
 }
 if(v===30||v===31){
  if(gates.has(k)||v===30&&on(x,y))return;
  rememberCell(k);if(v===30)wall.add(k);else wall.delete(k);return
 }
 if(v in surfaces||v===32){
  let base=surfaces[v];
  if(base===325&&on(x,y))return;
  rememberCell(k);
  if(v===32)floors.delete(k);else floors.set(k,base);
  if(!structure){
   if(v!==32)terrain.set(k,v);else if(partial)terrain.set(k,99);else terrain.delete(k);
   if(base===325)wall.add(k);else wall.delete(k)
  }
  return
 }
 let solid=blockedCodes.has(v);
 if(solid&&on(x,y)||v===old&&!stacks.has(k)&&v!==0)return;
 rememberCell(k);
 if(old in surfaces&&!floors.has(k))floors.set(k,surfaces[old]);
 if(!v&&!structure)floors.delete(k);
 stacks.delete(k);gates.delete(k);
 if(gateSprites.has(spriteFor(v)))gates.set(k,newGate(player()));
 if(v)terrain.set(k,v);else if(partial||floors.has(k))terrain.set(k,99);else terrain.delete(k);
 if(solid||!v&&floors.get(k)===325)wall.add(k);else wall.delete(k)
}
function closeVacated(){
 for(let [k,g] of gates)if(g.open&&!on(k%W,Math.floor(k/W))){
  g.open=false;wall.add(k);groundCache={}
 }
}
function wallJoin(g,x,y,k,v){
 let id=spriteFor(v);
 if(![870,936].includes(id)||!y||![870,936].includes(spriteFor(terrain.get(k-W))))return;
 signedTile(g,id===870?931:916,x*32,y*32-24)

}
