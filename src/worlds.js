// In-game entries come from project maps, with Crossroads as the built-in scenario.
const vaultKey='client-lab.map.v1.',areaCopies=[];
let picked=null,previousMap=null;
function setupName(i){
 let t=spellTakes[i-16];if(t)return spells[t.s][0]+' '+t.l+' · example';
 return (i===8?'Crossroads':i===4?'Galebrook · West base':i===5?'Galebrook · East base':$('preset').options?.[i]?.textContent)||'Practice'
}
function mapColor(floor,solid){
 if(solid)return '#274839';
 if(floor===325)return '#407792';
 if([711,712,713,714].includes(floor))return '#deeff2';
 if([829,830,831,892,893,894,895].includes(floor))return '#e4cb85';
 if(floor===21||floor===36)return '#77ac63';
 if(floor===1||floor===2||floor===43)return '#b8b39a';
 return '#c9975a'
}
function coverage(d){
 const size=d.W*d.H,count=mappedTiles(d);
 return (100*count/size).toLocaleString('en',{maximumFractionDigits:3})+'% mapped · '+(size-count).toLocaleString()+' unknown'
}
function previewRegion(entry){
 let c=$('zonePreview'),g=c.getContext('2d'),d=entry.data,w=c.width,h=c.height;
 g.imageSmoothingEnabled=false;g.clearRect(0,0,w,h);
 rect(g,'#0e181b',0,0,w,h);
 for(let x=0;x<w;x+=18)rect(g,'#19282a',x,0,1,h);
 for(let y=0;y<h;y+=18)rect(g,'#19282a',0,y,w,1);
 if(!d)return;
 let t=new Map(d.terrain),walls=new Set(d.blocks);
 let x0=0,y0=0,x1=d.W-1,y1=d.H-1;
 const floorByCell=new Map(d.floors);
 if(entry.i===4){x0=43;y0=321;x1=224;y1=398}
 let cols=x1-x0+1,rows=y1-y0+1,unit=Math.min((w-10)/cols,(h-10)/rows),dw=cols*unit,dh=rows*unit;
 let left=(w-dw)/2,top=(h-dh)/2;
 rect(g,d.partial?'#10191c':'#2f533e',left,top,dw,dh);
 drawBands(g,d.groundBands,left,top,dw,unit);
 function paintTile(k,color){
  let x=k%d.W-x0,y=Math.floor(k/d.W)-y0;
  let u=Math.floor(left+x*unit),v=Math.floor(top+y*unit);
  rect(g,color,u,v,Math.max(1,Math.ceil(left+(x+1)*unit)-u),Math.max(1,Math.ceil(top+(y+1)*unit)-v))
 }
 for(let [k,id] of t){
  let m=models.get(id),base=m?.base;
  paintTile(k,id===99?mapColor(floorByCell.get(k),walls.has(k)):shades[id]||(walls.has(k)?m?.parts?.length?'#274f38':'#4a6c58':base===21?'#61984f':base===10?'#aab0a6':'#9b955f'))
 }
 for(let k of walls)if(!t.has(k))paintTile(k,'#677073');
 for(let p of d.players||[]){
  let x=left+(p.x-x0+.5)*unit,y=top+(p.y-y0+.5)*unit;
  ring(g,'#0c1919',x,y,4.5,4);ring(g,'#ffdb85',x,y,4.5,2)
 }
}
function seedRegion(name){
 if(name==='Crossroads')return {name,i:8,data:{...crossLayout,players:[{x:24,y:29},{x:28,y:29}]}};
 if(name==='Galebrook'){
  let data={W:500,H:500,terrain:[],blocks:[],players:[{x:82,y:342},{x:161,y:380}]};
  for(let j=0;j<78;j++)for(let x=0;x<182;x++){
   let t=parseInt(planRows[j][x],32);if(!t)continue;
   let k=(j+321)*500+x+43;data.terrain.push([k,t]);if(blockedCodes.has(t))data.blocks.push(k)
  }
  return {name:'Galebrook · Base plan',i:4,data}
 }
 return {name}
}
const crossLayout=captureLayers([cross]);
const atlasEntries=['Crossroads','Galebrook'].map(seedRegion),blankEntry={name:'Custom map',custom:true};
function mapCaption(o){
 const d=o.data;
 if(o.demo)return spellTakes[o.i-16]?.desc||'Open this practice setup to test movement and attacks.';
 if(!d)return 'Choose grid dimensions in tiles. Paint with Edit map or add a background in Art & maps.';
 const size=d.W+' × '+d.H+' · ';
 if(d.groundBands?.length){
  let start=0;
  const bands=d.groundBands.map(([end,name])=>{
   const label=name+' '+start+'–'+(end-1);
   start=end;return label
  });
  return size+bands.join(' · ')+' (rows). '+d.terrain.length.toLocaleString()+' painted.'
 }
 const info=o.i===4?'Base plan detail. Both stairways are marked.':d.partial?coverage(d)+'. Unknown tiles block movement.':'Gold rings mark player positions.';
 return size+d.terrain.length.toLocaleString()+' tiles · '+d.blocks.length.toLocaleString()+' blocked. '+info
}
function describeArea(o){
 picked=o;let d=o.data,empty=!d&&!o.demo,seed=o.i!=null;
 $('zoneState').textContent=o.demo?'Practice setup':o.i===8?'Capture':seed?'Excel':o===previousMap?'Previous scene':empty?'New workspace':o.temp?'In this tab':d.groundBands?.length?'Terrain':o.format==='ml-map/1'?'Capture':o.source||'Saved copy';
 $('zoneTitle').textContent=o.name;
 $('newRegion').hidden=!empty;$('openActions').hidden=empty;
 $('openZone').textContent=seed||o.format?'Open in lab':'Load copy';
 $('backupZone').hidden=seed;$('eastZone').hidden=o.i!==4;
 $('forgetZone').hidden=o.source!=='Browser'||!!o.writing||!!projectFile(o);
 showProjectOptions(o);
 $('emptyZone').hidden=!empty;$('zoneName').value=o.custom?'':o.name;
 $('emptyZone').textContent=o.demo?'': 'No terrain yet';
 $('zoneCaption').textContent=mapCaption(o);
 $('planBox').hidden=!!o.demo;
 previewRegion(o);
 for(let b of $('areas').children)if(b.entry){b.classList.toggle('chosen',b.entry===o);b.setAttribute('aria-pressed',String(b.entry===o))}
}
function fillAreas(want=picked){
 let panel=$('areas'),query=$('findArea').value.toLowerCase().replace(/[ _-]/g,''),visible=[];
 panel.replaceChildren();
 function group(label,arr){
  let entries=arr.filter(o=>o.name.toLowerCase().replace(/[ _-]/g,'').includes(query));if(!entries.length)return;
  let h=document.createElement('h3');h.textContent=label;panel.append(h);
  for(let o of entries){
   let b=document.createElement('button'),n=document.createElement('span'),tag=document.createElement('small');
   n.textContent=o.name;if(o.key?.startsWith(vaultKey))b.title=new Date(Number(o.key.slice(vaultKey.length).split('-')[0])).toLocaleString();tag.textContent=o.demo?(o.i>=16?'Spell':o.i>=9&&o.i!==15?'Attack':'Practice'):o.i===8?(100*o.data.terrain.length/(o.data.W*o.data.H)).toFixed(1)+'%':o.i!=null?'Base':o.custom?'+':o.data?o.data.W+' × '+o.data.H:'Unmapped';
   const file=projectFile(o);
   if(file){
    const d=o.data;
    tag.textContent=file===startupFile?'★ Startup':o.format==='lab-terrain/1'?'Terrain':o.format==='ml-map/1'?(d.partial?(100*d.terrain.length/(d.W*d.H)).toFixed(1)+'%':'100%'):'Project';
    b.title='maps/'+file
   }else if(o===previousMap)tag.textContent='Previous';
   b.entry=o;b.append(n,tag);b.classList.toggle('known',o.i!=null);b.onclick=()=>describeArea(o);panel.append(b);visible.push(o)
  }
 }
 const demos=[];
 for(let i=0;i<16+spellTakes.length;i++)if(![4,5,7,8].includes(i))demos.push({i,demo:true,name:setupName(i)});
 for(let kind of ['all','game','excel','test']){
  $(kind+'Maps').setAttribute('aria-pressed',String(kind===mapFilter));
  if(kind==='all'||mapFilter!=='all'&&kind!==mapFilter)continue;
  const entries=areaCopies.filter(e=>kindOf(e.data)===kind);
  if(previousMap&&kindOf(previousMap.data)===kind)entries.push(previousMap);
  if(kind==='game'){
   entries.push(...atlasEntries.filter(o=>o.i===8));
   entries.sort((a,b)=>a.name.localeCompare(b.name,'en'))
  }
  if(kind==='excel')entries.push(...atlasEntries.filter(o=>o.i===4));
  if(kind==='test')entries.push(blankEntry,...demos);
  group(mapKinds[kind],entries)
 }
 if(!visible.length){let b=document.createElement('button');b.textContent='Create “'+$('findArea').value.slice(0,45)+'”';b.onclick=()=>$('zoneName').focus?.();panel.append(b);describeArea(blankEntry);$('zoneName').value=$('findArea').value.trim().slice(0,60)}
 else describeArea(visible.includes(want)?want:visible.find(o=>o.i!=null&&o.i===want?.i)||visible[0])
}
function readCopies(){
 try{
  let db=window.localStorage;
  for(let i=0;i<db.length;i++){
   let key=db.key(i);if(!key?.startsWith(vaultKey))continue;
   try{let data=JSON.parse(db.getItem(key));importState(data,true);areaCopies.push({key,name:data.sceneName,data,source:'Browser',local:true})}catch{}
  }
  areaCopies.sort((a,b)=>b.key.localeCompare(a.key))
 }catch{}
}
function keepArea(){
 let name=$('saveName').value.trim().slice(0,60);if(!name){$('worldMsg').textContent='Enter a name to save a copy.';return}
 let data=structuredClone(exportState());data.sceneName=name;
 try{importState(data,true)}catch{$('worldMsg').textContent='Cannot save this layout. Check player positions and settings.';return}
 data.mapKind=$('saveKind').value;
 let entry=saveSnapshot(data);
 mapFilter=data.mapKind;$('findArea').value='';fillAreas(entry);$('areas').scrollTop=0;
 if(!entry.temp)$('worldMsg').textContent=projectMode?'This saves a new JSON file. Commit maps/ to include it in future versions.':mapFolder?'Copy added. Check folder status below.':'Copy added to this browser. Link a folder to keep maps across releases.'
}
function openRegion(entry,east=false){
 if(!entry?.data&&!entry?.demo)return;
 try{
  if(entry.i==null)importState(entry.data,true);
  let snapshot=structuredClone(exportState());
  if(entry.i!=null){$('preset').selectedIndex=east?5:entry.i;scenario()}
  else if(entry.fresh)acceptImport(entry.data);else importState(structuredClone(entry.data));
  previousMap={name:snapshot.sceneName,data:snapshot};
  $('world').close();focusArena()
 }catch{$('worldMsg').textContent='Could not load this map. Check the dimensions, tiles and players.'}
}
function startRegion(){
 let name=$('zoneName').value.trim().slice(0,60),w=+$('zoneW').value,h=+$('zoneH').value;
 if(!name||!Number.isInteger(w)||!Number.isInteger(h)||w<17||w>500||h<9||h>500){$('worldMsg').textContent='Enter a name, a width of 17–500 and a height of 9–500.';return}
 let d=structuredClone(exportState());Object.assign(d,{W:w,H:h,floors:[],stacks:[],gates:[],terrain:[],blocks:[],partial:false,groundBands:[],sceneName:name,assign:{}});
 d.players.forEach((p,i)=>{p.x=Math.floor(w/2)+(i%2?2:-2);p.y=Math.floor(h/2)+[0,-2,2][Math.floor(i/2)];p.hp=p.max;p.auto=0;p.lockOn=null});
 d.mapKind=picked?.custom?(mapFilter==='all'?'test':mapFilter):'game';openRegion({name,data:d,fresh:true});
 if(!$('world').open)editing(true)
}
function openWorld(){
 play(false);Client.blur();
 $('activeMap').textContent='Current · '+sceneName+' · '+W+' × '+H;
 $('findArea').value='';$('saveName').value=sceneName;
 $('saveKind').value=mapKind;mapFilter='all';
 $('worldMsg').textContent=projectMode?'Imports and new grids save in maps/. Save to project after editing, then commit maps/.':'Imports and new grids save automatically. Use Save copy after edits. Link a dedicated folder to keep JSON copies across versions.';
 $('world').showModal();fillAreas((activePreset===7&&areaCopies.find(o=>o.name===sceneName&&kindOf(o.data)===mapKind))||{i:activePreset===5?4:activePreset});$('areas').scrollTop=0
}
function bindWorld(){
 bindProject();
 $('chooseMap').onclick=openWorld;
 $('relinkMaps').onclick=()=>connectFolder(rememberedFolder);$('linkMaps').onclick=()=>connectFolder();$('unlinkMaps').onclick=disconnectFolder;$('copyMaps').onclick=backupCopies;
 for(let k of ['all','game','excel','test'])$(k+'Maps').onclick=()=>{mapFilter=k;fillAreas();$('areas').scrollTop=0};
 readCopies();$('areasBtn').onclick=openWorld;$('worldClose').onclick=()=>$('world').close();
 $('findArea').oninput=()=>fillAreas();
 $('storeArea').onclick=keepArea;$('openZone').onclick=()=>openRegion(picked);$('eastZone').onclick=()=>openRegion(picked,true);
 $('newRegion').onsubmit=e=>{e.preventDefault();startRegion()};
 $('backupCurrent').onclick=()=>download('Lab-map.json',exportState());
 $('backupZone').onclick=()=>{if(picked?.data&&picked.i==null)download('Lab-map.json',picked.data)};
 $('forgetZone').onclick=async()=>{
  const entry=picked;if(entry.pending||entry.source!=='Browser')return;
  let i=areaCopies.indexOf(picked);if(i<0||!window.confirm('Delete the saved copy “'+picked.name+'” from this browser?'))return;
  try{if(entry.local)window.localStorage.removeItem(entry.key);else if(!entry.temp)await vaultRequest('delete',entry.key)}catch{$('worldMsg').textContent='Failed to remove the saved copy.';return}
  if(areaCopies.includes(entry))areaCopies.splice(areaCopies.indexOf(entry),1);fillAreas();$('worldMsg').textContent='Saved copy removed. The active scene is unchanged.'
 };
 $('readArea').onclick=()=>$('loadArea').click();
 $('loadArea').onchange=async e=>{
  let f=e.target.files[0];if(!f)return;
  try{if(f.size>64000000)throw Error();const data=unpackMap(JSON.parse(await f.text()));importState(data,true);openRegion({data,fresh:true})}
  catch{$('worldMsg').textContent='Choose a valid lab map JSON file under 64 MB.'}
  finally{e.target.value=''}
 }
}
let tabFull=false,backdropURL='';
function mountVideo(){
 let panel=$('reviewVideo'),v=$('lastTake');
 $('reviewClip').onclick=()=>{
  if(!lastVideo)return;
  play(false);Client.blur();
  $('clipBackup').href=lastVideo;$('clipBackup').download=$('clip').download;
  v.src=lastVideo;panel.showModal();v.play().catch(()=>{})
 };
 $('clipClose').onclick=()=>panel.close();
 panel.onclose=()=>{v.pause();v.removeAttribute('src');v.load();focusArena()};
 $('slowReview').onchange=()=>{v.playbackRate=+$('slowReview').value};
 v.onloadedmetadata=()=>{v.playbackRate=+$('slowReview').value};
 $('capture').title=$('capture').disabled?$('capture').title:'Record the selected area without audio (K)'
}
function setBackdrop(src){
 if(backdropURL)URL.revokeObjectURL(backdropURL);
 backdropURL=src;
 let art=$('recordBackdrop');if(!art.dataset.original)art.dataset.original=art.src;art.src=src||art.dataset.original;
 $('shell').classList.toggle('hasBackdrop',!!src);
 $('shell').style.setProperty('--backdrop',src?'url("'+src+'")':'')
}
boot().catch(err=>{$('ready').textContent='Startup stopped · '+err.message;console.error(err)});

