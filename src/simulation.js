
'use strict';
const $=id=>document.getElementById(id), dir=[[0,-1],[1,0],[0,1],[-1,0]], T=32, canvas=$('arena'), ctx=canvas.getContext('2d');
const colors=['#8fe6c1','#ff9a76','#b6a2ff','#ffdb79','#f9a5cd','#85d4ff'], names=['Vale','Ember','Rook','Iris','Flint','Ash'];
const spells=[
['Dash',3,4,8,'#eec577','Rush forward and hit the first enemy.','M4 13h12M6 19h8M3 25h9M16 5l12 11-12 11 5-11Z'],
['Disorient',3,6,10,'#c9a5ff','Swap with the character ahead. Only enemies take damage.','M4 12h23l-7-7m8 15H5l7 7M7 8v1m18 15v1'],
['Whirlwind',3,5,12,'#8fd5fa','Hit enemies in sight around you.','M3 14C4 4 28 3 28 12c0 8-22 8-22 3s15-6 15-3M8 21c7 3 15 1 17-2M12 26l7 1'],
['Shell',5,9,14,'#f1ce7b','Reduce incoming damage to one.','M16 3 27 7v9q-1 7-11 13Q6 23 5 16V7Z M16 8v15M11 13l5-5 5 5'],
['Healing Rain',5,8,15,'#8ae8ba','Heal everyone in range through walls, including enemies.','M11 12h10M16 7v10M5 6l-2 6m26-6-2 6M8 20l-3 6m13-5-3 6m12-7-3 6'],
['Frostbite',5,7,10,'#95e4f6','Three tiles wide, 2–6 deep. Passes through walls. Firewall cuts off the entire width.','M16 2v28M4 9l24 14M4 23 28 9M12 5l4 4 4-4M12 27l4-4 4 4M5 14l5-2-1-5m14 18-1-5 5-2M5 18l5 2-1 5m14-18-1 5 5 2'],
['Intimidate',4,12,16,'#f7a7c3','The thrust always points up. Silences nearby enemies through walls after the windup.','M8 9l8 3 8-3-2 12-6 6-6-6Z M3 9l-1 6 2 6m25-12 1 6-2 6M13 16h1m4 0h1'],
['Firewall',3,10,14,'#ff986e','Tiers 1 and 2 form a point ahead. Tier 3 encloses you. Face your own fire and use Space to enter.','M16 29C4 29 3 19 9 11c0 4 2 5 3 5C10 10 18 7 15 2c9 4 8 11 7 14l4-4c5 12-2 17-10 17ZM13 26l3-7 3 7'],
['Strike',1,.75,0,'#e9dfbc','Use the equipped weapon on the first enemy ahead.','']];
let sceneName='Crossroads',partial=false;
let W=17,H=9;let ps,wall,fire,clock,queue,chosen,run=false,advancing=false,editWalls=false,saved,edited,fx=[],hover=-1,keys=[],uid=0,aim=null;
const player=()=>ps.find(p=>p.id===chosen),col=p=>colors[p.team],idOf=(x,y)=>y*W+x,inside=(x,y)=>x>=0&&y>=0&&x<W&&y<H,adj=(p,x,y)=>Math.abs(p.x-x)+Math.abs(p.y-y),living=()=>ps.filter(p=>p.hp>0);
const on=(x,y)=>living().find(p=>p.x===x&&p.y===y),block=(x,y,p)=>!inside(x,y)||missing(idOf(x,y))||wall.has(idOf(x,y))||fire.some(f=>f.x===x&&f.y===y&&(p?.id!==f.owner||passThrough!==f));
function line(p,x,y){const dx=x-p.x,dy=y-p.y,n=Math.max(Math.abs(dx),Math.abs(dy));for(let i=1;i<=n;i++)if(block(Math.round(p.x+i*dx/n),Math.round(p.y+i*dy/n)))return false;return true}
function character(i,x,y,team,auto,modern=true){const p={id:++uid,name:names[i],team,auto:+auto,x,y,face:x<8?1:3,pace:407,max:200,hp:200,myst:2000,atk:30,def:6,bowRange:7,shortRange:7,bowVertical:6,shortVertical:6,whipRange:3,chainRange:3,lockOn:null,trail:0,order:[0,2,1,6,3,4,5,7],lv:[3,3,3,5,5,0,4,0,1],cd:Array(9).fill(0),next:0,walk:0,slow:0,shell:0,mute:0,wind:0};return modern?maxOut(p):p}
function log(p,msg,color){let row=document.createElement('div'), t=document.createElement('span'),txt=document.createElement('span'),b=document.createElement('b');t.className='time'; t.textContent=(clock/1000).toFixed(2);if(p){b.textContent=p.name+' ';b.style.color=col(p);txt.append(b)}txt.append(document.createTextNode(msg));if(color)txt.style.color=color;row.append(t,txt);$('logs').prepend(row);while($('logs').children.length>120)$('logs').lastChild.remove();$('logs').scrollTop=0}
function play(v){run=v;if(v)panMode(false);keys=[];if(v)editing(false);$('toggle').textContent=v?'Ⅱ Pause':'▶ Run';$('help').textContent=v?'Click a tile to walk toward it':'Click a tile to position your player'}
function editing(v){editWalls=v;$('paint').hidden=!v;if(v){panMode(false);lockCam(false)}$('walls').classList.toggle('lit',v);$('walls').setAttribute('aria-pressed',v);$('help').textContent=v?'Choose a brush, then paint tiles':run?'Click a tile to walk toward it':'Click a tile to position your player'}
function snapshot(){savedBag=structuredClone(bagState);savedSkins=structuredClone(skins);saved=structuredClone({ps,wall,chosen,terrain,gates,floors,stacks,groundBands,assign})}
function restore(){play(false);$('delay').value='0';editing(false);({ps,wall,chosen,terrain,gates,floors,stacks,groundBands}=structuredClone(saved));syncMap();queue=[];fx=[];clock=0;fire=[];aim=null;hover=-1;for(let p of ps){p.armorHits=0;p.caraway=p.poisonTick=p.protectedUntil=p.poisonUntil=p.unstuckAt=p.potionUntil=p.aloeTicks=p.aloe=0;p.recent=p.walk=p.wind=p.mute=p.slow=p.shell=0;p.next=450;p.cd.fill(0);p.anim=null;p.goal=null}
$('logs').replaceChildren();log(null,'Ready. Q E R T F cast the first five slots. P runs the clock.');bootSession();showScene();roster();plans();refresh();info()}
function scenario(stock=false){
 travelStart();
 activePreset=$('preset').selectedIndex;
 mapKind=presetKind(activePreset);
 if(!stock&&loadProfile(activePreset))return;
 customSetup=false;replayingOriginal=false;storageMode='';noteSave('');
 if(armed||($('preset').selectedIndex>=16&&strict())){$('authority').value='model';$('authority').onchange()}bagState={};uid=0;W=17;H=9;const i=$('preset').selectedIndex;ps=[character(0,6,4,0,0),character(1,10,4,1,i!==3)];wall=new Set();if(i===0)for(let x of [3,13])for(let y of [2,6])wall.add(idOf(x,y));
if(i===1){ps.push(character(2,4,2,0,1),character(3,12,6,1,1));for(let y=0;y<H;y++)if(y!==4)wall.add(idOf(8,y))}
if(i===2){ps[0].y=5;ps[1].y=5;ps.push(character(2,8,2,2,1));ps[2].face=2}
chosen=ps[0].id;
 if(isSample(i)||i===15)ps=ps.map((q,n)=>{let r=character(n,q.x,q.y,q.team,q.auto,false);r.id=q.id;return r});
 for(let p of ps)bagLoadout(p);
 newWorld(i);loadGates();snapshot();restore();if(i===4||i===5)log(null,'Loaded your Gale + UG plan. The two stairs are marked on the map.')}

const targets=(cells)=>living().filter(q=>cells.some(([x,y])=>q.x===x&&q.y===y));
function effect(x,y,c,text){if(text!=null)Client.fxText(x,y,text)}
function hurt(p,q,raw,i=8){
if(q.team===p.team||!q.hp)return;
if(!p.creature&&!q.creature&&(p.build?.pvp===false||p.protectedUntil>clock||q.protectedUntil>clock))return false;
let roll=p.build&&q.build?damageRoll(p,q,raw,i):{amount:Math.max(1,Math.round(raw-q.def))};
if(roll.miss){record('miss',q,{...roll,source:p.id,i});effect(q.x,q.y,'',0);return false}
return applyHit(p,q,roll,i)
}
function applyHit(p,q,roll,i){
 const limit=!q.creature&&!p.creature?Math.max(1,Math.floor(q.max/4)):q.max;
 let n=Math.min(limit,q.hp,Math.max(1,Math.round(roll.amount*(clock<q.shell?1-rule(q,3).power:1))));
 if(i===8&&battleTuning.poisonSeconds&&p.build){
  const blade=playerData.weapon_classes[statsFor(p).weaponClass].can_poison;
  const damage=p.creature?q.max*battleTuning.poisonPct/100:blade?battleTuning.poisonDps:0;
  if(damage>0){
   if(!(q.poisonUntil>clock))q.poisonTick=clock+1000;
   q.poisonDamage=damage;q.poisonUntil=clock+battleTuning.poisonSeconds*1000;q.poisonSource=p.id
  }
 }
let before=q.hp;q.hp-=n;q.aloeTicks=0;q.recent=clock+3000;
if(!roll.poison){
 p.recent=clock+3000;p.aloeTicks=0;
 if(q.build&&!q.creature){
  if(roll.blocked)trainingCredit(q,'Shield Block',10);
  if(p.creature&&(q.armorHits||0)<30){
   q.armorHits=(q.armorHits||0)+1;
   let armor=statsFor(q).armor;
   trainingCredit(q,armor==='Unarmored'?armor:armor+' Armor',3*n)
  }
 }
}
record('damage',q,{...roll,amount:n,hp:q.hp,source:p.id,i});
log(p,'hit '+q.name+' for '+n+' HP'+(q.shell>clock?' through Shell.':'.'));Client.hitResponse(p,q,before,roll.critical?'!'+n:n,roll.blocked);
if(!q.hp){if(p.build&&q.creature==='Creeper')p.build.hunt=Math.min(5,p.build.hunt+1);log(q,'was defeated.');q.wind=0;queue=queue.filter(a=>a.id!==q.id);plans()}return true}
function fail(p,msg,bot){if(!bot){log(p,msg,'#edc47c');info(msg)}return false}
function ready(p,i){return p.hp>0&&p.lv[i]&&p.cd[i]<=clock&&(i===8||p.mute<=clock)&&p.myst>=rule(p,i).cost}
function cast(p,i,bot=false){
if(!p||!p.hp)return p?fail(p,'is down. Reset or edit HP.',bot):false;
if(i===8)return tryAttack(p,bot);
const [name]=spells[i],v=p.lv[i],r=rule(p,i),{cost,cd,power}=r,origin={x:p.x,y:p.y,face:p.face};
if(!v)return fail(p,name+' is disabled.',bot);
if(p.mute>clock&&i!==8)return fail(p,'is silenced.',bot);
if(p.cd[i]>clock)return fail(p,name+' is cooling down.',bot);
if(p.myst<cost)return fail(p,'needs more myst.',bot);
let cells=area(p,i),hit=targets(cells),enemies=hit.filter(q=>q.team!==p.team),q=i===1?hit.find(t=>t!==p):enemies[0];
if([1,8].includes(i)&&!q)return fail(p,'needs a target directly ahead.',bot);
if([0,7].includes(i)&&!cells.length)return fail(p,'has no space ahead.',bot);
if(p.build?.pvp===false&&[0,1,2,5,6,7].includes(i)&&enemies.some(t=>!t.creature))return fail(p,'has PvP damage off.',bot);
p.myst-=cost;p.cd[i]=clock+cd;if(i!==8)Client.ack(p,i);record("model outcome",p,{i,cost,cd,affected:hit.map(t=>t.id)});log(p,(i===8?'used ':'cast ')+name+'.');
if(i===0){for(let [x,y] of cells){if(on(x,y))break;p.x=x;p.y=y}p.goal=null;Client.sync(p);if(q)hurt(p,q,p.atk*power,i)}
if(i===1){[p.x,q.x]=[q.x,p.x];[p.y,q.y]=[q.y,p.y];p.goal=q.goal=null;Client.sync(p);Client.sync(q);hurt(p,q,p.atk*power,i)}
if(i===2)enemies.forEach(t=>hurt(p,t,p.atk*power,i));
if(i===3)p.shell=clock+r.duration;
if(i===4)for(let t of hit){let old=t.hp,n=Math.min(t.max-t.hp,Math.round(power<=1?t.max*power:power));t.hp+=n;if(n){Client.updateBar(t,old);effect(t.x,t.y,'#98ffd0','+'+n);log(t,'recovered '+n+' HP.');record('heal',t,{amount:n})}}
if(i===5)for(let t of enemies){t.slow=(t.slow||0)+power;log(t,'was slowed.')}
if(i===6)p.wind=clock+Math.max(1,r.wind);
if(i===7){for(let [x,y] of cells)fire.push({x,y,owner:p.id,end:clock+r.duration});for(let t of enemies)hurt(p,t,t.max*power,i)}

Client.fxCast(p,i,r,origin,cells);activity(p,'cast');
return true}
function act(i){let p=player(),d=+$('delay').value;if(!p.hp)return fail(p,'is down. Reset or edit HP.');
if(d){if(queue.length>=40)return fail(p,'has a full action queue.');queue.push({id:p.id,i,at:clock+d});queue.sort((a,b)=>a.at-b.at);plans();log(p,'queued '+spells[i][0]+' in '+d/1000+' s.')}else if(i===8)strikeNow(p);else Client.press(i);refresh()}
function plans(){$('planned').replaceChildren();for(let a of queue){let p=ps.find(b=>b.id===a.id),d=document.createElement('div'),b=document.createElement('button');d.textContent=(a.at/1000).toFixed(2)+'s · '+p.name+' / '+spells[a.i][0];b.textContent='×';b.title='Cancel';b.onclick=()=>{queue=queue.filter(c=>c!==a);plans()};d.append(b);$('planned').append(d)}}
function route(p,x,y,dist){let l=[[p.x,p.y,-1]],seen=new Set([idOf(p.x,p.y)]);for(let [a,b,f] of l){if(seen.size>5000)return -1;if(Math.abs(a-x)+Math.abs(b-y)<=dist)return f;for(let d=0;d<4;d++){let u=a+dir[d][0],v=b+dir[d][1],k=idOf(u,v);if(seen.has(k)||block(u,v,p)||on(u,v))continue;seen.add(k);l.push([u,v,f<0?d:f])}}return -1}
function bot(p){
let q=living().filter(b=>b.team!==p.team).sort((a,b)=>adj(p,a.x,a.y)-adj(p,b.x,b.y))[0];if(!q)return;
if(p.creature&&p.mute>clock){
 const escape=dir.map(([dx,dy],i)=>({i,x:p.x+dx,y:p.y+dy}))
  .filter(t=>!block(t.x,t.y,p)&&!on(t.x,t.y)).sort((a,b)=>adj(q,b.x,b.y)-adj(q,a.x,a.y))[0];
 if(escape)walk(p,escape.i);
 return
}
let d=adj(p,q.x,q.y),x=q.x-p.x,y=q.y-p.y;p.face=Math.abs(x)>=Math.abs(y)?(x>0?1:3):(y>0?2:0);
let trySpell=i=>ready(p,i)&&(i===8?cast(p,i,true):!pending.some(a=>a.id===p.id)&&Client.getButton(p,i)?.ready&&Client.press(i,p)),has=i=>targets(area(p,i)).includes(q);
if(isRanged(weapon(p))){
 let choices=living().filter(b=>b.team!==p.team&&!rangedIssue(p,b)).sort((a,b)=>separation(p,a)-separation(p,b));
 let z=choices[0];
 if(z){p.lockOn=z.id;if(p===player())Client.mark(z.id);if(trySpell(8))return}
}
if(p.hp<p.max*.48&&!has(4)&&trySpell(4))return;
if(p.hp<p.max*.75&&d<=3&&trySpell(3))return;
if(d===1&&p.hp<p.max*.35&&trySpell(7))return;
if(d>2&&has(0)&&trySpell(0))return;
if(d<=3&&p.id%2===0&&q.mute<=clock&&has(6)&&trySpell(6))return;
if(d<=3&&has(2)&&trySpell(2))return;
if(d>1&&has(5)&&trySpell(5))return;
if(d===1){if(!trySpell(8)&&!trySpell(1)&&p.hp<p.max*.4)trySpell(4);return}
let k=route(p,q.x,q.y,1);if(k>=0)walk(p,k)}
function select(p){chosen=p.id;if(!Client.actor(chosen))Client.reset();else Client.setActor(chosen);spellCards();lockCam(true);focusPlayer();keys=[];roster();refresh();info()}
function roster(){
$('count').textContent=ps.length+' / 6';$('add').disabled=ps.length>=6;$('list').replaceChildren();
for(let p of ps){let e=document.createElement('div');e.className='entry'+(p.id===chosen?' selected':'');e.style.setProperty('--pc',col(p));e.innerHTML='<button><canvas width="32" height="32"></canvas><div style="min-width:0"><div class="pinfo"><b></b><small></small></div><div class="meter"><div></div></div><div class="meter myst"><div></div></div><div class="numbers"></div></div></button><button class="edit">Edit</button>';
e.querySelector('b').textContent=p.name;e.querySelector('small').textContent=p.auto?'Auto':'Manual';e.querySelector('button').onclick=()=>select(p);e.querySelector('.edit').onclick=()=>edit(p);
avatar(e.querySelector('canvas').getContext('2d'),p,16,16,2,1,true);$('list').append(e)}
$('who').style.color=col(player());$('who').textContent=player().name;$('all').textContent=ps.every(p=>p.auto)?'Manual all':'Auto all';
}
function refresh(){gearRefresh();
$('clock').textContent=(clock/1000).toFixed(2)+' s';displayState();
ps.forEach((p,i)=>{let e=$('list').children[i];e.querySelector('.meter div').style.width=p.hp/p.max*100+'%';e.querySelector('.myst div').style.width=Math.min(100,p.myst/(p.build?defaultMyst:2000)*100)+'%';e.querySelector('.numbers').textContent=p.hp+' / '+p.max+' HP  ·  '+p.myst+' myst'});
let p=player();Array.from($('bar').children).forEach((b,i)=>{let cd=p.cd[i]-clock,clientBtn=Client.getButton(p,i);let label=p.hp===0?'KO':!p.lv[i]?'Off':p.mute>clock?'Mute':cd>0?(Math.ceil(cd/100)/10).toFixed(1):clientBtn&&!clientBtn.ready?'…':!strict()&&p.myst<rule(p,i).cost?'Low':'';
b.querySelector('em').textContent=label;b.querySelector('.cd').style.height=(cd>0?100*cd/rule(p,i).cd:0)+'%'});Array.from($('arrows').children).forEach((b,d)=>b.classList.toggle('active',p.face===d))}
function info(m){$('hint').textContent=m||(hover<0?'Hover for range and cost. Cast while paused, then step the clock to test timing.':!player().lv[hover]?'Click to set the '+spells[hover][0]+' level for '+player().name+'.':spells[hover][0]+' T'+player().lv[hover]+(hover===5?'  ·  3 × '+frostReach(player().lv[5])+' tiles':'')+'  ·  '+rule(player(),hover).cost+' myst  ·  '+rule(player(),hover).cd/1000+'s CD  ·  '+spells[hover][5])}
function edit(p,focus=-1){play(false);edited=p;draftBefore=structuredClone(p);$('editingName').textContent=p.name;
$('party').selectedIndex=p.party??0;$('rangesPanel').open=false;for(let k of ['name','pace','max','hp','atk','def','myst','auto'])$(k).value=p[k];for(let k of ['team','face'])$(k).selectedIndex=p[k];showGearFields(p);showSlots(p);editBuild(p);$('remove').disabled=ps.length<=1;$('editor').showModal();$('editor').scrollTop=0;
 if(focus>=0)$('lv'+focus).focus?.()
}
$('editForm').addEventListener?.('invalid',e=>{if($('rangesPanel').contains(e.target))$('rangesPanel').open=true},true)
$('editForm').onsubmit=e=>{e.preventDefault();let p=edited;p.party=$('party').selectedIndex;p.name=$('name').value.trim();for(let k of ['pace','max','hp','atk','def','myst','auto'])p[k]=+$(k).value;for(let k of ['team','face'])p[k]=$(k).selectedIndex;
applyBuild(p);p.hp=Math.min(p.max,p.hp);getGearFields(p);p.order=[...editOrder];for(let i=0;i<8;i++)p.lv[i]=+$('lv'+i).value;if(p.hp&&(block(p.x,p.y,p)||living().some(q=>q!==p&&q.x===p.x&&q.y===p.y))){let s=free();if(s)[p.x,p.y]=s;else p.hp=0}
$('editor').close();Client.reset();select(p);saveRoster('edit',p,draftBefore);log(p,'settings applied. '+$('saveState').textContent+'.')};
function free(){if(W>17||H>9){for(let r=1;r<10;r++)for(let y=camY;y<camY+9;y++)for(let x=camX;x<camX+17;x++)if(Math.abs(x-camX-8)+Math.abs(y-camY-4)<=r&&!on(x,y)&&!block(x,y))return [x,y];return}for(let y of [4,3,5,2,6,1,7,0,8])for(let x of [4,12,8,2,14,6,10,7,9,5,11,3,13,1,15,0,16])if(!on(x,y)&&!block(x,y))return [x,y]}
$('add').onclick=()=>{let t=free();if(!t||ps.length>=6)return log(null,'No open spawn.');let n=names.findIndex(s=>!ps.some(p=>p.name===s)),p=character(n<0?ps.length:n,...t,ps.length,0);ps.push(p);bagLoadout(p);skins[p.id]=autoLook();Client.reset();select(p);saveRoster('add',p);log(p,'joined. Edit to adjust team and stats.');play(false)};
$('remove').onclick=()=>{clearLinks(edited.id);ps=ps.filter(p=>p!==edited);queue=queue.filter(a=>a.id!==edited.id);fire=fire.filter(f=>f.owner!==edited.id);$('editor').close();plans();pending=pending.filter(a=>a.id!==edited.id);showPending();chosen=ps[0].id;Client.reset();select(ps[0]);saveRoster("remove",edited)};$('cancel').onclick=()=>$('editor').close();
$('all').onclick=()=>{let v=+!ps.every(p=>p.auto);ps.forEach(p=>{p.auto=v;p.goal=null});roster();refresh();saveRoster('all')};
$('guide').onclick=()=>{play(false);$('notes').showModal()};$('clear').onclick=()=>$('logs').replaceChildren();$('preset').onchange=()=>scenario();
$('toggle').onclick=()=>play(!run);$('step').onclick=()=>{play(false);let start=clock;while(clock-start<100)tick();refresh()};$('walls').onclick=()=>{play(false);editing(!editWalls)};$('hit').onclick=()=>act(8);
for(let i=0;i<8;i++){let [name,max,cd,cost,c,desc,path]=spells[i],b=document.createElement('button');b.className='spell';b.style.setProperty('--color',c);b.style.setProperty('--wash',c+'24');b.innerHTML='<b></b><canvas width="32" height="32"></canvas><div class="cd"></div><em></em><small class="tier"></small><span>'+name+'</span>';b.onmouseenter=b.onfocus=()=>{hover=i;info()};b.onmouseleave=b.onblur=()=>{hover=-1;info()};b.onclick=()=>player().lv[i]?act(i):edit(player(),i);$('bar').append(b);
}
for(let d=0;d<4;d++){let b=document.createElement('button');b.textContent='↑→↓←'[d];b.title='Face '+['north','east','south','west'][d]+', press again to move';b.onclick=()=>{let p=player();p.goal=null;walk(p,d,p.face!==d);refresh()};$('arrows').append(b)}
const keydir={w:0,arrowup:0,d:1,arrowright:1,s:2,arrowdown:2,a:3,arrowleft:3};
const bg=document.createElement('canvas');bg.width=25*32;bg.height=14*32;
function rect(g,c,x,y,w,h){g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),w,h)}
function ring(g,c,x,y,r,w=1){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.stroke()}
function glow(g,x,y,r,c){let grd=g.createRadialGradient(x,y,0,x,y,r);grd.addColorStop(0,c);grd.addColorStop(1,'#00000000');g.fillStyle=grd;g.fillRect(x-r,y-r,r*2,r*2)}
