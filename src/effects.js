// The client handles an mt message by fading the world beneath the HUD,
// waiting 300 ms, then revealing the destination over 50 client frames.
let mapChange=null;
function finishTransition(){mapChange=null;jv.transition=0}
function beginTransition(name){
 mapChange={name,at:clock,cover:1,title:0};jv.transition=1
}
function stepTransition(){
 if(!mapChange)return;
 if(jv.transition){
  if(clock-mapChange.at<=300)return;
  jv.transition=2;mapChange.cover=Math.max(0,mapChange.cover-.02);
  if(mapChange.cover===0){
   jv.transition=0;mapChange.title=.8;mapChange.at=clock
  }
 }else if(clock-mapChange.at>1000){
  mapChange.title-=.01;
  if(mapChange.title<=0)mapChange=null
 }
}
function drawTransition(g){
 if(!mapChange||!gameView||!run)return;
 if(mapChange.cover){
  g.save();g.globalAlpha=mapChange.cover;rect(g,'#000',0,0,740,416);g.restore()
 }else drawPlaceName(g,mapChange.name,mapChange.title)
}
function world(g){
 if(target.visible)paintNode(g,target);
 for(let d of loose)drawTexture(g,(d.spr<0?tiles:items)[Math.abs(d.spr)%16][Math.floor(Math.abs(d.spr)/16)],d.x*32,d.y*32,32,32);
 let list=living().map(p=>actors.get(p.id)).filter(Boolean).sort((a,b)=>a.spr.ry-b.spr.ry);
 for(let e of list){
  let p=ps.find(q=>q.id===e.id);
  if(e.spr.x+e.spr.width+master_container.x<-700&&follow)continue;
  const shake=$('showFX').checked&&(e.shakeUntil??0)-simFrame;
  if(shake>0){
   g.save();g.translate((shake%2?1:-1)*Math.ceil(shake/4),0);paintNode(g,e.spr);g.restore()
  }else paintNode(g,e.spr)
 }
 drawHigh(g);
 if($('showFX').checked)paintNode(g,effect_container);
 for(let e of list){let p=ps.find(q=>q.id===e.id);paintNode(g,e.title);if(e.hpbar)paintNode(g,e.hpbar);
 if($('inspect').checked){let txt=p.wind?'Casting':p.mute>clock?'Silence':p.slow>clock?'Slow':p.shell>clock?'Shell':'';let x=e.spr.x+e.halfx,y=e.spr.y-14;g.font='10px monospace';g.textAlign='center';g.fillStyle='#ffedaf';if(txt){rect(g,'#111a',x-24,y-10,48,13);g.fillStyle='#ffedaf';g.fillText(txt,x,y)}
 g.strokeStyle=col(p);g.lineWidth=1;g.strokeRect(e.x*32+.5,e.y*32+.5,31,31);let [u,v]=dir[e.dir];rect(g,col(p),e.x*32+14+u*14,e.y*32+14+v*14,4,4)}}
}

// Fixed local animation functions adapted from the supplied observations.
// No scripts or connection data are accepted by the lab.
let noise=121;
function dice(){noise=(Math.imul(noise,1664525)+1013904223)>>>0;return noise/4294967296}
function sparkle(fx,tint,x,y){
 let c=fx.sprite(791);c.x=x;c.y=y;c.tint=tint;c.scale.x=c.scale.y=.1+dice()*.5;c.dx=.001;c.dy=.5;c.life=50;c.part=true;c.rotation=0;c.rot_amt=dice()*.5
}
function launchFX(tpl,x,y,options,d=0){
 if(!$('showFX').checked)return;
 effect_dict[tpl]=options;sceneFX({type:'fx',tpl,x,y,d})
}
function attackVisual(p,kind,id,to,tint=0,from=[p.x,p.y],span=0){
 let [x,y]=from,face=p.face,e=actors.get(p.id),[tx,ty]=to,dx=tx-x,dy=ty-y;
 const tag=kind==='arrow'?'arrow':kind==='thwack'?'whip':'swish';
 record('visual',p,{kind,sprite:id,from,to,face,sound:tag,source:kind==='swing'?'estimated':'template',effectSprite:kind==='arrow'?701:kind==='thwack'||kind==='swing'?791:id,d:kind==='swing'?face:kind==='sprite_swing'?[id,face,tint,p.id]:[x,y,tx,ty,Math.hypot(dx,dy),tint]});
 if(kind==='arrow'){
  // The fifth value was 1 for the one-tile arrow. Longer flights use a distance estimate.
  const length=Math.hypot(dx,dy),frames=(span||Math.max(1,length))*2.5;
  launchFX(kind,x,y,{
   start(){
    let a=this.a=this.sprite(701);a.ox=a.x=this.x;a.oy=a.y=this.y;
    a.dx=a.dy=.01;this.dist=length*32;this.life=a.life=frames+10;
    let b=this.b=this.circle(0xff0000,3);b.alpha=0;b.x=this.x+32*dx;b.y=this.y+32*dy+16;b.dx=b.dy=.01;b.life=a.life
   },
   run(){
    let {a,b}=this,t=Math.min(1,this.frame/(this.life-10)+.03);
    let at=u=>{let v=1-u,c=3*u*v;return {x:a.ox*v*v*v+(a.ox+b.x)*.5*c+b.x*u*u*u,y:a.oy*v*v*v+((a.oy+b.y)*.5-this.dist/4)*c+b.y*u*u*u}};
    let pt=at(t),next=at(t+.1);a.x=pt.x;a.y=pt.y;
    if(tint)sparkle(this,tint,a.x,a.y);
    a.rotation=-Math.atan2(pt.x-next.x,pt.y-next.y);
    if(t===1){for(let j=0;j<3;j++){let drop=this.circle(0x5C4033,3);Object.assign(drop,{x:a.x,y:a.y,dx:4*dice()-2,dy:-4*dice(),life:10})}
     this.run=()=>{}}
   },move(v){if(v.part){v.rotation+=v.rot_amt;v.alpha-=.05}}
  });return
 }
 if(kind==='sprite_swing'){
  launchFX(kind,x,y,{
   start(){
    this.life=30;let w=this.c=this.sprite(id);w.pivot={x:12,y:12};w.rotation=[2.8,-1.2,-.2,1.2][face];w.rot_amt=face===1?.3:-.3;
    if(face===1)w.scale.x=-1;
    this.xoff=[0,.5,0,-.5][face]*(e?.halfx||0);this.yoff=(face===0?-.25:.5)*(e?.halfy||0);
    w.dx=.01;w.dy=0;w.count=8;w.life=30
   },
   run(){
    let w=this.c;w.x=(e?e.sx+e.halfx:this.x)+this.xoff;w.y=(e?e.sy+e.halfy:this.y)+this.yoff;
    if(tint&&this.frame>1&&w.count){
     let a=w.rotation,bx=([-1,-3,-1,-1][face]*2-12)*w.scale.x,by=[-14,-22,-14,-22][face];
     sparkle(this,tint,w.x+bx*Math.cos(a)-by*Math.sin(a),w.y+bx*Math.sin(a)+by*Math.cos(a))
    }
   },
   move(v){if(v.count){v.rotation+=v.rot_amt;v.count--}else v.alpha-=.08;if(v.part){v.rotation+=v.rot_amt;v.alpha-=.005}}
  });return
 }
 // Adapted from the supplied thwack template. The endpoint drifts by
 // .01 each frame in the same particle loop as the visible sprite.
 if(kind==='thwack'){
  launchFX(kind,x,y,{
   start(){
    let a=this.a=this.sprite(791),b=this.b=this.circle(0xff0000,3);
    a.ox=a.x=this.x;a.oy=a.y=this.y;a.rotation=0;
    this.dist=Math.hypot(dx,dy)*32;b.x=this.x+32*dx;b.y=this.y+32*dy+16;b.alpha=0;
    a.dx=a.dy=b.dx=b.dy=.01;this.life=a.life=b.life=13
   },
   run(){
    let {a,b}=this,u=Math.min(1,this.frame/this.life),t=u>.5?(1-u)*2:u*2;
    let v=1-t,w=3*t*v;
    a.x=a.ox*v*v*v+((a.ox+b.x)/2)*w+b.x*t*t*t;
    a.y=a.oy*v*v*v+((a.oy+b.y)/2-this.dist/4)*w+b.y*t*t*t;
    if(tint)sparkle(this,tint,a.x,a.y);
    a.rotation+=.1
   },
   move(v){if(v.part){v.rotation+=v.rot_amt;v.alpha-=.05}}
  },[x,y,tx,ty,Math.hypot(dx,dy),tint]);return
 }
 // swing only supplied the origin, facing and sound. Use the unarmed
 // action icon for a short directional flash until its template is known.
 let [vx,vy]=dir[face];
 launchFX('swing',x,y,{
  start(){let a=this.a=this.sprite(791);a.rotation=0;a.dx=a.dy=0;this.life=a.life=13},
  run(){
   let a=this.a,u=this.frame/12,dist=10+16*Math.sin(Math.PI*Math.min(1,u*1.65)/2);
   a.x=this.x+vx*dist;a.y=this.y+5+vy*dist;
   a.scale.x=a.scale.y=.5+.65*Math.sin(Math.PI*u);a.rotation=.08*this.frame;
   a.alpha=Math.min(1,(1-u)*1.8)
  },move(){}
 },face)
}
function fxText(x,y,value){
 const raw=String(value),heal=raw.startsWith('+'),crit=typeof value==='string'&&!heal&&!/^[−0-9]/.test(raw);
 const amount=Number(heal||crit||raw.startsWith('−')?raw.slice(1):raw);
 if(!Number.isFinite(amount))return;
 let miss=amount===0,label=miss?'Miss':String(Math.floor(amount));
 launchFX('number',x,y,{
  start(){
   this.life=80;
   let v=this.text(label,{font:crit?'oblique 900 16px Verdana':heal?'900 14px Verdana':'oblique 800 13px Verdana',size:crit?16:heal?14:13,
    fill:crit?[0xffffff,0xffdd88,0xcc9200]:heal?[0xffffff,0x88ff88]:[0xffffff,0xbbbbbb],stroke:heal?0x1aa300:0x1a1300,strokeThickness:4});
   v.y-=9;v.x-=v.width/2;v.oy=v.y;v.dy=heal?-1:-4;v.ddy=heal?.02:.3;
   if(heal)v.x+=2;v.dx=miss||heal?0:dice()*2-1;v.life=80
  },run(){},move(v){v.dy+=v.ddy;if(v.y>v.oy+5)v.dy=-v.dy*.7;v.alpha-=.015}
 },value)
}
// The block packet includes the actor, magnitude, sprite and sound, but
// no motion templates. Keep those two estimates separate from the HP data.
function shieldCue(p,q,strength=2,sprite=314){
 const actor=actors.get(p.id);
 launchFX('shake',p.x,p.y,{
  start(){this.life=4*strength;if(actor)actor.shakeUntil=simFrame+this.life},run(){},move(){}
 },[p.id,strength]);
 launchFX('shield',q.x,q.y,{
  start(){this.life=24;const v=this.sprite(sprite);v.life=24;v.y-=8;v.dy=-.5;v.dx=.001},
  run(){},move(v){if(v.frame>8)v.alpha-=1/16}
 },sprite)
}
function hitResponse(p,q,old,number,blocked,observed=null){
 const {x,y}=q,ko=!q.hp;
 const emit=(actor,packet)=>record('response',actor,{packet});
 const visual=(actor,tpl,s,d)=>emit(actor,{type:'fx',tpl,x:actor.x,y:actor.y,s,d});
 if(blocked){
  visual(p,'shake',-1,[p.id,2]);visual(q,'shield','shield_block',314);
  shieldCue(p,q)
 }
 // hpp is in thousandths of maximum health, independently of the hit label.
 const bar=observed?.bar??{o:old*1000/q.max,n:q.hp*1000/q.max};
 emit(q,{type:'hpp',id:q.id,...bar});updateBar(q,old,bar);
 visual(q,'number',-1,number);fxText(x,y,number);
 visual(q,'blood','hit',p.face);impact(x,y,ko,p.face);
 if(ko){
  visual(q,'death','death',1);
  emit(p,{type:'fx',tpl:'myst',x,y,s:-1,d:p.id});mystCue(x,y,p)
 }
 if(blocked){
  const status=observed?.status??{type:'s',h:q.hp*100/q.max,t:'shield block',p:q.myst,f:q.food??50,e:q.exp??0,q:weapon(q)};
  emit(q,status);
  if(q.id===me){
   last_status=null;skill_status.set(status.k??0);statusEvent(status)
  }
 }
}
function impact(x,y,ko=false,d=0){
 launchFX('blood',x,y,{
  start(){
   this.life=60;this.oy=this.y+16;this.limiter=5;this.rate=2;this.pdx=0;this.pdy=-2;
   if(Array.isArray(d)){this.rate=1;this.limiter=8;this.pdy=-4;
    if(d[0]===1)this.pdx=3;else if(d[0]===3)this.pdx=-3;else{this.pdy=-5;this.limiter=10}}
  },run(){
   if(this.frame<=this.limiter&&this.frame%this.rate===0){
    let v=this.circle(0xff0000,3);v.y+=8;v.dy=this.pdy;v.alpha=.8;v.dx=dice()*4-2+this.pdx;v.life=40
   }
  },move(v){v.dy+=1;if(v.y>this.oy){v.y=this.oy;v.dy=0;v.dx=0;v.scale.x+=.05}v.alpha-=.01}
 },d);
 if(!ko)return;
 launchFX('death',x,y,{
  start(){
   this.life=80;let c=this.c=this.sprite(702);c.scale.x=c.scale.y=.5;c.y-=2;c.oy=c.y;c.dy=-.1;c.alpha=1;c.dx=dice()*.02-.01;c.life=40;c.skull=true
  },run(){
   if(this.c.frame<this.c.life){
    let m=this.circle(0xbb0000,3);m.dy=1;m.dx=0;m.x+=dice()*8-4;m.y=this.c.y+6;m.oy=this.c.oy;m.life=40
   }
  },move(v){
   if(v.skull)v.alpha-=.02;
   else{if(v.y>v.oy+14){v.dx=dice()*6-3;v.oy=v.y;v.dy=0}v.alpha-=.03}
  }
 },1)
}
function mystCue(x,y,p){
 launchFX('myst',x,y,{
  start(){
   this.life=300;this.plr=actors.get(p.id);if(!this.plr)return;
   let c=this.sprite(237);this.drift=.02;c.y-=6;c.fy=c.y+12;c.x-=1;c.dx=.001;c.dy=-1;c.alpha=1;c.st=0;c.life=300
  },run(){},move(c){
   c.alpha=dice()+.25;
   if(!c.st){
    c.dy+=.2;
    if(c.y>c.fy){c.y=c.fy;c.dy=c.dx=.001}
    if(c.frame>40){c.st=1;record('sound cue',p,{sound:'myst'})}
   }else{
    let dx=this.plr.x*32+16-c.x,dy=this.plr.y*32+8-c.y;
    c.dx=dx*this.drift;c.dy=dy*this.drift;this.drift+=.005;c.scale.x*=.95;c.scale.y*=.95;
    if(Math.abs(dx)+Math.abs(dy)<=16)this.life=1
   }
  }
 },p.id)
}
function observedDrop(x,y){loose.push({...freshItem(486),name:'Raw Meat',x,y})}


function observedHUD(p,f,k,q){
 p.food=f;
 let msg={type:'s',h:100,f,k,t:'hunting',e:0,u:0,q,b:[]};
 statusEvent(msg);record('observed status',p,{q,t:msg.t,k,f})
}
function tickSkill(){
 if(skill_status.alpha>0&&now-skill_status.timer>2600){
  skill_status.alpha=Math.max(0,skill_status.alpha-.02);
  if(skill_status.alpha<.5)exp_status.title.alpha=Math.min(1,exp_status.title.alpha+.04);
  if(!skill_status.alpha){skill_status.interactive=false;exp_status.title.alpha=1}
 }
}
function notice(x,y,t){
 launchFX('notice',x,y,{start(){this.life=100;let v=this.text(t,{font:'12px Helvetica',fill:0xffffff,stroke:0x222000,strokeThickness:2});v.y-=5;v.x-=v.width/2;v.dy=-.1;v.dx=.01;v.life=100},run(){},
 move(v){if(now-this.timer<12){this.life++;return}this.timer=now;if(this.frame>20)v.alpha-=.03;else v.y-=v.dy}})
}
function pageBag(k){item_page=Math.max(0,Math.min(4,k));refreshBag()}
let pagePrev,pageNext,pageLabel;
function fxState(){let fx=[];effects.process(f=>{let w=f.p[0];fx.push({kind:f.template,anchor:[f.x,f.y],scale:w?[w.scale.x,w.scale.y]:null,frame:f.frame,life:f.life,n:f.p.length,label:w?.text??null,first:w?[w.x,w.y,w.rotation,w.alpha,w.count]:null})});return fx}


// Supplied spell templates, implemented locally with the client's effect update order.
// All times use the simulation clock. Seeded particles replay identically after Reset.
function fxCast(p,i,r,origin,cells,phase='cast',preview=false){
 let {x,y,face}=origin,e=actors.get(p.id),n=r.frames;
 if(!r.fx)return;
 function sendFX(kind,tx,ty,sound,d,fx,sprite){
  record('visual',p,{kind,i,rank:p.lv[i],source:'template',at:[tx,ty],sound,d,sprite});
  if(sound!==-1&&sound!=='blank')record('sound cue',p,{sound});
  if(fx)launchFX(kind,tx,ty,fx,d)
 }
 function rise(kind,at,tint){
  sendFX(kind,at.x,at.y,-1,kind==='buff_up'?tint:1,{
   start(){this.life=40},
   run(){
    if(this.frame>=20)return;
    let v=this.sprite(791);v.scale.x=v.scale.y=.6;v.tint=dice()>.3?tint:0xeeeeff;
    v.y+=16;v.x+=dice()*16-8;v.dy=-dice()*3;v.alpha=.8;v.dx=0;v.life=20
   },
   move(v){v.dy-=.05;v.scale.x-=.02;v.scale.y-=.02;v.alpha-=.04;v.rotation=(v.rotation||0)+.1}
  },791)
 }
 function whirl(sound){
  sendFX('bigwhirl',x,y,sound,1,{
   start(){this.life=i===2?n:20;let v=this.sprite(i===2?r.fx:709);v.scale.x=v.scale.y=5;v.alpha=.2;v.dx=v.dy=.001;v.rotation=0},
   run(){},move(v){v.rotation+=.3}
  },i===2?r.fx:709)
 }
 if(i===0){
  let [tx,ty]=preview?(cells.at(-1)||[x,y]):[p.x,p.y];
  let useActor=r.fx===fxSprites[0],texture=e?.spr?.texture,sx=e?.spr?.scale.x,sy=e?.spr?.scale.y,h=e?.spr?.height||32;
  sendFX('blaze',tx,ty,'dash',[p.id,x,y],{
   start(){
    this.life=n;if(!texture)return;
    this.y-=h/2-16;
    for(let j=1;j<5;j++){
     let v=this.sprite(useActor?0:r.fx);if(useActor){v.texture=texture;v.scale.x=sx;v.scale.y=sy}
     v.alpha=.8-.1*j;v.x+=(x-tx)*32*j/5;v.y+=(y-ty)*32*j/5;v.dx=v.dy=.001
    }
   },run(){},move(v){v.alpha-=.02}
  },useActor?'actor':r.fx);return
 }
 if(i===1){
  let q=on(x,y);
  sendFX('whirl',x,y,'swap',q?.id??null,{
   start(){
    this.life=n;let v=this.sprite(r.fx);v.y+=dice()*8-4;v.x+=dice()*8-4;v.dx=v.dy=.001;
    v.alpha=.7;v.scale.x=v.scale.y=1.2;v.life=300;v.rotation=0
   },run(){},move(v){v.rotation+=.6}
  },r.fx);return
 }
 if(i===2){whirl('swoosh');return}
 if(i===3){
  sendFX('barrier',x,y,'barrier',[p.id,n],{
   start(){
    this.life=n*2;let v=this.sprite(r.fx);v.y+=4;v.dy=0;v.dx=dice()*.2-.1;v.alpha=.3;
    v.scale.x=v.scale.y=2;v.life=n;v.end=now+n*1000
   },run(){},
   move(v){
    if(!e)return;
    if(now-this.timer<12){v.x-=v.dx;v.y-=v.dy;v.life++;this.life++;return}
    this.timer=now;v.alpha=.2+dice()*.2;v.x=e.sx+e.spr.width/2;v.y=e.sy+e.spr.height/2;
    if(now>=v.end)this.life=v.life=0
   }
  },r.fx);return
 }
 if(i===4){
  for(let t of targets(cells))rise('heal_up',t,0x88ff88);
  sendFX('rain',x,y,'rain',1,{
   start(){
    this.life=n;
    for(let j=0;j<6;j++){
     let v=this.sprite(876);v.life=n;v.y+=dice()*64-128;v.x+=dice()*128-64;
     v.dx=dice()-.5;v.dy=dice()-.5;v.scale.x=4;v.scale.y=2;v.cloud=true;v.alpha=.2
    }
   },
   run(){
    let v=this.sprite(r.fx);v.x+=dice()*128-64;v.y+=dice()*128-64;v.scale.y=2;v.rotation=.05;
    v.dy=1;v.alpha=.5;v.dx=dice()-.5;v.life=40
   },move(v){v.alpha-=v.cloud ? .002 : .05}
  },r.fx);return
 }
 if(i===5){
  sendFX('blank',x,y,'myst',face);
  for(let [tx,ty] of cells)sendFX('frost',tx,ty,-1,null,{
   start(){this.life=n},
   run(){
    if(this.frame>=5)return;
    let v=this.sprite(r.fx);v.scale.x=v.scale.y=.4;v.y+=8;v.x+=dice()*16-8;v.dy=.01;v.dx=0;
    v.grow=dice()*.5;v.life=70;v.alpha=.4;v.rotation=dice()-.5
   },
   move(v){if(v.frame>60)return;v.dy-=.001;v.scale.x+=v.grow;v.scale.y+=v.grow;v.grow*=.5;v.alpha-=.01}
  },r.fx);return
 }
 if(i===6){
  if(phase==='resolve'){
   for(let t of targets(cells))if(t.team!==p.team)rise('buff_up',t,4456516);
   whirl('swap');return
  }
  // Intimidate uses the up-facing thrust for every caster direction.
  sendFX('sprite_thrust',x,y,'fireball',[r.fx,0,0,p.id],{
   start(){
    this.life=n;let v=this.sprite(r.fx);v.pivot={x:12,y:12};v.rotation=.8;
    v.dx=.01;v.dy=-2.5;v.life=n;v.count=8;
    v.x=e?e.sx+e.halfx:this.x;v.y=(e?e.sy+e.halfy:this.y)-4
   },run(){},move(v){if(v.count)v.count--;else{v.dx=0;v.dy=.01;v.alpha-=.08}}
  },r.fx);return
 }
 if(i===7){
  for(let [tx,ty] of cells)sendFX('slow_blaze',tx,ty,'blank',face,{
   start(){
    this.life=n;let v=this.base=this.sprite(r.fx);v.scale.y=.4;v.alpha=.9;v.y+=2;v.dx=v.dy=.001;
    v.life=n;v.count=450;v.mode=0;v.end=now+n*1000
   },
   run(){
    if(now-this.timer<12){this.life++;return}this.timer=now;
    let v=this.base;v.alpha-=.003;
    if(!v.mode){v.scale.y+=.015;v.scale.x-=.01;if(v.scale.y>.15)v.mode=1}
    else{v.scale.y-=.015;v.scale.x+=.01;if(v.scale.y<.05)v.mode=0}
    if(this.frame%4===0&&this.life>0){
     let a=this.sprite(478);a.scale.x=a.scale.y=.25;a.rotation=2.7;a.x+=dice()*28-14;a.alpha=v.alpha;
     a.dx=dice()*.5-.25;a.dy=-dice()*2;a.life=this.life;a.ember=true
    }
    if(v.count)v.count--;else v.alpha-=.1;
    if(now>=v.end)this.life=v.life=0
   },move(v){if(v.ember){v.alpha-=.03;if(v.alpha<=0)v.life=0}}
  },r.fx);
  sendFX('blank',x,y,'fireball',face)
 }
}
function takeStatus(p,t){
 let msg={type:'s',h:t.h??100,f:t.f,p:t.m,k:t.k,t:t.k!=null?t.t||'research':undefined,b:t.burden?[{s:1,t:'Burdened'}]:[],e:t.e??92.63492,u:0,q:t.q};
 if(t.s===3)msg.b.push({s:6,t:'Shell 2s'});
 statusEvent(msg);record('observed status',p,msg)
}
function key(k,down){
 const d=keydir[k];
 if(d!==undefined){if(down)keysHeld.add(d);else keysHeld.delete(d);return}
 if(k==='control')keyCtrl.isDown=down;
 if(k===' ')setAction(down);
 if(k==='shift'){keyShift.isDown=down;if(down)keyShift.press()}
 if(!down)return;
 if(k==='tab')keyTab.press();
 if(/^[1-9]$/.test(k))nums[+k-1].press();
 if('qertf'.includes(k)&&k.length===1){let i=order(player()).slice(0,activeSlots(player()))['qertf'.indexOf(k)];if(i!==undefined)act(i)}
}
function blur(){padDir=-1;keysHeld.clear();keyCtrl.isDown=keyShift.isDown=keySpace.isDown=false}
function state(){let e=myself;return {x:e.x,y:e.y,from:[e.fromx,e.fromy],dir:e.dir,sprite:[e.spr.x,e.spr.y],frame:e.frame,foot:e.foot,traveled:e.traveled,pace:e.cur_speed,action:!!action,latched:!!space_toggle,lockOn:player().lockOn??null,buttons:jv.ability.map(b=>[b.ready,b.cdcover.scale.y])}}
function exchangeDrops(next){let prev=loose;loose=next;return prev}
function clearWorld(){loose=[];chatLines=[];conversations.clear();chatScroll=0;reset()}
function chatWheel(x,y,delta){if(!panel&&historyVisible()&&hit(x,y,chatBounds())){scrollChat(-delta);return true}return false}
function edge(g,x,y){let e=get_edge(x,y);if(e&&e!==edges[0][1])drawTexture(g,e,x*32,y*32,32,32)}
function tileAt(g,type,i,x,y){let tx=(type==='item16'?items:tiles)[i%16]?.[Math.floor(i/16)];if(tx)drawTexture(g,tx,x,y,32,32)}
function aimAt(x,y){for(let e of actors.values()){let s=e.spr;if(x>=s.x&&x<s.x+s.width&&y>=s.y&&y<s.y+s.height&&ps.find(q=>q.id===e.id)?.hp)return e.id}}
function hoverAt(x,y){let id=aimAt(x,y);if(mainTarget!==id){actors.get(mainTarget)?.spr.mouseout?.();actors.get(id)?.spr.mouseover?.();mainTarget=id}}
return {finishTransition,beginTransition,drawTransition,exchangeDrops,openPanel,playerPacket,visibleChat:()=>chatLines.filter(visibleMessage),chatCommand,chatWheel,panelName:()=>panel?.name,typing:()=>chatMode,focusChat,cancelChat,dismissPanel,hudShortcut,takeStatus,observedDrop,observedHUD,attackVisual,impact,hitResponse,mystCue,notice,fxState,pageBag,edge,position,assets,reset,clearWorld,icon,mark,getButton,advance,frameTick,press,ack,cameraPos,sync,move,key,blur,world,drawHud,hudDown,hudUp,hudAlt,hudHover,hudDrag,hoverAt,aimAt,setActor,updateBar,refreshBag,state,fxCast,fxText,tileAt,actionPressed:()=>pressed===ph_action,bag:()=>bagOpen,bagPage:()=>item_page+1,held:()=>keysHeld.size>0,actor:id=>actors.get(id)}
})();

let passThrough=null,pending=[],traces=[],simFrame=0,frameStart=0,lastPaint=0,lastTerrain=0,flipTile=false,bagState={},savedBag={},savedSkins={},activeProfile={},testing=false;
