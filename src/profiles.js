function isSample(i){return i>=9&&i!==15}
function noteSave(label){
 $('saveState').textContent=label;
 $('saveState').hidden=!label;
 $('stock').hidden=activePreset===7||!label;
}
function savedProfile(){
 let data={v:2,simulation:true,mapKind,sceneName,partial,W,H,groundBands:saved.groundBands,assign:saved.assign||{},skins:savedSkins,
  floors:[...saved.floors],stacks:[...saved.stacks],gates:[...saved.gates],terrain:[...saved.terrain],blocks:[...saved.wall],players:saved.ps.map(q=>({...q,bag:savedBag[q.id]}))};
 return {version:1,chosen:saved.chosen,data}
}
function persistStart(){
 let i=activePreset,key=rosterPrefix+i,draft=savedProfile();
 customSetup=true;replayingOriginal=false;
 if(isSample(i)){
  $('sampleText').hidden=false;
  $('sampleText').textContent='Custom setup. Replay shows the original cast. Reset returns to your edit.'
 }
 let mode='Saved in this browser';
 try{importState(draft.data,true)}
 catch{noteSave('Reset saved in this tab only');log(null,'Check starting tiles and inventory before saving this setup to the browser.');return}
 let text=JSON.stringify(draft);
 profileMemory.set(key,text);profileMemory.set(rosterPrefix+'last',String(i));
 try{
  let db=window.localStorage;db.setItem(key,text);db.setItem(rosterPrefix+'last',String(i))
 }catch{mode='Saved in this tab only'}
 storageMode=mode;noteSave(mode)
}
function fetchProfile(key){
 if(profileMemory.has(key))return profileMemory.get(key);
 try{return window.localStorage.getItem(key)}catch{return null}
}
// A saved roster can still carry the old, smaller Crossroads window.
// Keep painted cells, loadouts and custom positions. Only fill unobserved cells.
function extendCrossroads(data){
 if(!data.partial||data.W!==cross.W||data.H!==cross.H)return;
 let known=new Set(data.terrain.map(([k])=>k));
 for(let key of ['terrain','floors','stacks','blocks']){
  data[key]??=[];
  for(let row of crossLayout[key]){
   if(!known.has(key==='blocks'?row:row[0]))data[key].push(structuredClone(row))
  }
 }
 data.partial=data.terrain.length<data.W*data.H
}
function loadProfile(i){
 let raw=fetchProfile(rosterPrefix+i);
 if(!raw)return false;
 try{
  let obj=JSON.parse(raw);
  if(obj.version!==1||!obj.data||!obj.data.players.some(p=>p.id===obj.chosen))return false;
  if(i===8)extendCrossroads(obj.data);
  importState(obj.data,true);
  importState(obj.data,false,i,obj.chosen);
  if(i===15)$('showRange').checked=true;
  let local=false;try{local=window.localStorage.getItem(rosterPrefix+i)===raw}catch{}
  storageMode=local?'Saved in this browser':'Saved in this tab only';noteSave(storageMode);
  log(null,'Restored your setup for '+sceneName+'.');
  return true
 }catch{return false}
}
function loadInitial(){
 let recent=fetchProfile(rosterPrefix+'last'),i=Number(recent);
 if(recent!=null&&Number.isInteger(i)&&i>=0&&i<16+spellTakes.length&&loadProfile(i))return;
 $('preset').selectedIndex=8;scenario()
}
function saveRoster(kind,p,before){
 let id=p?.id,idx=saved.ps.findIndex(a=>a.id===id);
 if(kind==='remove'){
  saved.ps=saved.ps.filter(a=>a.id!==id);
  for(let a of saved.ps)if(a.lockOn===id)a.lockOn=null;
  delete savedBag[id];delete savedSkins[id]
 }else if(kind==='all'){
  for(let a of saved.ps){let live=ps.find(b=>b.id===a.id);if(live)a.auto=live.auto}
 }else if(kind==='skin')savedSkins[id]=structuredClone(skins[id]);
 else if(kind==='bag'){
  savedBag[id]=structuredClone(bagFor(p));
  if(idx>=0){
   let q=saved.ps[idx];q.pace=p.pace;
   if(p.build){q.build??=structuredClone(p.build);q.build.gear=structuredClone(p.build.gear);q.build.offsets.pace=p.build.offsets.pace??0;recalc(q)}
  }
 }else if(idx<0){
  saved.ps.push(structuredClone(p));savedSkins[id]=structuredClone(skins[id]);savedBag[id]=structuredClone(bagFor(p))
 }else{
  let q=saved.ps[idx];
  for(let k of ['name','team','pace','face','food','hp','max','atk','def','auto','myst','order','lv','trail','build','level','creature','tribe',...Object.keys(testRadii)]){
   if(!before||JSON.stringify(before[k])!==JSON.stringify(p[k]))q[k]=structuredClone(p[k])
  }
  if(p.build)savedBag[id]=structuredClone(bagFor(p));q.hp=Math.min(q.hp,q.max)
 }
 saved.chosen=chosen;
 // A spawn that is free now can be occupied in the reset snapshot.
 let used=new Set();
 for(let q of saved.ps)if(q.hp){
  let valid=(x,y)=>inside(x,y)&&!used.has(idOf(x,y))&&!saved.wall.has(idOf(x,y))&&(!partial||saved.terrain.has(idOf(x,y)));
  if(!valid(q.x,q.y)){
   let closest=Infinity,tile;
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    let d=Math.abs(x-q.x)+Math.abs(y-q.y);
    if(d<closest&&valid(x,y)){closest=d;tile=[x,y]}
   }
   if(tile)[q.x,q.y]=tile;
   else{snapshot();break}
  }
  used.add(idOf(q.x,q.y))
 }
 persistStart()
}
function startingControls(){
 $('reset').onclick=()=>{if(replayingOriginal&&loadProfile(activePreset))return;restore()};
 $('save').onclick=()=>{snapshot();persistStart();if(projectMode||activePreset===7){let copy=structuredClone(exportState());try{importState(copy,true);saveSnapshot(copy)}catch{noteSave('Invalid map snapshot · check player positions')}}log(null,'Starting positions, stats, inventory and spell levels saved. '+$('saveState').textContent+'.')};
 $('stock').onclick=()=>{
  let i=activePreset;
  if(i===7||!window.confirm('Restore the original players and map for this scenario? Your saved setup for this scenario will be cleared.'))return;
  let k=rosterPrefix+i;
  try{
   let db=window.localStorage;
   db.removeItem(k);
   if(db.getItem(rosterPrefix+'last')===String(i))db.removeItem(rosterPrefix+'last')
  }catch{}
  profileMemory.delete(k);profileMemory.delete(rosterPrefix+'last');scenario(true)
 };
 $('again').onclick=()=>{
  let i=activePreset,hasSaved=!!fetchProfile(rosterPrefix+i);
  $('showFX').checked=true;scenario(true);replayingOriginal=hasSaved;
  if(hasSaved)noteSave('Original cast · Reset for your setup')
 }
}


