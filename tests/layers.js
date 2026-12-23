$('preset').selectedIndex=3;scenario(true);
let k=idOf(3,3);
function brush(v){gesture={changes:new Map()};paintID=v;paint(3,3);historyMap.push(gesture.changes);gesture=null}
brush(16);brush(1);assert.equal(terrainSprite(k),1);assert.equal(terrain.get(k),1);
brush(15);assert.equal(terrainSprite(k),526);assert(wall.has(k));
brush(0);assert(!wall.has(k));assert.equal(terrainSprite(k),526);
$('undo').click();assert.equal(terrain.get(k),1);assert.equal(floors.get(k),526);
snapshot();brush(32);restore();assert.equal(floors.get(k),526);
importState(JSON.parse(JSON.stringify(exportState())));assert.equal(floors.get(k),526);
let d=readPlanner(csvGrid(exportGrid()),'CSV').data;
assert.equal(new Map(d.floors).get(k),526);assert.equal(new Map(d.terrain).get(k),1);
console.log('PASS floor under wall, repaint, remove, undo, reset, JSON, CSV');
let a={format:'ml-map/1',name:'Test',W:50,H:50,cells:[[20,1,1,[[990,0,0,0],[958,0,-1,1]]],[21,1,0,[]],[22,526,0,[]]]};
let c=mergeCaptures([a,{...a,cells:[[21,526,0,[]],[23,1,1,[[870,0,0,0]]]]}]);
importState(c);assert.equal(stacks.get(20).length,2);assert.equal(terrainSprite(21),526);assert(!missing(22));assert(missing(24));assert(wall.has(23));
assert.throws(()=>mergeCaptures([a,{...a,name:'Other'}]));
assert.throws(()=>importState({...c,stacks:[[20,[[4000,0,0,0]]]]},true));
console.log('PASS capture merges, blocked unknown ground, stacked artwork and validation');
let grid=Array.from({length:510},()=>[]);
for(let i=0;i<500;i++){grid[0][i+1]=i;grid[i+1][0]=i}
grid[1][1]=1;grid[1][2]=6;grid[1][3]=4;grid[1][4]=16;
['structures','see through','see doors'].forEach((label,i)=>{grid[506+i][26]='Type of Floor under '+label;grid[506+i][34]=['Wood','Clay','Stone'][i]});
let plan=readPlanner(grid,'Gale').data;
assert.equal(plan.W,500);assert.equal(plan.H,500);
assert.deepEqual(Array.from(new Map(plan.floors).values()),[526,234,1,1]);
console.log('PASS three planner floor categories, grid origin and dimensions');
let legacy=Array.from({length:126},()=>[]);
for(let i=0;i<100;i++){legacy[0][i+1]=i+'.0';legacy[i+1][0]=i+'.0'}
legacy[105][11]='wood wall';legacy[106][11]='stone wall';legacy[1][1]=1;legacy[1][2]=2;legacy[1][3]=19;
let uw=readPlanner(legacy,'UW').data;
assert.equal(uw.W,100);assert.equal(new Map(uw.terrain).get(0),2);assert.equal(new Map(uw.terrain).get(1),1);assert.equal(new Map(uw.floors).get(2),526);
console.log('PASS UW legend, decimal coordinates and gate floors');
