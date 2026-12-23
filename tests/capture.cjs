const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const window={jv:{map_title:{text:'Sample'},update_map_height:26,update_map_width:36},map:[],map_index:{},MAP_WIDTH:50,MAP_HEIGHT:50,mx:1,my:2};
let scan,payload,els=[];
for(let i=0;i<36;i++)for(let j=0;j<26;j++){
 window.map.push({spr:526});window.map_index[(i+1)*10000+j+2]={block:false,o:[]}
}
window.map_index[10002]={block:true,o:[{x:1,y:2,build:'990,n,974f,n,958f'}]};
let document={body:{append(){}},getElementById(){},createElement(){const node={style:{},getContext:()=>({fillRect(){}}),append(){}};els.push(node);return node}};
vm.runInNewContext(fs.readFileSync('tools/Mystera-Map-Capture.js','utf8'),{Map:null,window,document,setInterval:f=>scan=f,navigator:{clipboard:{writeText:s=>payload=JSON.parse(s)}}});
function copy(){els.find(n=>n.textContent==='Copy JSON').onclick()}
scan();copy();assert.equal(payload.cells.length,936);
assert.deepEqual(payload.cells[0],[101,526,1,[[990,0,0,0],[974,0,-1,1],[958,0,-2,1]]]);
window.map[0].spr=1;window.map_index[10002]={block:false,o:[]};scan();copy();assert.deepEqual(payload.cells[0],[101,1,0,[]]);
window.jv.map_title.text='Other';window.map[0].spr=21;scan();copy();assert.equal(payload.cells[0][1],1);
console.log('PASS client window origin, indexing, updated stacks and zone switch');
