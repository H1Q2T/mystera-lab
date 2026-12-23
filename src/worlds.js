const regionList=['Arcadian Sea','Arena Ruins','Battlegrounds Cemetery','Catacombs','Crossroads','Deep Cave','Felshire Castle','Galebrook','Market Square','Newbie Village','Snake Hazard','Snake Pit','Snowtop Peaks','Southern Pass','Southsands Desert','Sunken Marsh','Underground','Underworld','Wellington'];
const vaultKey='client-lab.map.v1.',areaCopies=[];
let picked=null,previousMap=null;
function setupName(i){
 let t=spellTakes[i-16];if(t)return spells[t.s][0]+' '+t.l+' · example';
 return (i===8?'Crossroads':i===4?'Galebrook · West base':i===5?'Galebrook · East base':$('preset').options?.[i]?.textContent)||'Practice'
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
 if(entry.i===8){x0=11;y0=15;x1=48;y1=42}
 if(entry.i===4){x0=43;y0=321;x1=224;y1=398}
 let cols=x1-x0+1,rows=y1-y0+1,unit=Math.min((w-10)/cols,(h-10)/rows),dw=cols*unit,dh=rows*unit;
 let left=(w-dw)/2,top=(h-dh)/2;
 rect(g,d.partial?'#10191c':'#2f533e',left,top,dw,dh);
 function paintTile(k,color){
  let x=k%d.W-x0,y=Math.floor(k/d.W)-y0;
  let u=Math.floor(left+x*unit),v=Math.floor(top+y*unit);
  rect(g,color,u,v,Math.max(1,Math.ceil(left+(x+1)*unit)-u),Math.max(1,Math.ceil(top+(y+1)*unit)-v))
 }
 for(let [k,id] of t){
  let m=models.get(id),base=m?.base;
  paintTile(k,shades[id]||(walls.has(k)?m?.parts?.length?'#274f38':'#4a6c58':base===21?'#61984f':base===10?'#aab0a6':'#9b955f'))
 }
 for(let k of walls)if(!t.has(k))paintTile(k,'#677073');
 for(let p of d.players||[]){
  let x=left+(p.x-x0+.5)*unit,y=top+(p.y-y0+.5)*unit;
  ring(g,'#0c1919',x,y,4.5,4);ring(g,'#ffdb85',x,y,4.5,2)
 }
}
function seedRegion(name){
 if(name==='Crossroads')return {name,i:8,data:{W:50,H:50,partial:true,terrain:cross,blocks:cross.filter(([,v])=>land[v-100].block).map(([k])=>k),players:[{x:24,y:29}]}};
 if(name==='Galebrook'){
  let data={W:500,H:500,terrain:[],blocks:[],players:[{x:82,y:342},{x:161,y:380}]};
  for(let j=0;j<78;j++)for(let x=0;x<182;x++){
   let t=parseInt(planRows[j][x],32);if(!t)continue;
   let k=(j+321)*500+x+43;data.terrain.push([k,t]);if(blockedCodes.has(t))data.blocks.push(k)
  }
  return {name,i:4,data}
 }
 return {name}
}
const atlasEntries=regionList.map(seedRegion),blankEntry={name:'Custom map',custom:true};
function describeArea(o){
 picked=o;let d=o.data,empty=!d,seed=o.i!=null;
 $('zoneState').textContent=seed?'Partial map':o===previousMap?'Previous scene':empty?'New workspace':o.temp?'In this tab':'Saved copy';
 $('zoneTitle').textContent=o.name;
 $('newRegion').hidden=!empty;$('openActions').hidden=empty;
 $('openZone').textContent=seed?'Open in lab':'Load copy';
 $('backupZone').hidden=seed;$('eastZone').hidden=o.i!==4;
 $('forgetZone').hidden=!areaCopies.includes(o);
 $('emptyZone').hidden=!empty;$('zoneName').value=o.custom?'':o.name;
 $('zoneCaption').textContent=d?d.W+' × '+d.H+' grid · '+d.terrain.length.toLocaleString()+' tiles placed · '+new Set(d.blocks).size.toLocaleString()+' blocked. '+(o.i===8?'Captured area from (12, 16) to (47, 41).':o.i===4?'Detail of your Gale base plan. Both stairways are marked.':'Gold rings mark player positions.'):'Choose grid dimensions in tiles. The starting size is a suggestion. Use Edit map or add a background in Art & maps.';
 previewRegion(o);
 for(let b of $('areas').children)if(b.entry){b.classList.toggle('chosen',b.entry===o);b.setAttribute('aria-pressed',String(b.entry===o))}
}
function fillAreas(want=picked){
 let panel=$('areas'),query=$('findArea').value.trim().toLowerCase(),visible=[];
 panel.replaceChildren();
 function group(label,arr){
  let entries=arr.filter(o=>o.name.toLowerCase().includes(query));if(!entries.length)return;
  let h=document.createElement('h3');h.textContent=label;panel.append(h);
  for(let o of entries){
   let b=document.createElement('button'),n=document.createElement('span'),tag=document.createElement('small');
   n.textContent=o.name;tag.textContent=o.i!=null?'Partial':o.custom?'+':o.data?o.data.W+' × '+o.data.H:'Unmapped';
   b.entry=o;b.append(n,tag);b.classList.toggle('known',o.i!=null);b.onclick=()=>describeArea(o);panel.append(b);visible.push(o)
  }
 }
 group('Your maps',areaCopies);if(previousMap)group('Last scene',[previousMap]);
 group('Included layouts',atlasEntries.filter(o=>o.data));group('Start a grid',[blankEntry,...atlasEntries.filter(o=>!o.data)]);
 if(!visible.length){let b=document.createElement('button');b.textContent='Create “'+$('findArea').value.slice(0,45)+'”';b.onclick=()=>$('zoneName').focus?.();panel.append(b);describeArea(blankEntry);$('zoneName').value=$('findArea').value.trim().slice(0,60)}
 else describeArea(visible.includes(want)?want:visible[0])
}
function readCopies(){
 try{
  let db=window.localStorage;
  for(let i=0;i<db.length;i++){
   let key=db.key(i);if(!key?.startsWith(vaultKey))continue;
   try{let data=JSON.parse(db.getItem(key));importState(data,true);areaCopies.push({key,name:data.sceneName,data})}catch{}
  }
  areaCopies.sort((a,b)=>b.key.localeCompare(a.key))
 }catch{}
}
function keepArea(){
 let name=$('saveName').value.trim().slice(0,60);if(!name){$('worldMsg').textContent='Enter a name to save a copy.';return}
 let data=structuredClone(exportState());data.sceneName=name;
 try{importState(data,true)}catch{$('worldMsg').textContent='Cannot save this layout. Check player positions and settings.';return}
 let entry={data,name,key:vaultKey+Date.now()+'-'+areaCopies.length};
 try{window.localStorage.setItem(entry.key,JSON.stringify(data))}catch{entry.temp=true}
 areaCopies.unshift(entry);$('findArea').value='';fillAreas(entry);$('areas').scrollTop=0;
 $('worldMsg').textContent=entry.temp?'Storage unavailable or full. This copy lasts until the tab closes. Export JSON to keep it.':'Saved in this browser. Export JSON to move between browsers or file locations.'
}
function openRegion(entry,east=false){
 if(!entry?.data)return;
 try{
  if(entry.i==null)importState(entry.data,true);
  let snapshot=structuredClone(exportState());
  if(entry.i!=null){$('preset').selectedIndex=east?5:entry.i;scenario()}
  else importState(structuredClone(entry.data));
  previousMap={name:snapshot.sceneName,data:snapshot};
  $('world').close();focusArena()
 }catch{$('worldMsg').textContent='Could not load this map. Check the dimensions, tiles and players.'}
}
function startRegion(){
 let name=$('zoneName').value.trim().slice(0,60),w=+$('zoneW').value,h=+$('zoneH').value;
 if(!name||!Number.isInteger(w)||!Number.isInteger(h)||w<17||w>500||h<9||h>500){$('worldMsg').textContent='Enter a name, a width of 17–500 and a height of 9–500.';return}
 let d=structuredClone(exportState());Object.assign(d,{W:w,H:h,floors:[],stacks:[],gates:[],terrain:[],blocks:[],partial:false,sceneName:name,assign:{}});
 d.players.forEach((p,i)=>{p.x=Math.floor(w/2)+(i%2?2:-2);p.y=Math.floor(h/2)+[0,-2,2][Math.floor(i/2)];p.hp=p.max;p.auto=0;p.lockOn=null});
 openRegion({name,data:d});
 if(!$('world').open)editing(true)
}
function openWorld(){
 play(false);Client.blur();
 $('activeMap').textContent='Current · '+sceneName+' · '+W+' × '+H;
 $('findArea').value='';$('saveName').value=sceneName;
 $('worldMsg').textContent='Save a copy before switching. JSON keeps terrain, collision and players. Reapply custom PNGs separately.';
 $('world').showModal();fillAreas(areaCopies.find(o=>o.name===sceneName)||atlasEntries.find(o=>sceneName.startsWith(o.name))||blankEntry);
 $('areas').scrollTop=0
}
function bindWorld(){
 readCopies();$('areasBtn').onclick=openWorld;$('worldClose').onclick=()=>$('world').close();
 $('findArea').oninput=()=>fillAreas();
 $('storeArea').onclick=keepArea;$('openZone').onclick=()=>openRegion(picked);$('eastZone').onclick=()=>openRegion(picked,true);
 $('newRegion').onsubmit=e=>{e.preventDefault();startRegion()};
 $('backupCurrent').onclick=()=>download('Lab-map.json',exportState());
 $('backupZone').onclick=()=>{if(picked?.data&&picked.i==null)download('Lab-map.json',picked.data)};
 $('forgetZone').onclick=()=>{
  let i=areaCopies.indexOf(picked);if(i<0||!window.confirm('Delete the saved copy “'+picked.name+'” from this browser?'))return;
  try{if(!picked.temp)window.localStorage.removeItem(picked.key)}catch{$('worldMsg').textContent='Failed to remove the saved copy.';return}
  areaCopies.splice(i,1);fillAreas();$('worldMsg').textContent='Saved copy removed. The active scene is unchanged.'
 };
 $('readArea').onclick=()=>$('loadArea').click();
 $('loadArea').onchange=async e=>{
  let f=e.target.files[0];if(!f)return;
  try{if(f.size>12000000)throw Error();let data=JSON.parse(await f.text());importState(data,true);openRegion({data})}
  catch{$('worldMsg').textContent='Choose a valid lab map JSON file under 12 MB.'}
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

