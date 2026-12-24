const diagonalHit={"number": 47.47246080082902, "old": 1000, "after": -186.81152002072548, "distance": 2.23606797749979, "drop": 486};
// The Ack field is a slot in the observed hotbar. Other slots remain configurable.
// Only these fixtures use observed status values. Player IDs are local.
const spellTakes=[
 {s:5,l:1,x:24,y:26,d:2,slot:4,f:49.6,m:489,q:0,k:3.89,desc:'Six frost tiles facing south'},
 {s:5,l:3,x:29,y:1,d:1,slot:2,f:51.2,m:1299,q:557,desc:'Twelve frost tiles facing east'},
 {s:7,l:1,x:24,y:22,d:0,slot:0,f:49.45,m:464,q:0,k:4.21,obj:41,desc:'Three tiles facing north'},
 {s:7,l:2,x:24,y:21,d:0,slot:0,f:49.4,m:364,q:0,k:4.86,obj:41,desc:'Five tiles facing north'},
 {s:7,l:3,x:38,y:24,d:1,slot:3,f:20.25,m:11,q:637,k:66.99,t:'hunting',e:67.5,h:98.52,burden:true,obj:49,desc:'Eight blocking tiles around the caster'},
 {s:0,l:3,x:41,y:8,d:3,slot:0,f:17.35,m:39,q:637,k:70.73,t:'hunting',e:70.1667,h:95.86,burden:true,pace:692,desc:'Six tiles west from (41, 8) to (35, 8)'},
 {s:4,l:5,x:29,y:1,d:1,slot:2,f:51.2,m:799,q:557,desc:'Full health at cast time. Six clouds and a healing burst'},
 {s:2,l:3,x:8,y:29,d:1,slot:0,f:70.35,m:17116,q:793,k:77.75,e:0,burden:true,desc:'Sprite 709 at five times its original scale'},
 {s:1,l:3,x:34,y:28,d:2,slot:0,f:69.4,m:17106,q:0,k:28.12,e:0,pace:564,desc:'Swap with Ember at (34, 29). The swirl stays at (34, 28)'},
 {s:3,l:1,x:34,y:29,d:2,slot:0,f:69.4,m:17086,q:0,k:11.47,e:0,burden:true,desc:'Barrier follows the caster. The captured status reads Shell 2s'},
 {s:6,l:4,x:31,y:29,d:0,slot:0,f:50.7,m:499,q:0,k:3.57,desc:'Thrust, then green sparks on Ember and a large swirl. Delay is adjustable'}
];
function setupTake(t){
 W=H=50;let [p,q]=ps;
 Object.assign(p,{x:t.x,y:t.y,face:t.d,pace:t.pace||407,food:t.f,exp:t.e??92.63492,burden:t.burden,max:1000,hp:Math.round((t.h??100)*10)});
 p.lv[t.s]=t.l;
 p.order=p.order.filter(i=>i!==t.s);p.order.splice(t.slot,0,t.s);
 p.myst=t.m+rule(p,t.s).cost;setWeapon(p,t.q);
 if(t.s===1||t.s===6){
  Object.assign(q,{x:t.s===1?34:32,y:29,face:2,auto:0,pace:488})
 }else ps=[p]
}
function replayTake(t){
 let p=player();
 $('again').hidden=false;$('sampleText').hidden=false;$('showFX').checked=true;
 $('sampleText').textContent=t.desc+'. Press . to step or P to play. Replay starts over.';
 if(p.x!==t.x||p.y!==t.y||p.face!==t.d||p.lv[t.s]!==t.l){$('sampleText').textContent='Edited scene. Replay restores the captured spell setup.';return}
 // A sample reports the packet order and the actual animation. Unobserved damage stays out of these examples.
 let hit=area(p,t.s);
 if(t.s===0){p.x=35;p.y=8;Client.sync(p);record('position',p,{from:[41,8],to:[35,8]})}
 if(t.s===1){
  let q=ps[1];[p.y,q.y]=[q.y,p.y];Client.sync(p);Client.sync(q);record('position',p,{from:[34,28],to:[34,29]})
 }
 let r=rule(p,t.s);
 if(t.s===3)p.shell=clock+3000;
 if(t.s===6)p.wind=clock+Math.max(1,r.wind);
 if(t.s===7)for(let [x,y] of hit)fire.push({x,y,owner:p.id,end:clock+r.duration,template:t.obj});
 Client.fxCast(p,t.s,r,{x:t.x,y:t.y,face:t.d},hit);
 if(t.s===4){Client.updateBar(p,p.hp);record('hpp',p,{o:1000,n:1000})}
 p.myst=t.m;p.cd[t.s]=clock+r.cd;Client.ack(p,t.s);
 record('abc',p,{slot:t.slot,spell:t.s,rank:t.l,cells:hit});
 if(t.obj)record('blocking objects',p,{objectTemplate:t.obj,cells:hit});
 Client.takeStatus(p,t);
 log(p,spells[t.s][0]+' · '+t.desc+'.');tick()
}
function makeScene(i){
 if(spellTakes[i-16]){setupTake(spellTakes[i-16]);return}
 if(i===8){
  terrain=new Map(crossLayout.terrain);wall=new Set(crossLayout.blocks);
  floors=new Map(crossLayout.floors);stacks=new Map(structuredClone(crossLayout.stacks));
  Object.assign(ps[0],{x:24,y:29,face:1});Object.assign(ps[1],{x:28,y:29,face:3,auto:0});setWeapon(ps[0],ps[0].build?507:482)
 }else if(i===15){
  let [p,q]=ps;Object.assign(p,{x:8,y:4,face:3});Object.assign(q,{x:6,y:3,face:1,auto:0});
  ps.push(character(2,13,7,1,0,false),character(3,8,1,1,0,false));
  for(let t of ps.slice(1))t.hp=t.max=1000;
  setWeapon(p,793);$('showRange').checked=true
 }else if(i>=9){
  let [p,q]=ps;q.auto=0;p.face=[1,2,2,2,3,1][i-9];
  if(i===9){q.x=p.x+1;kitFor(p,1);bagFor(p)[39].qty++}
  if(i===10){q.x=p.x;q.y=p.y+2;q.face=0}
  if(i===13){q.x=p.x-2;q.y=p.y-1;q.face=1}
  setWeapon(p,[482,793,557,0,793,0][i-9])
 }
}
function showScene(){
 let i=activePreset,example=i>=9&&i<=14;
 $('sampleText').hidden=!example&&i!==15;$('again').hidden=!example;$('towerView').hidden=i!==8;$('focusMap').hidden=!hasStairs();
 if(customSetup&&isSample(i)){
  $('again').hidden=false;$('sampleText').hidden=false;
  $('sampleText').textContent='Custom setup. Replay shows the original cast. Reset returns to your edit.';return
 }
 if(spellTakes[i-16])return replayTake(spellTakes[i-16]);
 if(i===8)log(null,'Crossroads · '+coverage({W,H,terrain:[...terrain]})+'. Click Ember, press P to run and hold Space to shoot.');
 if(i===15){
  $('sampleText').textContent='Range practice · Select Ember at 2.24 tiles. Press P, then hold Space. Select Rook at 5.83 tiles and switch to the bow with 1. Use 2 for the whip.';
  return
 }
 if(!example)return;
 let [p,q]=ps,kind=['arrow','thwack','sprite_swing','swing','thwack','swing'][i-9],id=[482,793,557,0,793,0][i-9];
 let label=[
 'Bow · 1 tile east. The observed 30.907 displays as 30. Lethal hit.',
 'Whip · 2 tiles south. A raw zero displays as Miss. The target keeps its HP.',
 'Wooden Mallet · south. Eight rotations, then fade.',
 'Unarmed · south. Direction 2, swish. The flash is estimated.',
 'Whip · 2 west, 1 north (√5 tiles). The observed 47.472 displays as 47. Lethal hit, myst return and Raw Meat.',
 'Unarmed · east. Direction 1, swish. The status shows no weapon. The flash is estimated.'
 ][i-9];
 $('sampleText').textContent=label+'  Step with . or play with P. Replay restores the example.';
 let delta={9:[1,0],10:[0,2],13:[-2,-1]}[i];
 if(!p||!q||!p.hp||!q.hp||weapon(p)!==id||p.face!==[1,2,2,2,3,1][i-9]||delta&&(q.x!==p.x+delta[0]||q.y!==p.y+delta[1])){
  $('sampleText').textContent='Custom setup. Replay restores the original example.';return
 }
 let [vx,vy]=dir[p.face],to=delta?[q.x,q.y]:[p.x+vx,p.y+vy];
 $('showFX').checked=true;
 Client.attackVisual(p,kind,id,to,0,[p.x,p.y],1);
 log(null,'Example · '+label);
 if(i===9||i===13){
  let shot=i===9?shotSample:diagonalHit;
  if(i===9){
   let ammo=bagFor(p).find(o=>o?.spr===701);if(ammo&&--ammo.qty<=0)bagFor(p)[bagFor(p).indexOf(ammo)]=null;
   Client.refreshBag();Client.notice(p.x,p.y,'archery up!')
  }
  let old=q.hp;q.hp=0;Client.updateBar(q,old);
  Client.fxText(q.x,q.y,shot.number);Client.impact(q.x,q.y,true,i===9?3:0);Client.mystCue(q.x,q.y,p);
  if(i===13)Client.observedDrop(q.x,q.y);
  record('observed hit',q,{...shot,events:i===9?['arrow','notice','hpp','number','blood','death','myst']:['thwack','hpp','number','blood','death','myst','drop'],sounds:i===9?['arrow','skill_up','hit','death']:['whip','hit','death'],hpDisplay:0});
  if(i===13)Client.observedHUD(p,21.7,67.28,793);else Client.observedHUD(p,33.55,62.63,482);
  log(null,'HP bar '+shot.old+' → '+shot.after.toFixed(2)+' · KO. This observation does not set free-play damage.')
 }else if(i===10){
  Client.fxText(q.x,q.y,0);record('observed number',q,{value:0,display:'Miss'})
 }else if(i===14){
  Client.observedHUD(p,21,67.64,0);log(p,'has no weapon equipped. The following status update refreshes Hunting progress.')
 }
 tick()
}

let catalogPick=null;
