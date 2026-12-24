const {recipes,land,cross,sample:shotSample}=libraryData;
const recipeByID=new Map(recipes.map(item=>[item.s,item]));

const isWeapon=n=>/\b(bow|whip|axe|pickaxe|sword|mace|mallet|hammer|spear|dagger|knuckles|club|duster|shovel|hoe)$/i.test(recipeByID.get(n)?.n||'');
const isBow=id=>id===482||id===507, isWhip=id=>id===793||id===794;
const armory=[482,793,557,675,680,507,794,...recipes.filter(r=>isWeapon(r.s)&&![482,793,557,675,680,507,794].includes(r.s)).map(r=>r.s)];
function freshItem(id,qty=1){let r=recipeByID.get(id);return {spr:id,name:r?.n||'Sprite '+id,qty,equip:false,heal:id===242?35:0}}
function bagFor(p){
 if(!bagState[p.id])bagState[p.id]=Array.from({length:75},(_,i)=>i<9?freshItem([482,793,557,675,680,242,701,507,794][i],i===6?99:i===5?3:1):null);
 let b=bagState[p.id];while(b.length<75)b.push(null);return b
}
function weapon(p){return bagFor(p).find(o=>o?.equip&&isWeapon(o.spr))?.spr||0}
function setWeapon(p,s,preferred=-1){
 let bag=bagFor(p);if(s&&!isWeapon(s))return false;
 let i=preferred>=0&&bag[preferred]?.spr===s?preferred:bag.findIndex(o=>o?.spr===s);
 if(s&&i<0){i=bag.indexOf(null);if(i<0){info('Free a bag slot to add another weapon.');return false}bag[i]=freshItem(s)}
 for(let o of bag)if(o&&isWeapon(o.spr))o.equip=false;
 if(s)bag[i].equip=true;
 if(p.build)updatePiece(p,"weapon",gearBySprite.get(s)?.name||"");
 return true
}
function switchWeapon(s){let p=player();if(setWeapon(p,s)){record('loadout',p,{sprite:s});log(p,s?'equipped '+recipeByID.get(s).n+'.':'is unarmed.');Client.refreshBag();saveRoster('bag',p)}else log(p,'has no space for that weapon.');refresh()}
// Distances use tile centers, as in the two observed thwack effects.
// Radial reach in tile units with a separate vertical cap for bows.
const reachFields={482:'bowRange',507:'shortRange',793:'whipRange',794:'chainRange'};
const testRadii={bowRange:7,shortRange:7,bowVertical:6,shortVertical:6,whipRange:3,chainRange:3};
const isRanged=id=>isBow(id)||isWhip(id);
function rangeSetting(p,k){return p[k]??(k==='shortRange'?p.bowRange:k==='chainRange'?p.whipRange:null)??testRadii[k]}
function reachFor(p){
 let k=reachFields[weapon(p)];return k?rangeSetting(p,k):1
}
function verticalReach(p){
 let id=weapon(p);return isBow(id)?rangeSetting(p,id===482?'bowVertical':'shortVertical'):reachFor(p)
}
const swingTime={482:1100,507:1100,793:1200,794:1200};
function selectedEnemy(p){return ps.find(q=>q.id===p.lockOn&&q.hp>0&&q!==p)}
function clearLinks(id){for(let p of ps)if(p.lockOn===id||p.id===id)p.lockOn=null}
const separation=(p,q)=>Math.hypot(q.x-p.x,q.y-p.y);
function clearRay(p,tx,ty){
 // Visit the cells crossed by a center-to-center ray. A single corner touch
 // is allowed. A sealed diagonal between two solid cells is blocked.
 let x=p.x,y=p.y,dx=Math.abs(tx-x),dy=Math.abs(ty-y),sx=Math.sign(tx-x),sy=Math.sign(ty-y);
 for(let ix=0,iy=0;ix<dx||iy<dy;){
  let a=(ix*2+1)*dy,b=(iy*2+1)*dx;
  if(a===b&&block(x+sx,y)&&block(x,y+sy))return false;
  if(a<=b){x+=sx;ix++}if(a>=b){y+=sy;iy++}
  if(block(x,y))return false
 }
 return true
}
function withinRadius(dx,dy,r,cap=r){
 return Math.abs(dy)<=cap && dx*dx+dy*dy<=r*r+1e-9
}
function rangedIssue(p,q){
 if(!q||!q.hp||q===p)return 'Select a target';
 if(q.team===p.team)return 'Same team';
 if(!withinRadius(q.x-p.x,q.y-p.y,reachFor(p),verticalReach(p)))return 'Out of range';
 if(!clearRay(p,q.x,q.y))return 'Blocked';
 return ''
}
function attackCells(p){
 if(!isRanged(weapon(p))){
  let [dx,dy]=dir[p.face],x=p.x+dx,y=p.y+dy;
  const type=p.build?statsFor(p).weaponClass:'';
  let cells=[[x,y]];
  if(type==='Sword')cells.push([p.x+dy,p.y-dx],[p.x-dy,p.y+dx]);
  if(type==='Spear'||type==='Hammer')cells.push([x+dx,y+dy]);
  if(type==='Hammer')cells.push([x+dy,y-dx],[x-dy,y+dx]);
  return cells.filter(([a,b])=>clearRay(p,a,b))
 }
 let cells=[],r=reachFor(p),cap=verticalReach(p),n=Math.floor(r),m=Math.floor(Math.min(cap,r));
 for(let dx=-n;dx<=n;dx++)for(let dy=-m;dy<=m;dy++){
  if((dx||dy)&&withinRadius(dx,dy,r,cap)&&clearRay(p,p.x+dx,p.y+dy))cells.push([p.x+dx,p.y+dy])
 }
 return cells
}
function strikePlan(p){
 let id=weapon(p),ranged=isRanged(id),[dx,dy]=dir[p.face],to=[p.x+dx,p.y+dy],q=null;
 if(ranged){
  q=selectedEnemy(p);let issue=rangedIssue(p,q);
  if(issue)return {issue,id};
  to=[q.x,q.y]
 }else{
  let hit=block(...to,p)?null:on(...to);
  if(hit&&hit.team!==p.team)q=hit
 }
 return {id,q,to,mode:isBow(id)?'arrow':isWhip(id)?'thwack':id?'sprite_swing':'swing'}
}
function tryAttack(p,quiet=false){
 if(!p.hp||p.cd[8]>clock)return false;
 let {id,q,to,mode,issue}=strikePlan(p),r=rule(p,8);
 if(issue){
  if(!quiet){record('held fire',p,{weapon:id,reason:issue});log(p,'held fire. '+issue+'.')}
  return false
 }
 if(isBow(id)){
  let bag=bagFor(p),ammo=bag.findIndex(o=>o?.spr===701&&o.qty>0);
  if(ammo<0){if(!quiet)log(p,'has no arrows. Add some in the catalog.');return false}
  if(--bag[ammo].qty===0)bag[ammo]=null;
  if(p===player())Client.refreshBag()
 }
 p.cd[8]=clock+r.cd;activity(p,'attack');
 Client.attackVisual(p,mode,id,to,p.trail||0);
 record('attack',p,{weapon:id,template:mode,target:q?.id??null,to,distance:q?separation(p,q):null,model:true});
 log(p,(isBow(id)?'fired an arrow':isWhip(id)?'used the whip':id?'swung '+recipeByID.get(id).n:'swung unarmed')+(q?' at '+q.name:' into empty space')+'.');
 let victims=isRanged(id)?[q]:targets(attackCells(p)).filter(t=>t.team!==p.team);
 for(let t of victims)if(hurt(p,t,p.atk*r.power)){
  if(!id&&t.hp&&p.build&&statsFor(p).skills.Unarmed>=10&&battleRoll()<.1){
   let [dx,dy]=dir[p.face],x=t.x+dx,y=t.y+dy;
   if(!block(x,y,t)&&!on(x,y)){t.x=x;t.y=y}else{[t.x,p.x]=[p.x,t.x];[t.y,p.y]=[p.y,t.y];Client.sync(p)}
   Client.sync(t)
  }
 }
 return true
}
function gearRefresh(){
 let p=player(),s=weapon(p),r=reachFor(p),q=selectedEnemy(p),ranged=isRanged(s);
 let count=bagFor(p).reduce((a,o)=>a+(o?.spr===701?o.qty:0),0);
 if(+$('gear').value!==s)$('gear').value=s;
 let g=$('gearIcon').getContext('2d');g.clearRect(0,0,32,32);g.imageSmoothingEnabled=false;Client.tileAt(g,'item16',s||791,0,0);
 let desc=ranged?(isBow(s)?count+' arrows · ':'')+'Radius '+r+(isBow(s)&&verticalReach(p)<r?' · vertical cap '+verticalReach(p):'')+' · '+rule(p,8).cd+' ms':(p.build?statsFor(p).weaponClass+' · '+rule(p,8).cd+' ms · '+p.atk+' ATK / '+p.def+' DEF':(s?'':'Swing estimated · ')+'1 tile ahead');
 if($('gearHint').textContent!==desc)$('gearHint').textContent=desc;
 $('targetLine').hidden=!ranged;
 if(!ranged)return;
 let issue=rangedIssue(p,q)||(isBow(s)&&!count?'No arrows':''),a=Client.state();
 let status=issue||(strict()?'Manual mode':a.latched?'Action locked':a.action?'Attacking':run?'Hold Space':'Run + hold Space');
 let msg=q?q.name+' · '+Number(separation(p,q).toFixed(2))+' / '+r+' tiles':'Click an opponent on the map';
 if($('lockName').textContent!==msg)$('lockName').textContent=msg;
 if($('lockInfo').textContent!==status)$('lockInfo').textContent=status;
 $('lockInfo').style.color=issue&&q?'#ffac80':'#a6e9ca';
 $('dropLock').disabled=!q;
}
function drawReach(g,p){
 if(!$('showRange').checked||!p.hp||!isRanged(weapon(p))||pan||editWalls)return;
 let r=reachFor(p),cx=32*p.x+16,cy=32*p.y+16,sz=Math.floor(r),cap=Math.min(r,verticalReach(p)),sy=Math.floor(cap);
 g.save();
 for(let u=-sz;u<=sz;u++)for(let v=-sy;v<=sy;v++){
  if(!u&&!v||!withinRadius(u,v,r,cap))continue;
  let x=p.x+u,y=p.y+v;if(!inside(x,y)||missing(idOf(x,y)))continue;
  rect(g,clearRay(p,x,y)?'#7ef3c12c':'#d2635126',x*32+1,y*32+1,30,30)
 }
 g.strokeStyle='#b3ffde9a';g.lineWidth=1.25;let arc=Math.asin(cap/r);g.beginPath();g.arc(cx,cy,r*32,-arc,arc);g.arc(cx,cy,r*32,Math.PI-arc,Math.PI+arc);g.closePath();g.stroke();
 let q=selectedEnemy(p);
 if(q){
  let color=rangedIssue(p,q)?'#ff9869':'#ffe196';
  g.strokeStyle=color;g.lineWidth=1.5;g.setLineDash([4,5]);g.beginPath();g.moveTo(cx,cy);g.lineTo(q.x*32+16,q.y*32+16);g.stroke();g.setLineDash([]);
  g.strokeRect(q.x*32+1,q.y*32+1,30,30)
 }
 g.restore()
}

function frostReach(tier){return tier>0?tier+1:0}
function defaults(i,v){
 let ranks=[
 [[10,6,3],[5,10,15],[6,6,6],[.5,1,1.5]],
 [[60,30,10],[10,20,50],[1,1,1],[1.5,2,3]],
 [[5,4,3],[5,50,200],[2,3,4],[1.5,2,3]],
 [[120,108,90,80,60],[20,60,100,200,400],[0,0,0,0,0],[1,1,1,1,1]],
 [[60,60,60,60,60],[10,50,100,250,500],[3,6,7,8,8],[.15,.25,.35,.45,.55]],
 [[30,25,20,15,10],[5,10,50,100,150],null,[600,600,600,600,600]],
 [[40,35,30,25],[25,100,200,400],[2,3,4,5],[0,0,0,0]],
 [[45,30,15],[25,100,300],[2,2,2],[.25,.25,.25]],
 [[.75],[0],[1],[1]]
 ][i],j=v-1;
 const t=abilityData[i]?.[j];
 // The supplied login reported these two max-tier timers directly.
 const observed=v===3?(i===0?2:i===2?5:null):null;
 return {cd:1000*(observed??t?.cooldown_s??ranks[0][j]),cost:t?.myst_cost??ranks[1][j],reach:t?.forward_tiles??t?.range_tiles??ranks[2][j],power:t?.damage_multiplier??(t?.heal_max_hp_pct?t.heal_max_hp_pct/100:ranks[3][j]),duration:t?.duration_s?t.duration_s*1000:[0,0,0,2000+1000*v,0,0,[6000,8000,10000,7000][j],5000,0][i],wind:i===6?500:0,icon:icons[i],fx:fxSprites[i],frames:[60,20,20,180,96,90,30,350,36][i]}
}
function area(p,i){
 let [a,b]=dir[p.face],v=p.lv[i],arr=[];if(!v)return arr;
 let range=rule(p,i).reach;
 if(i===8)return attackCells(p);
 if(i===0&&$('dashLoss').checked)range=Math.max(1,range-(p.recent>clock?1:0)-(p.slow>0?1:0));
 if(i===0||i===1){for(let j=1;j<=(i===1?1:range);j++){let x=p.x+j*a,y=p.y+j*b;if(block(x,y,p))break;arr.push([x,y]);if(on(x,y))break}}
 else if(i===5){
  // A Firewall on either edge also cuts off the center and opposite lane.
  for(let j=1;j<=range;j++){
   let row=[0,1,-1].map(u=>[p.x+j*a+u*b,p.y+j*b-u*a]);
   if(row.some(([x,y])=>fire.some(f=>f.end>clock&&f.x===x&&f.y===y)))break;
   arr.push(...row.filter(([x,y])=>inside(x,y)&&!missing(idOf(x,y))))
  }
 }else if(i===7&&range){
  // Rotate a radius-two diamond into the facing direction. A half-diamond
  // omits its two ends at tier 1 and includes them at tier 2.
  function row(z){
   let width=range-Math.abs(z);
   for(let u of width?[-width,width]:[0]){
    let x=p.x+z*a+u*b,y=p.y+z*b-u*a;
    if(line(p,x,y))arr.push([x,y])
   }
  }
  for(let z=range;z>=(v===1?1:0);z--)row(z);
  if(v>=3)for(let z=-range;z<0;z++)row(z)
 }else if(i!==7){
  let r=i===3?0:range;
  for(let x=p.x-r;x<=p.x+r;x++)for(let y=p.y-r;y<=p.y+r;y++)
   if(((i===2&&p.build)||withinRadius(x-p.x,y-p.y,r))&&((i===4||i===6)?inside(x,y)&&!missing(idOf(x,y)):line(p,x,y)))arr.push([x,y])
 }
 return arr
}
function traceMotion(p,kind,d,x,y){
 let message=kind==='turn'?'m':'h';record(kind,p,{message,d,x,y});
 if($('motionLog').checked)log(p,message+' · '+kind+' · '+x+', '+y+(d==null?'':' · '+['N','E','S','W'][d]))
}
function showGearFields(p){for(let k of Object.keys(testRadii))$(k).value=rangeSetting(p,k);$('trail').value='#'+(p.trail||0xffffff).toString(16).padStart(6,'0');$('tintTrail').checked=!!p.trail}
function getGearFields(p){for(let k of Object.keys(testRadii))p[k]=+$(k).value;p.trail=$('tintTrail').checked?parseInt($('trail').value.slice(1),16):0}


function strict(){return $('authority').value==='manual'}
function order(p){return (p.order||[0,1,2,3,4,5,6,7]).filter(i=>p.lv[i]>0)}
function rule(p,i){
 let v=p.lv[i]||1,custom=activeProfile[i+'-'+v],r=custom||defaults(i,v);
 if(i===5)return {...r,reach:frostReach(v)};
 // An icon-only edit must leave the equipped weapon's attack interval intact.
 if(i===8&&p.build&&(!custom||r.weaponTiming))return {...r,cd:statsFor(p).interval};
 if(i===8&&(!custom||r.weaponTiming)&&swingTime[weapon(p)])return {...r,cd:swingTime[weapon(p)]};
 return r
}
function record(event,p,extra={}){
 let e={ms:clock,frame:simFrame,actor:p?.name,id:p?.id,event,x:p?.x,y:p?.y,dir:p?.face,...extra};
 traces.push(e);if(traces.length>10000)traces.splice(0,1000)
}
function requestCast(p,i,slot){
 if(pending.length>=80)return fail(p,'response queue full.');
 let ackAt=strict()?null:clock+Math.max(0,Math.min(5000,Math.round(Number($('lag').value)||0)));
 record('input',p,{i,slot,name:spells[i][0]});log(p,'requested '+spells[i][0]+' · slot '+(slot+1)+'.');
 let a={id:p.id,i,slot,at:clock,ackAt};pending.push(a);
 if(ackAt===clock)settle(a,'model');else showPending()
}
function settle(a,mode){
 let z=pending.indexOf(a);if(z<0)return;pending.splice(z,1);let p=ps.find(b=>b.id===a.id);if(!p)return showPending();
 let i=a.i,ok=false;if(mode==='model')ok=cast(p,i,false);
 else if(mode==='accept'&&p.hp&&order(p).includes(i)&&p.cd[i]<=clock){
   p.cd[i]=clock+rule(p,i).cd;Client.ack(p,i);ok=true;log(p,'confirmed '+spells[i][0]+' · cooldown only.')
 }else log(p,'no confirmation for '+spells[i][0]+'.');
 record(ok?'accepted':'rejected',p,{i,slot:a.slot,wait:clock-a.at,mode});showPending();refresh()
}
function showPending(){
 $('pending').replaceChildren();for(let a of pending){
 let p=ps.find(q=>q.id===a.id);if(!p)continue;
 let d=document.createElement('div'),lab=document.createElement('span');lab.textContent=p.name+' / '+spells[a.i][0]+(a.ackAt===null?'':' · '+a.ackAt+' ms');d.append(lab);
 for(let [m,label] of [['accept','Confirm'],['reject','Reject']]){let b=document.createElement('button');b.textContent=label;b.onclick=()=>settle(a,m);d.append(b)}
 $('pending').append(d)}
}
function bootSession(){
 rollState=12345;groundCache={};endTrial();
 pending=[];traces=[];simFrame=0;lastTerrain=0;flipTile=false;frameStart=0;bagState=structuredClone(savedBag);skins=structuredClone(savedSkins);showPending();Client.clearWorld();record('reset',player());spellCards()
}
function spellCards(){
 let p=player(),slots=order(p);for(let [i,b] of Array.from($('bar').children).entries()){
 let num=slots.indexOf(i);b.style.order=num<0?10+i:num;
 b.querySelector('.tier').textContent=p.lv[i]?'T'+p.lv[i]:'';
 b.title=num<0?'Set '+spells[i][0]+' level':spells[i][0]+' T'+p.lv[i]+(i===5?' · 3 × '+frostReach(p.lv[i]):'');
 b.querySelector('b').textContent=num<0?'—':(hotkeys[num]||'·');let c=b.querySelector('canvas'),g=c.getContext('2d');g.imageSmoothingEnabled=false;
 let r=rule(p,i);g.clearRect(0,0,32,32);Client.tileAt(g,'item16',r.icon,0,0)
 }
}
function tick(){
 advancing=true;simFrame++;let hz=Number($('hz').value)||60;
 frameStart+=1000/hz;clock=Math.round(frameStart);Client.advance(clock);if(armed)trialFire();
 if(clock-lastTerrain>500){flipTile=!flipTile;lastTerrain=clock}
 fire=fire.filter(f=>f.end>clock);for(let p of living())tickPlayer(p);
 for(let a of [...pending])if(a.ackAt!==null&&clock>=a.ackAt)settle(a,'model');
 for(let p of living())if(!strict()&&p.wind&&p.wind<=clock){
 p.wind=0;let a=area(p,6),r=rule(p,6);Client.fxCast(p,6,r,{...p},a,'resolve');
 for(let q of targets(a))if(q.team!==p.team){q.mute=clock+r.duration;log(q,'silenced for '+r.duration+' ms.');record('silence',q,{end:q.mute})}}
 if(queue.length&&queue[0].at<=clock){while(queue.length&&queue[0].at<=clock){let a=queue.shift(),p=ps.find(p=>p.id===a.id);if(!p)continue;
 if(a.i===8)strikeNow(p);else Client.press(a.i,p)}plans()}
 for(let p of ps){if(!p.hp||p===player()&&Client.held())continue;
 if(p.goal&&clock>=p.walk){let d=route(p,...p.goal,0);if(d>=0)walk(p,d);else p.goal=null}
 if(!strict()&&p.auto&&!pending.some(a=>a.id===p.id)&&!p.goal&&clock>=p.next){p.next=clock+450;bot(p)}}
 Client.frameTick();closeVacated();
 if($('frames').checked){let reachable=attackCells(player());let states=ps.map(q=>{let e=Client.actor(q.id);return [q.id,q.x,q.y,e.spr.x,e.spr.y,e.dir,e.frame,e.foot,q.hp]});record('sample',player(),{...Client.state(),players:states,effects:Client.fxState(),weapon:weapon(player()),camera:Client.cameraPos(),
  combat:ps.map(p=>({id:p.id,hp:p.hp,myst:p.myst,weapon:weapon(p),target:p.lockOn,remaining:p.cd.map(c=>Math.max(0,c-clock)),food:p.food,stepMs:stepDuration(p),buffs:[Math.max(0,p.shell-clock),p.slow,Math.max(0,p.mute-clock),Math.max(0,p.wind-clock)]})),
  walls:fire.map(f=>[f.x,f.y,f.end-clock]),canHit:ps.filter(q=>q!==player()&&q.hp&&q.team!==player().team&&reachable.some(([x,y])=>x===q.x&&y===q.y)).map(q=>q.id)})}
 advancing=false
}
function enterFire(p){
 if(!p.hp)return false;
 let [dx,dy]=dir[p.face],f=fire.find(f=>f.x===p.x+dx&&f.y===p.y+dy&&f.owner===p.id);if(!f)return false;
 passThrough=f;
 try{if(walk(p,p.face)){record('entered own firewall',p);log(p,'stepped into their own Firewall.');return true}}finally{passThrough=null}
 return false
}
function strikeNow(p){if(useStructure(p))return;if(!strict()&&enterFire(p))return;if(strict()){record('strike request',p);log(p,'requested a strike.');return}cast(p,8)}
function walk(p,d,turn=false){return Client.move(p,d,turn)}
function displayState(){let e=Client.state();$('motion').textContent='Frame '+simFrame+'   ·   tile '+e.x+', '+e.y+'   ·   '+['N','E','S','W'][e.dir]+'   ·   pose '+e.frame+'   ·   '+e.traveled+' / '+e.pace+' ms'+(e.latched?'   ·   ACTION LOCKED':e.action?'   ·   ACTION':'')}
