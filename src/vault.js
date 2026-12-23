const bundledMaps=@@shelf@@;
const mapKinds={game:'In-game maps',excel:'Excel maps',test:'Other · practice & animations'};
let mapKind='test',mapFilter='all',mapFolder=null;
const presetKind=i=>i===8?'game':(i===4||i===5)?'excel':'test';
function kindOf(d,i=null){
 if(Object.hasOwn(mapKinds,d.mapKind))return d.mapKind;
 if(i!=null&&i!==7)return presetKind(i);
 if(d.partial||d.sceneName==='Crossroads')return 'game';
 return d.sceneName?.startsWith('Galebrook ·')?'excel':'test'
}
// Large maps can exceed the localStorage quota on their own.
let database,rememberedFolder;
const linkKey='linked-folder';
function vaultRequest(method,...args){
 return new Promise((resolve,reject)=>{
  const run=()=>{
   try{
    let tx=database.transaction('maps',method==='getAll'?'readonly':'readwrite');
    let req=tx.objectStore('maps')[method](...args);
    tx.oncomplete=()=>resolve(req.result);
    tx.onabort=()=>reject(tx.error)
   }catch(e){reject(e)}
  };
  if(database)return run();
  let req=window.indexedDB.open('client-lab.maps',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('maps',{keyPath:'key'});
  req.onsuccess=()=>{database=req.result;run()};
  req.onerror=()=>reject(req.error)
 })
}
function addSnapshot(data,key,source){
 if(areaCopies.some(e=>e.key===key))return;
 // Copies from a previous session can also be present in the new build.
 if(source==='Browser'&&areaCopies.some(e=>e.source==='Included'&&e.key===snapshotName({key,name:data.sceneName})))return;
 if(source==='Included'){
  let old=areaCopies.findIndex(e=>e.source==='Browser'&&snapshotName(e)===key);
  if(old>=0)areaCopies.splice(old,1)
 }
 importState(data,true);
 areaCopies.unshift({data,key,name:data.sceneName||'Imported map',source})
}
async function loadLibrary(){
 let errors=0;
 for(let [file,data] of bundledMaps){
  try{addSnapshot(data.format==='ml-map/1'?mergeCaptures([data]):data,file,'Included')}catch{errors++}
 }
 if(window.indexedDB)try{
  for(let {data,key} of await vaultRequest('getAll')){
   if(key===linkKey){rememberedFolder=data;continue}
   try{addSnapshot(data,key,'Browser')}catch{errors++}
  }
 }catch{errors++}
 if(rememberedFolder&&!projectMode){
  try{
   if(await rememberedFolder.queryPermission({mode:'readwrite'})==='granted')await connectFolder(rememberedFolder);
   else{
    $('relinkMaps').hidden=false;
    folderNotice('Reconnect '+rememberedFolder.name+' to resume backups')
   }
  }catch{folderNotice('Link your map folder again to resume backups')}
 }
 if(errors)$('folderState').textContent=errors+' library read errors'
}
function saveSnapshot(data){
 const key=vaultKey+Date.now()+'-'+Math.random().toString(36).slice(2);
 let e={key,data,name:data.sceneName,source:'Browser'};
 areaCopies.unshift(e);
 if(window.indexedDB){
  e.pending=true;
  vaultRequest('put',{key,data}).catch(()=>localCopy(e)).finally(()=>{e.pending=false})
 }else localCopy(e);
 if(projectMode)saveProjectMap(e);
 else if(mapFolder)writeSnapshot(mapFolder,e).catch(()=>folderNotice('Folder write failed. Export JSON to keep a backup.'));
 return e
}
function localCopy(e){
 try{window.localStorage.setItem(e.key,JSON.stringify(e.data));e.local=true}
 catch{
  e.temp=true;
  noteSave('Browser storage full or unavailable · Export JSON');
  $('worldMsg').textContent='Storage unavailable or full. Export JSON to keep this copy.'
 }
}
function acceptImport(data){
 importState(data);
 const savedMap=structuredClone(exportState());
 saveSnapshot(savedMap);
 if(projectMode){
  let entry=areaCopies[0];
  entry.writing?.then(ok=>{if(ok&&sceneName===entry.name)noteSave('Saved to project · '+entry.name)})
 }else if(!areaCopies[0].temp)noteSave('Added to World maps · '+mapKinds[mapKind])
}
function folderNotice(msg){$('folderState').textContent=msg}
async function writeSnapshot(dir,e){
 let file=snapshotName(e);
 try{await dir.getFileHandle(file);throw Error('Already exists')}catch(err){if(err.name!=='NotFoundError')throw err}
 const handle=await dir.getFileHandle(file,{create:true});
 const stream=await handle.createWritable();
 try{await stream.write(JSON.stringify(e.data));await stream.close()}
 catch(err){try{await stream.abort()}catch{}throw err}
 e.file=file;
 if(dir===mapFolder)folderNotice('Saved to '+dir.name+' / '+file)
}
async function connectFolder(previous=null){
 if(!window.showDirectoryPicker){folderNotice('Folder access unavailable here. Use Export current or Export JSON.');return}
 let dir;
 try{
  if(previous){
   if(await previous.requestPermission({mode:'readwrite'})!=='granted')return;
   dir=previous
  }else dir=await window.showDirectoryPicker({id:'lab-maps',mode:'readwrite'});
  let loaded=[],failed=0;
  for await(let [file,h] of dir.entries()){
   if(h.kind!=='file'||!file.endsWith('.json'))continue;
   try{
    const f=await h.getFile();if(f.size>64000000)throw Error();
    let data=JSON.parse(await f.text());
    if(data.format==='ml-map/1')data=mergeCaptures([data]);
    importState(data,true);
    loaded.push([file,data])
   }catch{failed++}
  }
  disconnectFolder(false);mapFolder=rememberedFolder=dir;
  $('relinkMaps').hidden=true;
  if(window.indexedDB)vaultRequest('put',{key:linkKey,data:dir}).catch(()=>folderNotice('Linked for this session. Reconnect after reload.'));
  for(let [file,data] of loaded){
   const existing=areaCopies.find(e=>e.key===file||e.key.startsWith(vaultKey)&&file.endsWith('-'+e.key.slice(vaultKey.length)+'.json'));
   if(existing){existing.file=file;continue}
   addSnapshot(data,file,'Folder')
  }
  $('unlinkMaps').hidden=false;$('linkMaps').textContent='Change folder';
  $('copyMaps').hidden=false;
  folderNotice(dir.name+' · '+loaded.length+' read · '+failed+' skipped');
  mapFilter='all';$('findArea').value='';fillAreas()
 }catch(err){if(err.name!=='AbortError')folderNotice('Cannot read that folder. Check its permissions.')}
}
function disconnectFolder(forget=true){
 if(forget){
  rememberedFolder=null;$('relinkMaps').hidden=true;
  if(window.indexedDB)vaultRequest('delete',linkKey).catch(()=>folderNotice('Unable to forget the folder in browser storage'))
 }
 mapFolder=null;
 for(let i=areaCopies.length-1;i>=0;i--){
  if(areaCopies[i].source==='Folder')areaCopies.splice(i,1);
  else delete areaCopies[i].file
 }
 $('unlinkMaps').hidden=$('copyMaps').hidden=true;$('linkMaps').textContent='Link maps folder';
 folderNotice('Folder disconnected');fillAreas()
}
async function backupCopies(){
 const dir=mapFolder;if(!dir)return;
 $('copyMaps').disabled=true;
 let saved=0,failed=0;
 for(let e of areaCopies.filter(e=>e.source==='Browser'&&!e.file)){
  if(dir!==mapFolder)break;
  try{await writeSnapshot(dir,e);saved++}catch{failed++}
 }
 $('copyMaps').disabled=false;
 if(dir===mapFolder)folderNotice(dir.name+' · '+saved+' saved · '+failed+' failed')
}
