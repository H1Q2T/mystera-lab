// The portable build has no write token and keeps connect-src 'none'.
const projectToken=@@project@@;
let startupFile=@@startup@@;
const projectMode=!!projectToken;
function projectFile(e){
 if(!e)return '';
 return e.source==='Included'?e.key:e.projectFile||''
}
function snapshotName(e){
 const slug=e.name.replace(/[^a-z0-9_-]+/gi,'-').slice(0,40);
 return 'lab-'+slug+'-'+e.key.slice(vaultKey.length)+'.json'
}
async function projectWrite(route,body){
 if(!projectMode)throw Error('Open the project launcher to write maps.');
 const response=await fetch('/'+route,{method:'POST',headers:{'Content-Type':'application/json','X-Lab-Project':projectToken},body:JSON.stringify(body)});
 if(!response.ok)throw Error(await response.text())
}
function saveProjectMap(e){
 if(e.writing)return e.writing;
 if(projectFile(e))return Promise.resolve(true);
 const file=snapshotName(e);
 folderNotice('Writing maps/'+file+' …');
 e.writing=projectWrite('snapshot',{file,data:e.data}).then(()=>{
  e.projectFile=file;
  folderNotice('Saved · maps/'+file);
  return true
 }).catch(err=>{
  folderNotice('Project save failed. '+err.message+' Use Export JSON to keep a copy.');
  noteSave('Project save failed · Export JSON');
  return false
 }).finally(()=>{
  e.writing=null;
  if($('world').open)fillAreas(picked)
 });
 return e.writing
}
function showProjectOptions(o){
 const file=projectFile(o);
 $('pinMap').hidden=!projectMode||!file;
 $('pinMap').textContent=file===startupFile?'Clear startup':'Set startup';
 $('writeMap').hidden=!projectMode||o.source!=='Browser'||!!file;
 $('writeMap').disabled=!!o.writing;
 $('writeMap').textContent=o.writing?'Saving…':'Copy to project';
 $('mapFileName').textContent=file?'maps/'+file:'';
 $('mapFileName').hidden=!file
}
function bindProject(){
 $('linkMaps').hidden=projectMode;
 $('projectLabel').hidden=!projectMode;
 $('storeArea').textContent=projectMode?'Save to project':'Save copy';
 $('writeMap').onclick=()=>saveProjectMap(picked);
 $('pinMap').onclick=async()=>{
  let file=projectFile(picked);
  if(!file)return;
  if(startupFile===file)file='';
  $('pinMap').disabled=true;
  try{
   await projectWrite('startup',{file});startupFile=file;
   folderNotice(file?'Startup set. Commit maps/ to keep this choice.':'Startup cleared. The lab will resume your last setup.');
   fillAreas(picked)
  }catch(err){folderNotice('Startup unchanged. '+err.message)}
  finally{$('pinMap').disabled=false}
 }
}
function openStartup(){
 if(!startupFile)return;
 const entry=areaCopies.find(e=>projectFile(e)===startupFile);
 if(!entry){folderNotice('Startup map failed validation. Check maps/'+startupFile);return}
 importState(structuredClone(entry.data))
}
