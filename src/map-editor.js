const mapCodes=['Erase structure / clear ground','Stone wall','Wood wall','Personal door','Tribe door','Elder door','Tower','Empty tower','Anvil','Bloomery','Bellows','Dummy','Animal gate','Bed','Statue','Wood floor','Stone floor','Clay floor','Sign','Deep water','Shallow water','Dirt','Stairway','Cooking pit','Recall tile','Flowers','Bookcase','Counter','Chandelier','Walled tree'];
const planRows=@@gale@@,blockedCodes=new Set([1,2,6,7,8,9,10,11,13,14,19,23,26,27,29]),shades=['#364e39','#798182','#956e46','#9d693f','#d3a263','#c9915e','#6b7b88','#707680','#606974','#a3583a','#885a36','#a47a54','#ac905b','#994f42','#abb5af','#785841','#525a5c','#b77a57','#ba9461','#244354','#49859e','#7c6342','#ddc480','#9e5533','#77cdb9','#537542','#75513c','#835738','#cfab6d','#455c41'];
let terrain=new Map(),assign={},skins={},camX=0,camY=0,follow=true,pan=false,showBlocks=false,historyMap=[],gesture=null,photo=null,art={},mapBox,viewMoved=false,paintID=1;
function option(id,v,t){let opt=document.createElement('option');opt.value=String(v);opt.textContent=t;$(id).append(opt)}
for(let i=0;i<mapCodes.length;i++){option('kind',i,mapCodes[i]);option('brush',i,mapCodes[i])}
option('brush',33,'Stone road');option('brush',34,'Gravel road');
option('brush',32,'Erase floor only');option('brush',30,'Block only');option('brush',31,'Unblock only');$('brush').value=1;$('kind').value=1;$('brush').onchange=()=>paintID=Number($('brush').value);
function newWorld(i){
groundBands=[];partial=i===8&&crossLayout.partial;sceneName=setupName(i);
W=i===8?50:i>=9?17:i>=4?500:17;H=i===8?50:i>=9?9:i>=4?500:9;terrain.clear();floors.clear();stacks.clear();historyMap=[];skins={};photo=null;pendingPhoto=null;$('align').hidden=true;$('applyPic').disabled=true;$('picstatus').textContent='';showBlocks=false;$('showBlocks').classList.remove('lit');
if(i===4||i===5){for(let j=0;j<78;j++)for(let x=0;x<182;x++){
let t=parseInt(planRows[j][x],32);if(!t)continue;let k=idOf(x+43,j+321);terrain.set(k,t);if(underGroup(t)>=0)floors.set(k,526);if(blockedCodes.has(t))wall.add(k)}
let x=i===4?82:161,y=i===4?342:380;ps[0].x=x-2;ps[1].x=x+2;ps[0].y=ps[1].y=y}
makeScene(i);if(i===6){ps[0].x=6;ps[1].x=10;ps[1].auto=0}
for(let p of ps)skins[p.id]={...autoLook(),body:'b'+((p.id-1)%9+1),coat:'c'+([4,8,7,9,13,16][(p.id-1)%6])+'_a',hair:'h'+([1,4,10,3,7,17][(p.id-1)%6])+'_a',hairColor:p.team===0?'#ab7647':'#4a2d22',eyeColor:'#639c92'};syncMap()}
function hasStairs(){return W===500&&H===500&&terrain.get(idOf(82,342))===22&&terrain.get(idOf(161,380))===22}
function syncMap(){
 $('chooseMap').textContent=sceneName+' ▾';
 if($('preset').options)$('preset').options[7].textContent=$('preset').selectedIndex===7?sceneName:'Imported map';
 $('areasBtn').title='World maps · '+sceneName;camX=camY=0;follow=true;pan=false;historyMap=[];$('nav').hidden=W===17&&H===9;$('siteA').hidden=$('siteB').hidden=$('focusMap').hidden=!hasStairs();$('pan').classList.remove('lit');$('center').classList.add('lit');focusPlayer()}
function locate(x,y){camX=Math.max(0,Math.min(W-17,Math.round(x)-8));camY=Math.max(0,Math.min(H-9,Math.round(y)-4));aim=null}
function focusPlayer(){if(player())locate(player().x,player().y)}
function lockCam(v){follow=v;$('center').classList.toggle('lit',v)}
function panMode(v){pan=v;$('pan').classList.toggle('lit',v);if(v){lockCam(false);editing(false);$('help').textContent='Drag the map to pan. Tap Pan again to play.'}}
function visit(x,y){play(false);lockCam(false);locate(x,y);panMode(false);editing(false)}
$('siteA').onclick=()=>visit(82,342);$('siteB').onclick=()=>visit(161,380);$('pan').onclick=()=>{play(false);panMode(!pan);if(!pan)editing(false)};$('center').onclick=()=>{panMode(false);editing(false);lockCam(true);focusPlayer()};
function camera(){
if(follow&&player()&&(Math.abs(player().x-(camX+8))>4||Math.abs(player().y-(camY+4))>2))focusPlayer();
let [x,y]=aim||[player().x,player().y],k=idOf(x,y);
let txt=x+', '+y+' · '+(inside(x,y)?cellLabel(k):"Outside map")+(wall.has(k)?' ×':'');if($('coords').textContent!==txt)$('coords').textContent=txt;
}
function plot(e){let [x,y]=tile(e);if(!inside(x,y))return;let [a,b]=gesture.last||[x,y],n=Math.max(1,Math.abs(a-x),Math.abs(b-y));for(let i=1;i<=n;i++)paint(Math.round(a+(x-a)*i/n),Math.round(b+(y-b)*i/n));gesture.last=[x,y]}
canvas.onpointerdown=e=>{if(e.button!==0||(!pan&&!editWalls))return;canvas.setPointerCapture(e.pointerId);gesture={x:e.clientX,y:e.clientY,cx:camX,cy:camY,changes:new Map()};if(editWalls)plot(e)};
canvas.onpointermove=e=>{if(!gesture)return;if(pan){let r=canvas.getBoundingClientRect();locate(gesture.cx+8-(e.clientX-gesture.x)*740/32/r.width,gesture.cy+4-(e.clientY-gesture.y)*13/r.height)}else if(editWalls)plot(e)};
canvas.onpointerup=canvas.onpointercancel=()=>{if(gesture?.changes.size){historyMap.push(gesture.changes);if(historyMap.length>60)historyMap.shift()}gesture=null};
canvas.oncontextmenu=e=>{if(!editWalls)return;e.preventDefault();let [x,y]=tile(e);paintID=terrain.get(idOf(x,y))||0;$('brush').value=paintID};
$('undo').onclick=()=>{let h=historyMap.pop();if(!h)return;for(let [k,[v,b,gate,f,z]] of h){if((b||partial&&!v)&&on(k%W,Math.floor(k/W)))continue;if(f==null)floors.delete(k);else floors.set(k,f);if(z)stacks.set(k,z);else stacks.delete(k);if(gate)gates.set(k,gate);else gates.delete(k);if(v)terrain.set(k,v);else terrain.delete(k);if(b)wall.add(k);else wall.delete(k)}groundCache={}};
$('showBlocks').onclick=()=>{showBlocks=!showBlocks;$('showBlocks').classList.toggle('lit',showBlocks)};
function drawAtlas(all){
let o=$('overview'),g=o.getContext('2d');mapBox=all?[0,0,W,H]:[38,316,192,88];let [x,y,w,h]=mapBox;let zoom=Math.max(1,Math.floor(560/Math.max(W,H)));o.width=all?W*zoom:768;o.height=all?H*zoom:352;
let sx=o.width/w,sy=o.height/h;rect(g,partial?'#101b25':'#1f332d',0,0,o.width,o.height);
drawBands(g,groundBands,-x*sx,-y*sy,W*sx,sy);
for(let [k,v] of terrain)rect(g,v===99?mapColor(floors.get(k),wall.has(k)):shades[v]||(modelFor(v)?.label&&v<1000?"#dfa663":wall.has(k)?"#59635c":"#4d9763"),(k%W-x)*sx,(Math.floor(k/W)-y)*sy,sx,sy);
for(let k of wall)if(!terrain.has(k))rect(g,'#9b9d92',(k%W-x)*sx,(Math.floor(k/W)-y)*sy,sx,sy);
for(let p of ps)ring(g,col(p),(p.x-x+.5)*sx,(p.y-y+.5)*sy,all?3:6,2);
g.lineWidth=2;g.strokeStyle='#ffeca7';g.strokeRect((camX-x-3)*sx,(camY-y-2)*sy,23*sx,13*sy);
$('mapInfo').textContent=W+' × '+H+' tiles  ·  '+terrain.size.toLocaleString()+' painted  ·  '+wall.size.toLocaleString()+' blocked. The gold box marks your view.';
}
$('atlasBtn').onclick=()=>{play(false);$('atlas').showModal();drawAtlas(!hasStairs())};
$('atlasClose').onclick=()=>$('atlas').close();$('focusMap').onclick=()=>drawAtlas(false);$('whole').onclick=()=>drawAtlas(true);
$('overview').onclick=e=>{let [x,y,w,h]=mapBox,r=$('overview').getBoundingClientRect();visit(x+Math.floor(w*(e.clientX-r.left)/r.width),y+Math.floor(h*(e.clientY-r.top)/r.height));$('atlas').close()};
function firstKey(re){return Object.keys(art).filter(k=>re.test(k)).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}))[0]||''}
function autoLook(){return {body:firstKey(/^b\d+$/),coat:firstKey(/^c\d+_a$/),hair:firstKey(/^h\d+_a$/),suit:'',tint:true}}
function avatar(...args){return Client.icon(...args)}
let tints=new Map();
function outfitControls(){
let p=player(),s=skins[p.id]||autoLook();$('dressName').textContent=p.name+' · appearance';
for(let [id,re,label] of [['body',/^b\d+$/,'Default body'],['coat',/^c\d+_a$/,'None'],['hair',/^h\d+_a$/,'None'],['suit',/^\d+$/,'None']]){
$(id).replaceChildren();option(id,'',label);for(let k of Object.keys(art).filter(n=>re.test(n)).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true})))option(id,k,k+'.png');
$(id).value=art[s[id]]?s[id]:''}
$('tint').checked=s.tint!==false;$('clothColor').value=s.clothColor||col(p);$('hairColor').value=s.hairColor||'#a9774f';$('eyeColor').value=s.eyeColor||'#638ca0';palette()}
for(let id of ['body','coat','hair','suit','tint','clothColor','hairColor','eyeColor'])$(id).onchange=()=>{
let s={};for(let k of ['body','coat','hair','suit'])s[k]=$(k).value;
if(id==='clothColor')$('tint').checked=false;s.tint=$('tint').checked;s.hairColor=$('hairColor').value;s.eyeColor=$('eyeColor').value;if(!s.tint)s.clothColor=$('clothColor').value;skins[chosen]=s;Client.reset();roster();refresh();saveRoster('skin',player())};
function palette(){
let c=$('palette'),k=$('sheet').value,s=art[k],i=+$('kind').value,spr=placed[i],v=assign[i]||(spr?[spr<0?'tile16':'item16',Math.abs(spr)]:['tile16',layoutSheet[i]]);
$('mapmsg').textContent=(v?v[0]+' #'+v[1]:'Default')+(s?' · select a tile below':' · load '+k+'.png to assign tiles');$('paletteBox').hidden=!s;if(!s)return;
c.width=s.width;c.height=s.height;let g=c.getContext('2d');g.drawImage(s,0,0);if(v&&v[0]===k){let n=v[1],cols=c.width/16;g.strokeStyle='#ffcf80';g.lineWidth=1;g.strokeRect(n%cols*16+.5,Math.floor(n/cols)*16+.5,15,15)}}
$('palette').onclick=e=>{let c=$('palette'),r=c.getBoundingClientRect();let n=Math.floor((e.clientX-r.left)*c.width/r.width/16)+c.width/16*Math.floor((e.clientY-r.top)*c.height/r.height/16);assign[+$('kind').value]=[$('sheet').value,n];palette()};
$('sheet').onchange=$('kind').onchange=palette;$('unmap').onclick=()=>{delete assign[+$('kind').value];palette()};
$('artBtn').onclick=()=>{play(false);outfitControls();$('art').showModal()};
$('artClose').onclick=()=>$('art').close();
$('clearArt').onclick=()=>{uploadedBanner=null;setBackdrop('');paintBanner();art={...embedded};Client.assets();Client.reset();outfitControls();roster();refresh();$('report').textContent='Original PNGs restored.'};
async function loadArt(files){
let n=0,skip=0;for(let f of Array.from(files)){let k=f.name.toLowerCase().replace(/\.png$/,'');if(/^backdrop\.(png|webp)$/i.test(f.name)){
 try{if(f.size>15000000)throw Error();let img=await createImageBitmap(f);img.close?.();setBackdrop(URL.createObjectURL(f));n++}catch{skip++}continue}
if(/^header_pixel\.(png|webp)$/i.test(f.name)){
 try{if(f.size>8000000)throw Error();let img=await createImageBitmap(f);if(img.width>4096||img.height>1024)throw Error();uploadedBanner=img;paintBanner();n++}catch{skip++}continue}
if(!/\.png$/i.test(f.name)||!/^(b\d+|e1|[ch]\d+_[abc]|tile16|item16|\d+)$/.test(k))continue;
try{if(f.size>8000000)throw Error();let img=await createImageBitmap(f);
let ok= /^(tile16|item16)$/.test(k)?img.width===256&&img.height===1024:/^\d+$/.test(k)?img.width<=384&&img.height<=512&&(img.width===128&&img.height>=128||img.width%3===0&&img.height%4===0):img.width>=50&&img.height>=96&&img.width<=256&&img.height<=256;
if(!ok||!embedded[k])throw Error();art[k]=img;n++}catch{skip++}}
if(art.item16&&!art.tile16)$('sheet').value='item16';tints.clear();$('report').textContent=n+' images loaded · '+skip+' skipped · '+Object.keys(art).length+' images available.'+(firstKey(/^b\d+$/)?'':' No body sheet loaded.');
for(let p of ps){let s=skins[p.id]||{},a=autoLook();for(let key of ['body','coat','hair'])if(!s[key])s[key]=a[key];if(s.tint==null)s.tint=true;skins[p.id]=s}
Client.assets();Client.reset();outfitControls();roster();refresh();spellCards()}
for(let [btn,input] of [['folderBtn','folder'],['filesBtn','files'],['pictureBtn','picture'],['inMap','mapFile']])$(btn).onclick=()=>$(input).click();
for(let id of ['files','folder'])$(id).onchange=async e=>{$('report').textContent='Reading artwork…';await loadArt(e.target.files);e.target.value=''};
let pendingPhoto=null;
function calibrate(){
if(!pendingPhoto)return;
let img=pendingPhoto, ints=['ox','oy','pixels','cropX','cropY'].map(k=>Math.floor(+$(k).value));let [x,y,s,left,top]=ints;
let c=$('align'),g=c.getContext('2d');c.hidden=false;c.width=Math.min(img.width,900);c.height=Math.max(1,Math.round(c.width*img.height/img.width));g.drawImage(img,0,0,c.width,c.height);$('applyPic').disabled=true;
if(!inside(x,y)||s<1||s>256||left<0||top<0||left+s>img.width||top+s>img.height){$('picstatus').textContent='Check your map origin, crop offsets and tile size.';return}
let w=Math.min(W-x,Math.floor((img.width-left)/s)),h=Math.min(H-y,Math.floor((img.height-top)/s));if(!w||!h)return;
g.save();let ratio=c.width/img.width;g.scale(ratio,ratio);g.strokeStyle='#f7d382bd';g.lineWidth=1/ratio;g.beginPath();for(let i=0;i<=w;i++){g.moveTo(left+i*s,top);g.lineTo(left+i*s,top+h*s)}for(let i=0;i<=h;i++){g.moveTo(left,top+i*s);g.lineTo(left+w*s,top+i*s)}g.stroke();g.restore();
$('picstatus').textContent=w+' × '+h+' whole tiles at ('+x+', '+y+'). Gold lines should match the tile edges.';$('applyPic').disabled=false;
return {img,x,y,s,left,top,w,h}}
for(let id of ['ox','oy','pixels','cropX','cropY'])$(id).oninput=calibrate;
$('picture').onchange=async e=>{try{let f=e.target.files[0];if(!f||f.size>64000000)throw Error();pendingPhoto=await createImageBitmap(f);calibrate()}catch{$('picstatus').textContent='Could not read the PNG. Select a smaller image.'}e.target.value=''};
$('applyPic').onclick=()=>{let m=calibrate();if(!m)return;photo=m;visit(m.x+Math.min(8,m.w/2),m.y+Math.min(4,m.h/2));$('art').close();log(null,'Map image placed. Use Block only in Edit map to trace collision.')};
$('removePic').onclick=()=>{photo=null;pendingPhoto=null;$('align').hidden=true;$('applyPic').disabled=true;$('picstatus').textContent='Image cleared.'};
function exportState(){return {v:2,simulation:true,mapKind,W,H,sceneName,partial,groundBands,floors:[...floors],stacks:[...stacks],gates:[...gates],terrain:[...terrain],blocks:[...wall],skins,assign,players:ps.map(p=>{let {name,team,x,y,auto,face,pace,max,hp,myst,atk,def,lv,id}=p;return {name,team,x,y,auto,face,pace,max,hp,myst,atk,def,lv,id,food:p.food,exp:p.exp,build:p.build,creature:p.creature,tribe:p.tribe,party:p.party,order:p.order,bowRange:p.bowRange,shortRange:p.shortRange,bowVertical:p.bowVertical,shortVertical:p.shortVertical,whipRange:p.whipRange,chainRange:p.chainRange,lockOn:p.lockOn??null,trail:p.trail,bag:bagFor(p)}})}}
$('outMap').onclick=()=>{let u=URL.createObjectURL(new Blob([JSON.stringify(exportState())],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='Spell-Lab-Map.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),4000)};
function importState(d,validateOnly=false,storedIndex=null,selected=null){
function ok(t){if(!t)throw Error('Invalid map data')}
const num=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
ok(d.sceneName==null||(typeof d.sceneName==='string'&&d.sceneName.trim().length>0&&d.sceneName.length<=60));
ok(d.partial==null||typeof d.partial==='boolean');
const clipped=d.partial??(d.W===50&&d.H===50);
ok(d.v===2&&num(d.W,17,500)&&num(d.H,9,500)&&Array.isArray(d.players)&&num(d.players.length,1,6));let size=d.W*d.H;validateLayers(d,ok,num,size);
ok(Array.isArray(d.terrain)&&Array.isArray(d.blocks)&&d.terrain.length<=size&&d.blocks.length<=size&&d.terrain.every(a=>Array.isArray(a)&&num(a[0],0,size-1)&&(num(a[1],1,29)||num(a[1],33,34)||num(a[1],99,99+land.length)||num(a[1],1000,999+recipes.length)))&&d.blocks.every(k=>num(k,0,size-1)));
let clean={},looks={},busy=new Set(),ids=new Set(),walls=new Set(d.blocks);
for(let [k,v] of Object.entries(d.assign||{})){ok(num(+k,0,29)&&Array.isArray(v)&&['tile16','item16'].includes(v[0])&&num(v[1],0,32767));clean[+k]=v}
let observed=new Map(d.terrain);ok(observed.size===d.terrain.length);let profileBags={};let fresh=d.players.map((p,i)=>{
ok(num(p.id,1,999999)&&!ids.has(p.id)&&num(p.x,0,d.W-1)&&num(p.y,0,d.H-1)&&num(p.team,0,5)&&num(p.face,0,3)&&num(p.auto,0,1)&&typeof p.name==='string'&&p.name.length<=12&&num(p.max,1,9999)&&num(p.hp,0,p.max)&&num(p.pace,100,2000)&&num(p.atk,1,999)&&num(p.def,0,999)&&num(p.myst,0,99999999)&&Array.isArray(p.lv)&&p.lv.length===9&&p.lv.every((v,j)=>num(v,0,spells[j][1])));ids.add(p.id);
let k=p.y*d.W+p.x;if(p.hp){ok(!busy.has(k)&&!walls.has(k)&&(!clipped||observed.has(k)));busy.add(k)}
let look=d.skins?.[p.id]||{};looks[p.id]={tint:look.tint!==false};for(let k of ['body','suit','hair','coat']){let val=look[k]||'';ok(typeof val==='string'&&/^(b\d+|\d+|[hc]\d+_a|)$/.test(val));looks[p.id][k]=val}
for(let z of ['clothColor','hairColor','eyeColor','nameColor'])if(/^#[a-fA-F0-9]{6}$/.test(look[z]))looks[p.id][z]=look[z];
if(p.bag){ok(Array.isArray(p.bag)&&(p.bag.length===15||p.bag.length===45||p.bag.length===75));profileBags[p.id]=p.bag.map(o=>{if(!o)return null;ok(typeof o.name==='string'&&o.name.length<80&&num(o.spr,-1023,1023)&&num(o.qty,1,9999)&&num(o.heal,0,9999));return o})}
let q=validateOnly?{}:character(i,p.x,p.y,p.team,p.auto,false);
 if(p.build!=null){validateBuild(p.build,ok,num);q.build=structuredClone(p.build);q.level=q.build.level}
 if(p.creature==='Creeper')q.creature=p.creature;
 if(p.party!=null){ok(num(p.party,0,6));q.party=p.party}
 if(typeof p.tribe==='string')q.tribe=p.tribe.slice(0,40);
 for(let a of [...Object.keys(testRadii),'trail'])if(p[a]!=null){ok(a==='trail'?num(p[a],0,16777215):Number.isFinite(p[a])&&p[a]>=1&&p[a]<=16);q[a]=p[a]}
if(p.shortVertical==null&&p.bowVertical!=null)q.shortVertical=p.bowVertical;
if(p.shortRange==null&&p.bowRange!=null)q.shortRange=p.bowRange;
if(p.chainRange==null&&p.whipRange!=null)q.chainRange=p.whipRange;
if(p.lockOn!=null){ok(num(p.lockOn,1,999999));q.lockOn=p.lockOn}
if(p.order){ok(Array.isArray(p.order)&&p.order.length===8&&new Set(p.order).size===8&&p.order.every(n=>num(n,0,7)));q.order=p.order}for(let k of ['name','face','id','max','hp','pace','atk','def','myst','lv'])q[k]=structuredClone(p[k]);
for(let k of ['food','exp'])if(Number.isFinite(p[k]))q[k]=Math.max(0,Math.min(p[k],100));
if(p.burden===true)q.burden=true;
return q});
for(let p of fresh)if(!fresh.some(q=>q.id===p.lockOn&&q!==p&&q.hp))p.lockOn=null;if(d.gates!=null){
 ok(Array.isArray(d.gates)&&d.gates.length<=observed.size);
 let seen=new Set();
 for(let pair of d.gates){
  ok(Array.isArray(pair)&&pair.length===2);
  let [k,g]=pair;
  ok(!seen.has(k)&&gateSprites.has(spriteFor(observed.get(k)))&&g&&num(g.owner,1,999999)&&num(g.tribe,0,5)&&typeof g.open==='boolean'&&typeof g.side==='boolean'&&g.open!==walls.has(k));seen.add(k)
 }
}
if(validateOnly)return true;travelStart();mapKind=kindOf(d,storedIndex);partial=clipped;groundBands=d.groundBands??[];sceneName=d.sceneName?.trim()||(clipped?'Crossroads':'Imported map');bagState=profileBags;W=d.W;H=d.H;ps=fresh;uid=Math.max(...ids);chosen=ps.some(p=>p.id===selected)?selected:ps[0].id;terrain=new Map(d.terrain);wall=walls;floors=new Map(d.floors);stacks=new Map(d.stacks);loadGates(d.gates??[]);for(let g of gates.values())uid=Math.max(uid,g.owner);skins=looks;assign=clean;photo=null;pendingPhoto=null;$('align').hidden=true;$('applyPic').disabled=true;$('picstatus').textContent='';activePreset=storedIndex??7;$('preset').selectedIndex=activePreset;customSetup=storedIndex!==null;replayingOriginal=false;noteSave('');snapshot();restore();if(storedIndex===null)log(null,'Map loaded. Reapply image files separately.')}
$('mapFile').onchange=async e=>{try{let f=e.target.files[0];if(f.size>64000000)throw Error();acceptImport(JSON.parse(await f.text()));$('mapStatus').textContent='Imported.';$('art').close()}catch{$('mapStatus').textContent='Choose a map JSON exported from this lab.'}e.target.value=''};
function preview(time){if(!$('art').open)return;let g=$('preview').getContext('2d');g.clearRect(0,0,96,68);avatar(g,player(),48,42,Math.floor(time/1250)%4,[1,0,1,2][Math.floor(time/220)%4])}


// Offline Canvas adapter. The game client code embedded below has no live transport.
