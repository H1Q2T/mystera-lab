function mapCheck(ok,message='Invalid map data'){if(!ok)throw Error(message)}
function transferBase(W,H,name){
 mapCheck(Number.isInteger(W)&&Number.isInteger(H)&&W>=17&&H>=9&&W<=500&&H<=500,'Supported size is 17×9 through 500×500.');
 const {players,skins}=exportState();
 return {v:2,simulation:true,...structuredClone({players,skins}),W,H,mapKind:"excel",sceneName:String(name||'Imported').trim().slice(0,60),partial:false,
  floors:[],terrain:[],stacks:[],blocks:[],assign:{},gates:[]}
}
function spawnOnMap(d){
 let blocked=new Set(d.blocks),known=new Set(d.terrain.map(r=>r[0])),cx=d.W>>1,cy=d.H>>1;
 if(known.size){
  let x=0,y=0;for(let k of known){x+=k%d.W;y+=Math.floor(k/d.W)}
  cx=Math.round(x/known.size);cy=Math.round(y/known.size)
 }
 let choices=[];
 for(let k=0;k<d.W*d.H;k++){
  if(blocked.has(k)||d.partial&&!known.has(k))continue;
  let score=Math.abs(k%d.W-cx)+Math.abs(Math.floor(k/d.W)-cy);
  if(choices.length<d.players.length||score<choices.at(-1).score){
   choices.push({k,score});choices.sort((a,b)=>a.score-b.score);choices.length=Math.min(choices.length,d.players.length)
  }
 }
 mapCheck(choices.length===d.players.length,'Too little walkable ground for this roster. Capture more tiles or reduce the roster.');
 d.players.forEach((p,i)=>{let k=choices[i].k;p.x=k%d.W;p.y=Math.floor(k/d.W);p.auto=0;p.lockOn=null;p.hp=p.max});
 return d
}
function mergeCaptures(list){
 let a=list[0],d=transferBase(a.W,a.H,a.name);
 return spawnOnMap(Object.assign(d,captureLayers(list)))
}
function captureLayers(list){
 let a=list[0],cells=new Map();
 let d={W:a.W,H:a.H,partial:true,mapKind:'game',terrain:[],floors:[],stacks:[],blocks:[]};
 for(let z of list){
  mapCheck(z.format==='ml-map/1'&&z.W===a.W&&z.H===a.H&&z.name===a.name&&z.level===a.level,'Choose captures from one map and depth.');
  mapCheck(Array.isArray(z.cells)&&z.cells.length>0&&z.cells.length<=d.W*d.H,'Empty or oversized capture.');
  for(let cell of z.cells){
   mapCheck(Array.isArray(cell)&&cell.length===4&&Number.isInteger(cell[0])&&cell[0]>=0&&cell[0]<d.W*d.H&&[0,1].includes(cell[2])&&Array.isArray(cell[3]));
   cells.set(cell[0],cell)
  }
 }
 for(let [k,f,b,parts] of cells.values()){
  d.floors.push([k,f]);if(b)d.blocks.push(k);
  let id=parts.length===1&&parts[0]?.[1]===0&&parts[0]?.[2]===0?parts[0][0]:null;
  let code=({881:3,928:4,949:12,870:1,936:2})[id]||99;
  if(code!==99&&(!b||parts[0][3]!==0))code=99;
  d.terrain.push([k,code]);if(code===99&&parts.length)d.stacks.push([k,parts])
 }
 d.partial=cells.size<d.W*d.H;
 return d
}
function exportGrid(){
 let rows=[['ML-LAYERS-1',W,H,Number(partial),...groundBands.map(([end,kind])=>end+'='+kind)].join(','),'x,y,brush,floor,blocked'];
 for(let k=0;k<W*H;k++){
  if(!terrain.has(k)&&!floors.has(k)&&!wall.has(k))continue;
  rows.push([k%W,Math.floor(k/W),terrain.get(k)||0,floors.get(k)??'',+wall.has(k)].join(','))
 }
 return rows.join('\r\n')
}
function bindExchange(){
 let candidate=null,seq=0,book=null;
 const say=t=>$('transferStatus').textContent=t;
 function reset(){candidate=null;$('acceptMap').disabled=true;say('Reading…');return ++seq}
 function preview(data,label,n){
  if(n!==seq)return;
  importState(data,true);candidate=data;$('acceptMap').disabled=false;
  say(data.sceneName+' · '+data.W+' × '+data.H+' · '+mappedTiles(data)+' mapped cells · '+(data.floors?.length||0)+' floor entries · '+label)
 }
 function fail(e,n){if(seq===n)say(e.message||'Cannot read map.')}
 function readText(text,name,n){
  text=text.replace(/[\r\n]+$/,'').replace(/^\uFEFF/,'');
  if(text.trimStart().startsWith('{'))return json([JSON.parse(text)],n);
  let {data,label}=readPlanner(csvGrid(text),name);
  preview(data,label,n)
 }
 function json(items,n){
  if(items.length===1&&items[0].format==='lab-terrain/1')return preview(terrainMap(items[0]),'Terrain map',n);
  if(items.length===1&&items[0].v===2)return preview(items[0],'Lab JSON',n);
  let d=mergeCaptures(items);
  preview(d,Math.round(10000*d.terrain.length/(d.W*d.H))/100+'% explored · unknown tiles stay blocked',n)
 }
 async function sheet(){
  const n=reset();
  try{
   let s=book[+$('sheetChoice').value],{data,label}=readPlanner(await s.rows(),s.name);
   preview(data,label,n)
  }catch(e){fail(e,n)}
 }
 $('transfer').onclick=()=>{$('exchange').showModal()};
 $('exitExchange').onclick=()=>$('exchange').close();
 $('readPaste').onclick=()=>{let n=reset();$('sheetRow').hidden=true;try{readText($('pasteGrid').value,'Pasted map',n)}catch(e){fail(e,n)}};
 $('sheetChoice').onchange=sheet;
 $('transferFile').onchange=async e=>{
  let files=[...e.target.files];e.target.value='';if(!files.length)return;
  let n=reset();$('sheetRow').hidden=true;
  try{
   mapCheck(files.reduce((a,f)=>a+f.size,0)<=64000000,'Choose up to 64 MB of files.');
   if(files.length>1)return json(await Promise.all(files.map(async f=>JSON.parse(await f.text()))),n);
   let f=files[0];
   if(!/\.xlsx$/i.test(f.name))return readText(await f.text(),f.name,n);
   let sheets=await openPlanner(await f.arrayBuffer());if(seq!==n)return;
   book=sheets;$('sheetChoice').replaceChildren();book.forEach((s,i)=>option('sheetChoice',i,s.name));$('sheetRow').hidden=false;await sheet()
  }catch(err){fail(err,n)}
 };
 $('pasteGrid').oninput=()=>{seq++;candidate=null;$('acceptMap').disabled=true;say('Choose Read paste to preview the new data.')};
 $('acceptMap').onclick=()=>{
  if(!candidate)return;
  let old=structuredClone(exportState());
  try{acceptImport(candidate);previousMap={name:old.sceneName,data:old};$('exchange').close();$('world').close();focusArena()}catch(e){say(e.message)}
 };
 $('exportLab').onclick=()=>download('Lab-map.json',exportState());
 $('exportPlan').onclick=()=>{
  let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([exportGrid()],{type:'text/csv;charset=utf-8'}));
  a.download='Lab-layers.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
}
