// Map captures contain no transitions. Pair openings by map name and axis.
// Each side holds [map, outward direction, first, last, optional landing].
// A fixed landing overrides proportional placement on that side.
const borders=[
 [['Crossroads',3,7,7],['Battlegrounds Cemetery',1,7,7]],
 [['Crossroads',3,26,32],['Battlegrounds Cemetery',1,27,31]],
 [['Crossroads',1,22,28],['Market Square',3,44,56]],
 [['Crossroads',2,24,26],['Newbie Village',0,48,52]],
 [['Crossroads',0,16,34],['Wellington',2,0,499,250]],
 [['Market Square',1,2,97,50],['Galebrook',3,0,499,250]],
 [['Market Square',0,23,27],['Arena',2,48,51]],
 // Provisional connections based on the captured edge openings.
 [['Market Square',2,24,26],['Southern Pass',0,24,26]],
 [['Southern Pass',1,2,19],['South Sands Desert',3,2,19]],
 [['Galebrook',0,0,499],['Snowtop Peaks',2,6,93]],
 [['Galebrook',2,0,499],['South Sands Desert',0,2,97]],
 [['Galebrook',1,0,499],['Sunken Marsh',3,1,98]],
 [['Wellington',3,0,499],['Arcadian Sea',1,1,98]]
];
// The well is one-way. Return stairs are the captured tiles (SW at 6,43).
const passages=[
 [['Crossroads',32,18],['Snake Pit',41,8]],
 [['Crossroads',15,42],['Snake Pit',41,8],true],
 [['Snake Pit',6,43],['Newbie Village',2,8]],
 [['Newbie Village',71,63],['Newbie Cave',41,41]],
 [['Snake Pit',8,23],['Snake Hazard',8,23]],
 [['South Sands Desert',51,50],['Buried Pyramid',50,89]]
];
const journey=new Map(),routeKey='client-lab.routes.v1';
let customLinks=[];
function routeMaps(){
 const maps=new Map([['Crossroads',crossLayout]]);
 for(let e of areaCopies)if(kindOf(e.data)==='game'&&(!maps.has(e.name)||maps.get(e.name)===crossLayout))maps.set(e.name,e.data);
 for(let [name,s] of journey)maps.set(name,s.data);
 return maps
}
function travelStart(){journey.clear()}
function routePairs(links){
 return links.flatMap(([a,b,oneWay])=>oneWay?[[a,b]]:[[a,b],[b,a]])
}
function portalAt(name,x,y){
 const match=([[n,u,v]])=>n===name&&u===x&&v===y;
 return (routePairs(customLinks).find(match)||routePairs(passages).find(match))?.[1]
}
function landingGrid(d){
 const walls=new Set(d.blocks),known=new Map(d.terrain),tiles=new Map(d.floors);
 const open=(x,y)=>{
  if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x>=d.W||y>=d.H)return false;
  const k=y*d.W+x;
  return !walls.has(k)&&(!d.partial||known.has(k))&&![16,325].includes(tiles.get(k))&&known.get(k)!==19
 };
 return {open,walls,known,tiles}
}
function edgeArrival(d,to,value,open){
 const [,side,lo,hi]=to;
 // Stay on the matching edge. Never search through walls into another room.
 for(let r=0;r<=hi-lo;r++)for(let v of r?[value-r,value+r]:[value]){
  if(v<lo||v>hi)continue;
  const x=side%2?(side===1?d.W-1:0):v,y=side%2?v:(side===2?d.H-1:0);
  if(open(x,y))return [x,y]
 }
}
function travelAvailable(p){
 return mapKind==='game'&&p===player()&&!!p.hp&&!editWalls&&!armed
}
function crossBorder(p,d){
 if(!travelAvailable(p)||inside(p.x+dir[d][0],p.y+dir[d][1]))return false;
 const v=d%2?p.y:p.x;
 for(let [from,to] of routePairs(borders)){
  if(sceneName!==from[0]||d!==from[1]||v<from[2]||v>from[3])continue;
  const ratio=(v-from[2])/Math.max(1,from[3]-from[2]);
  const value=to[4]??Math.round(to[2]+ratio*(to[3]-to[2]));
  return changeArea(to[0],null,{to,value,face:d})
 }
 return false
}
function enterPortal(p){
 if(!travelAvailable(p))return false;
 const to=portalAt(sceneName,p.x,p.y);
 return !!to&&changeArea(to[0],to.slice(1))
}
// Keep the roster together in the same connected region as the landing.
function arrivalSpots(name,d,origin,open){
 if(!origin||!open(...origin))return [];
 const todo=[origin],seen=new Set(),spots=[];
 for(let [x,y] of todo){
  const k=y*d.W+x;
  if(seen.has(k))continue;
  seen.add(k);
  if(!spots.length||!portalAt(name,x,y))spots.push([x,y]);
  if(spots.length===ps.length)break;
  for(let [dx,dy] of dir)if(open(x+dx,y+dy))todo.push([x+dx,y+dy])
 }
 return spots
}
function changeArea(name,point=null,edge=null){
 const p=player(),from=sceneName;
 if(!travelAvailable(p)||from===name)return false;
 const prior=journey.get(name),d=prior?.data??routeMaps().get(name);
 if(!d)return false;
 const {open,walls,known,tiles}=landingGrid(d);
 let start=point;
 if(edge)start=edgeArrival(d,edge.to,edge.value,open);
 else if(!point){
  const anchor=d.players?.find(t=>open(t.x,t.y));
  start=anchor?[anchor.x,anchor.y]:[d.W>>1,d.H>>1]
 }
 const spots=arrivalSpots(name,d,start,open);
 if(spots.length<ps.length){info('No safe landing for the roster in '+name+'.');return false}
 // Validate the entire move before replacing any live state. Layouts are
 // session-local copies. Neither project files nor player presets are saved.
 const origin=[p.x,p.y],source=structuredClone(exportState());
 journey.set(from,{data:source,drops:Client.exchangeDrops(prior?.drops??[])});
 journey.delete(name);
 sceneName=name;W=d.W;H=d.H;partial=!!d.partial;terrain=known;wall=walls;floors=tiles;
 groundBands=structuredClone(d.groundBands??[]);stacks=new Map(structuredClone(d.stacks??[]));
 assign=structuredClone(d.assign??{});fire=[];fx=[];aim=null;hover=-1;
 pending=[];queue=[];keys=[];photo=pendingPhoto=null;$('align').hidden=true;$('applyPic').disabled=true;$('picstatus').textContent='';
 const group=[p,...ps.filter(q=>q!==p)];
 group.forEach((q,i)=>{
  [q.x,q.y]=spots[i];q.lockOn=null;q.goal=null;q.walk=clock;q.wind=0;q.anim=null;
  if(q!==p)q.next=Math.max(q.next||0,clock+450)
 });
 if(edge){p.face=edge.face;if(p.build)p.build.steps++}
 loadGates(structuredClone(d.gates??[]));for(let gate of gates.values())uid=Math.max(uid,gate.owner);
 activePreset=name==='Crossroads'?8:7;$('preset').selectedIndex=activePreset;
 customSetup=false;replayingOriginal=false;noteSave('');
 Client.blur();Client.reset();
 if(gameView&&run)Client.beginTransition(name);
 syncMap();snapshot();showPending();showScene();roster();plans();spellCards();refresh();
 record('travel',p,{from,origin,to:name,arrival:spots[0],via:edge?'edge':point?'tile':'shortcut'});
 log(p,'entered '+name+' at '+p.x+', '+p.y+'.');
 return true
}
function travelCommand(query){
 if(!travelAvailable(player()))return 'Start on an in-game map to travel.';
 const maps=routeMaps(),key=query.toLowerCase().replace(/[ _-]/g,'');
 const name=[...maps.keys()].find(n=>n.toLowerCase().replace(/[ _-]/g,'')===key);
 if(!name)return 'Unknown map. Use /travel followed by the map name.';
 if(name===sceneName)return 'Already in '+name+'.';
 if(!changeArea(name))return 'No safe landing in '+name+'.'
}


function checkLinks(links){
 if(!Array.isArray(links)||links.length>500)throw Error('Choose a route file with up to 500 links.');
 const anchors=new Set();
 for(let pair of links){
  if(!Array.isArray(pair)||pair.length!==2)throw Error('Each link needs two endpoints.');
  for(let a of pair){
   if(!Array.isArray(a)||a.length!==3||typeof a[0]!=='string'||!a[0].trim()||a[0].length>60||
      !a.slice(1).every(v=>Number.isInteger(v)&&v>=0&&v<500))throw Error('Invalid map or coordinates.');
   const key=JSON.stringify(a);
   if(anchors.has(key))throw Error('This tile already has a custom link. Remove it first.');
   anchors.add(key)
  }
  if(pair[0][0]===pair[1][0])throw Error('Choose two different maps.')
 }
 return links
}
function saveLinks(links){
 checkLinks(links);
 let message='Saved on this browser. Export links for a portable backup.';
 try{window.localStorage.setItem(routeKey,JSON.stringify(links))}
 catch{message='Saved in this tab only. Export links to keep them.'}
 customLinks=links;drawExits();$('linkStatus').textContent=message
}
function drawExits(){
 const home=sceneName,p=player(),panel=$('exitList');
 panel.replaceChildren();
 const add=(text,remove)=>{
  const row=document.createElement('div'),label=document.createElement('span');label.textContent=text;row.append(label);
  if(remove){let b=document.createElement('button');b.textContent='Remove';b.onclick=remove;row.append(b)}
  panel.append(row)
 };
 for(let [a,b] of routePairs(borders))if(a[0]===home){
  add(['North','East','South','West'][a[1]]+' · '+(a[1]%2?'y':'x')+' '+a[2]+(a[3]===a[2]?'':'–'+a[3])+' → '+b[0])
 }
 for(let [a,b] of routePairs(passages))if(a[0]===home&&portalAt(...a)===b)add(a.slice(1).join(', ')+' → '+b.join(', '));
 for(let pair of customLinks){
  const a=pair.find(x=>x[0]===home);
  if(a)add(a.slice(1).join(', ')+' ↔ '+pair.find(x=>x!==a).join(', '),()=>saveLinks(customLinks.filter(v=>v!==pair)))
 }
 if(!panel.children.length)add('No known crossings here.');
 $('exitOrigin').textContent=home+' · '+p.x+', '+p.y;
 $('linkStatus').textContent=''
}
function showExits(){
 $('routes').hidden=mapKind!=='game';if(mapKind!=='game')return;
 drawExits();$('linkMap').replaceChildren();
 const names=[...routeMaps().keys()].filter(v=>v!==sceneName).sort();
 for(let n of names)option('linkMap',n,n);
 $('linkMap').value=names[0]||'';$('linkMap').onchange()
}
function bindExits(){
 try{customLinks=checkLinks(JSON.parse(window.localStorage.getItem(routeKey)||'[]'))}catch{customLinks=[]}
 $('linkMap').onchange=()=>{
  const d=routeMaps().get($('linkMap').value),start=d?.players?.[0];
  $('linkX').value=start?.x??(d?.W>>1);$('linkY').value=start?.y??(d?.H>>1)
 };
 $('makeLink').onclick=()=>{
  try{
   const p=player(),name=$('linkMap').value,d=routeMaps().get(name);
   const coords=['linkX','linkY'].map(id=>$(id).value===''?NaN:+$(id).value);
   if(!d||!landingGrid(d).open(...coords))throw Error('Choose a mapped, unblocked destination tile.');
   if(!landingGrid(exportState()).open(p.x,p.y))throw Error('Stand on a mapped, unblocked tile.');
   saveLinks([...customLinks,[[sceneName,p.x,p.y],[name,...coords]]])
  }catch(e){$('linkStatus').textContent=e.message}
 };
 $('saveLinks').onclick=()=>download('Lab-links.json',{format:'lab-links/1',links:customLinks});
 $('readLinks').onclick=()=>$('routeFile').click();
 $('routeFile').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  try{
   if(file.size>250000)throw Error('Route file too large.');
   const d=JSON.parse(await file.text());
   if(d.format!=='lab-links/1')throw Error('Choose a Lab links JSON file.');
   const combined=[...customLinks];
   for(let pair of checkLinks(d.links)){
    if(!combined.some(old=>JSON.stringify(old)===JSON.stringify(pair)))combined.push(pair)
   }
   saveLinks(combined)
  }catch(e){$('linkStatus').textContent=e.message}
 }
}
