// Dialog theme, geometry and sliders from the supplied original client.
jv.Slider={create:function(e,t){var i=jv.sprite();return t=t||ui_container,i.interactive=!0,i.h=20,i.w=e,i.x=0,i.y=0,i.buttonMode=!0,i.on_move=function(e){this.drag&&(e=e.data.global.x-this.x-this.parent.x-this.knob.w/2,this.parent.parent&&(e-=this.parent.parent.x),e<0?e=0:e>this.w-this.knob.w&&(e=this.w-this.knob.w),this.knob.x=e,this.percent=Math.round(this.knob.x/(this.w-this.knob.w)*100),this.onChange)&&this.onChange()},i.on_up=function(){this.drag=0},i.on_down=function(){this.drag=1},i.on("mouseup",i.on_up),i.on("mouseupoutside",i.on_up),i.on("touchend",i.on_up),i.on("touchendoutside",i.on_up),i.on("mousedown",i.on_down),i.on("touchstart",i.on_down),i.on("mousemove",i.on_move),i.on("touchmove",i.on_move),i.percent=50,i.gfx=new PIXI.Graphics,i.knob=new PIXI.Graphics,i.knob.w=12,i.set_percent=function(e){e<0?e=0:100<e&&(e=100),this.percent=e,this.knob.x=e/100*(this.w-this.knob.w)},i.set_percent(50),i.draw_item=function(){this.gfx.beginFill(jv.color_dark),this.gfx.drawRect(2,this.h/2,this.w-4,3),this.gfx.endFill(),this.knob.beginFill(jv.color_dark,0),this.knob.drawRect(-8,-8,this.knob.w+16,this.h+16),this.knob.endFill(),this.knob.beginFill(jv.color_dark),this.knob.drawRect(0,0,this.knob.w,this.h),this.knob.beginFill(jv.color_bright),this.knob.drawRect(2,2,this.knob.w-4,this.h-4),this.knob.beginFill(jv.color_medium),this.knob.drawRect(2,4,this.knob.w-4,this.h-6),this.knob.endFill()},i.draw_item(),i.addChild(i.gfx),i.addChild(i.knob),t.addChild(i),i}};
jv.Dialog={list:[],create:function(e,t,i){var o=jv.sprite();return o.w=e,o.h=t,i||((i=ui_container).w=jv.game_width),jv.theme(o,e,t,.9),jv.Dialog.list.push(o),(jv.dialog_construction=o).visible=!1,o.show=function(){for(var e in jv.Dialog.list){if(jv.Dialog.list[e].visible&&jv.Dialog.list[e].modal)return;jv.Dialog.list[e].visible=!1}this.visible=!0,this.on_open&&this.on_open()},o.hide=function(){this.visible=!1},o.center=function(){jv.center(this)},o.middle=function(){jv.middle(this)},o.left=function(e){jv.left(this,e)},o.right=function(e){jv.right(this,e)},o.top=function(e){jv.top(this,e)},o.bottom=function(e){jv.bottom(this,e)},o.add=function(e){e.parent!==this&&this.addChild(e),e.w=e.w||e.width,e.h=e.h||e.height,e.center=this.center,e.middle=this.middle,e.left=this.left,e.right=this.right,e.top=this.top,e.bottom=this.bottom},i.addChild(o),o.center(),o.middle(),o}},jv.center=function(e,t){t=t||e.parent||ui_container,e.x=(t.w||t.width)/2-(e.w||e.width)/2},jv.middle=function(e,t){t=t||e.parent||ui_container,e.y=(t.h||t.height)/2-(e.h||e.height)/2},jv.left=function(e,t,i){i=i||e.parent||ui_container,e.x=t},jv.right=function(e,t,i){i=i||e.parent||ui_container,e.x=(i.w||i.width)-(e.w||e.width)-t},jv.top=function(e,t,i){i=i||e.parent||ui_container,e.y=t},jv.bottom=function(e,t,i){i=i||e.parent||ui_container,e.y=(i.h||i.height)-(e.h||e.height)-t};
jv.theme=function(e,t,i,o){var n,a,r,s;for(e.background=new PIXI.Graphics,e.background.beginFill(jv.color_base,o||1),e.background.drawRect(0,0,t,i),n=0;n<t;n+=16)for(a=0;a<i;a+=16)Math.random()*i<=a&&(1.7<2*Math.random()?e.background.beginFill(jv.color_bright,.12):e.background.beginFill(jv.color_dark,.4),t<n+(s=16)&&(s=t-n),i<a+(r=16)&&(r=i-a),e.background.drawRect(n,a,s,r));e.frame=new PIXI.Graphics,e.frame.beginFill(16777215,.4),e.frame.drawRect(0,0,t-4,4),e.frame.beginFill(jv.color_dark,.5),e.frame.drawRect(0,0,4,i-4),e.frame.beginFill(16777215,.2),e.frame.drawRect(t-4,0,4,i),e.frame.beginFill(jv.color_dark,.6),e.frame.drawRect(0,i-4,t,4),e.frame.lineStyle(2,jv.color_dark),e.frame.drawRect(1,1,t-2,i-2),e.background.cacheAsBitmap=!0,e.frame.cacheAsBitmap=!0,e.addChild(e.background),e.addChild(e.frame)};

let panel=null;
const panelHitGuard={do_click(){}},statOrder=['level','hp','attack','defense','speed','crit_chance','exp_bonus','myst_bonus','exp_to_level','myst_refund','daily_bonus','weight','time_alive','steps','angel_dust','dust_earned','traits'];
const toTitle=n=>n[0].toUpperCase()+n.slice(1).replaceAll('_',' ');
const pct=n=>n+'%';
const preferences={sound:50,music:40,inventory:true,action:true,pad:true,pinned:false,opacity:55,width:276,font:12,fps:false,ping:false};
const prefKey='client-lab.interface.v2';
function readPrefs(){
 try{
  let saved=JSON.parse(globalThis.localStorage?.getItem(prefKey)||'{}');
  for(let k in preferences)if(typeof saved[k]===typeof preferences[k]&&(typeof saved[k]==='boolean'||Number.isFinite(saved[k])&&saved[k]>=0&&saved[k]<=(k==='width'?346:k==='font'?16:100)))preferences[k]=saved[k];
 }catch{}
}
function savePrefs(){try{globalThis.localStorage?.setItem(prefKey,JSON.stringify(preferences))}catch{}}
readPrefs();
function roman(n){
 let t='';for(let [x,c] of [[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']])while(n>=x){t+=c;n-=x}return t
}
function statSnapshot(p){
 const b=p.build||newBuild(false),a=p.build?statsFor(p):derived(b);
 const weight=bagFor(p).reduce((s,o)=>s+(o?(gearBySprite.get(o.spr)?.weight??playerData.tools.find(t=>t.client?.sprite===o.spr)?.weight??0)*o.qty:0),0);
 const refund=progression.reduce((v,u)=>v+(u.ranks[b.ranks[u.name]-1]?.cumulative_myst||0),0);
 const t=Math.floor(clock/60000);
 return {level:String(b.level),attack:p.atk,defense:p.def,hp:p.hp+'/'+p.max,speed:Math.min(1750,2000-stepDuration(p)),crit_chance:pct(a.crit),
  traits:b.traits.join(',').toLowerCase(),exp_to_level:Math.ceil((200+400*b.level)*(1-(p.exp||0)/100)),time_alive:Math.floor(t/60)+' hrs '+t%60+' mins',
  angel_dust:b.dust,dust_earned:b.earned,myst_refund:Math.floor(refund*b.ranks['Lasting Legacy']/10),weight:weight+'/'+a.capacity,steps:b.steps,exp_bonus:pct(Math.round(experienceYield(100,a.exp,b.serenity)-100)),myst_bonus:pct(a.myst+(b.logicMyst&&clock<86400000?a.skills.Logic*.25:0)),daily_bonus:pct(b.daily)}
}
function upgradesFor(p){
 return upgradeSchema.map(({n,s,d,u})=>{
  const rank=p.build?.ranks[u.name]||0,row=u.ranks[rank],c=row?.myst??null;
  return {n,s,d,t:u.name,c,l:rank+1,a:!!p.build&&c!=null&&c<=p.myst,max:u.rank_cap!=null&&rank>=u.rank_cap}
 })
}
function playerPacket(type,p=player()){
 const b=p.build||newBuild(false),a=p.build?statsFor(p):derived(b);
 if(type==='stat')return {type,obj:statSnapshot(p)};
 if(type==='skill'){
  const obj={};
  for(let key of jobNames){
   const blue=b.stars[key]||0,base=Math.min(100,b.skills[key]+blue*10);
   obj[key.toLowerCase()]=[blue,Math.min(base,a.cap),a.skills[key],a.skills[key]]
  }
  return {type,obj,tier:a.cap/10}
 }
 if(type==='upg')return {type,obj:upgradesFor(p)};
 if(type==='quest')return {type,obj:{hunting:{name:'Skilled Hunter',desc:'Defeat a Creeper 5 times.',prog:b.hunt+'/5'}}};
 if(type==='reinc'){
  let top=jobNames.slice().sort((x,y)=>b.skills[y]-b.skills[x]||(b.stars[x]||0)-(b.stars[y]||0))[0];
  return {type,obj:{req:a.limit,skill:top.toLowerCase(),myst:5,exp:5,able:+(!!p.build&&b.level>=a.limit&&p.hp>0),
   desc:'Be born anew with a permanent blue star in your top skill! That is 10 skill levels you can never lose and will not count towards your player level. You will start over with new traits and your level, skills, upgrades and myst reset. Your items and everything else will remain. Your level cap will increase by 1 and you will permanently get an experience and myst boost.'}}
 }
 if(type==='commands')return {type:'fx',tpl:'command_info',d:[]};
 return {type}
}
function dismissPanel(){panel=null;jv.Dialog.list.length=0}
function dialog(name,w,h,title,close=true){
 dismissPanel();
 const layer=new Node2();layer.w=740;layer.h=416;
 const root=jv.Dialog.create(w,h,layer);root.show();
 panel={name,root,parts:[],layer};
 if(title)label(title,w/2,8,12,0xeeeeee,'center',4);
 if(close)button('X',w-32,8,24,dismissPanel);
 return root
}
function label(value,x,y,size=10,fill=0xeeeeee,align='left',stroke=1){
 const tag=jv.text(String(value),{fill,font:size+'px Verdana',stroke:0x444444,strokeThickness:stroke});
 tag.x=x-(align==='center'?tag.width/2:align==='right'?tag.width:0);tag.y=y;
 panel.root.addChild(tag);return tag
}
function wrapLines(value,width,size){
 tmp.font=size+'px Verdana,Arial,sans-serif';
 let lines=[];
 for(const text of String(value).split('\n')){
  let s='';
  for(const w of text.split(' ')){
   if(s&&tmp.measureText(s+' '+w).width>width){lines.push(s);s=''}
   if(s)s+=' ';
   for(const c of w){if(s&&tmp.measureText(s+c).width>width){lines.push(s);s=''}s+=c}
  }
  lines.push(s)
 }
 return lines
}
function paragraph(value,x,y,width,size=10,fill=0xb3cccc){
 return label(wrapLines(value,width,size).join('\n'),x,y,size,fill,'left',2)
}
function button(title,x,y,w,click,h=26,size=12,enabled=true){
 const o=jv.Button.create(x,y,w,title,panel.root,h,size);
 o.on_click=click;if(!enabled)o.enable(0);panel.parts.push(o);return o
}
function slider(x,y,w,value,change){
 const v=jv.Slider.create(w,panel.root);v.x=x;v.y=y;v.set_percent(value);
 v.onChange=()=>{change(v.percent);savePrefs()};
 v.slide=px=>{v.set_percent(Math.round((px-panel.root.x-x-6)*100/(w-12)));v.onChange()};
 panel.parts.push(v);return v
}
function panelHit(x,y){
 if(!panel)return;
 const d=panel.root;
 const v=panel.parts.find(o=>o.visible&&hit(x-d.x,y-d.y,o));
 if(v)return v;
 return hit(x,y,d)?panelHitGuard:null
}
function openPanel(type,packet=playerPacket(type),page=0,selected=''){
 blur();cancelChat();bagOpen=false;refreshBag();
 const p=player(),obj=packet.obj;
 if(page===0&&!selected)record('ui',p,{packet:structuredClone(packet)});
 if(type==='stat'){
  dialog(type,318,270,'Character Stats');
  statOrder.forEach((key,i)=>{
   let x=i%2?238:88,y=40+16*Math.floor(i/2);
   label(toTitle(key)+': ',x,y,10,0xeeeeee,'right');
   const val=obj[key]??'';
   if(key==='traits')label(wrapLines(val,202,10).join('\n'),x+2,y,10,0x00eeee);
   else label(val,x+2,y,10,0x00eeee)
  });
  const targets=['skill','upg','reinc','commands','quest','appearance'];
  ['Skills','Upgrades','Reincarnate','Commands','Quests','Appearance'].forEach((t,i)=>button(t,[10,111,212][i%3],i<3?206:236,96,()=>openPanel(targets[i])))
 }else if(type==='skill'){
  dialog(type,320,250,'Character Skills');
  const list=Object.keys(obj).sort((a,b)=>obj[b][2]-obj[a][2]);
  list.slice(page*10,page*10+10).forEach((n,i)=>{
   const [blue,base,value,total]=obj[n],count=Math.floor(total/10),y=40+16*i;
   label(toTitle(n)+': '+(blue>=packet.tier?10*blue:value)+(value!==base?' (+'+(value-base)+')':''),20,y);
   for(let j=0;j<Math.max(count,packet.tier);j++){
    const star=jv.sprite('data/misc/star.png');star.x=148+16*j;star.y=y;
    star.tint=j>=count?0x333366:j<blue?0x00aaff:0xffff22;star.alpha=j>=count?.8:j>=packet.tier?.4:1;panel.root.addChild(star)
   }
  });
  if(page>0)button('Prev',36,208,40,()=>openPanel(type,packet,page-1));
  if(list.length>(page+1)*10)button('Next',244,208,40,()=>openPanel(type,packet,page+1))
 }else if(type==='upg'){
  dialog(type,320,280,'Myst Upgrades');
  const pick=obj.find(x=>x.n===selected);
  obj.slice(8*page,8*page+8).forEach((v,i)=>{
   let b=button(v.t+' '+roman(v.max?v.l-1:v.l),i%2?164:16,48+32*Math.floor(i/2),140,()=>openPanel(type,packet,page,v.n),26,11);
   const icon=jv.sprite(items[v.s%16][Math.floor(v.s/16)]);
   icon.scale.x=icon.scale.y=.5;icon.x=4;icon.y=6;b.addChild(icon);
   if(b.title.x<20){b.title.scale.x=Math.min(1,116/b.title.width);b.title.x=20}
  });
  button('Prev',16,178,40,()=>openPanel(type,packet,page-1),26,12,page>0);
  button('Next',264,178,40,()=>openPanel(type,packet,page+1),26,12,obj.length>(page+1)*8);
  paragraph(pick?pick.t+' '+roman(pick.max?pick.l-1:pick.l)+': '+pick.d:'Select an upgrade above to read more about it.',16,216,190);
  if(pick)label(pick.max?'Max':pick.c==null?'Cost: ?':'Cost: '+pick.c,218,216,10,0xffffbb);
  button('Buy Upgrade',214,238,90,()=>{
   const r=upgradesFor(p).find(x=>x.n===selected);
   if(!r?.a||r.l!==pick.l||r.c!==pick.c)return;
   p.myst-=r.c;p.build.ranks[r.t]++;recalc(p);refresh();
   record('upgrade',p,{upgrade:r.n,rank:r.l,cost:r.c});
   openPanel(type,playerPacket(type),page,selected)
  },26,12,!!pick?.a)
 }else if(type==='quest'){
  dialog(type,320,260,'Current Quests');
  const q=obj.hunting;if(q){label(q.name+' ['+q.prog+']',32,36,12,0xeeeebb);paragraph(q.desc,32,56,260,11)}
 }else if(type==='reinc'){
  dialog(type,320,220,'Reincarnation');paragraph(obj.desc,20,44,280);
  label('Exp: +'+obj.exp+'%  Myst: +'+obj.myst+'%  Top skill: '+toTitle(obj.skill),36,154,10,0xccffff);
  button(obj.able?'My Body Is Ready':'Level '+obj.req+' Required',90,178,140,()=>{
   if(!playerPacket('reinc').obj.able)return;
   const old=p.build,n=jobNames.find(k=>k.toLowerCase()===obj.skill),refund=statSnapshot(p).myst_refund;
   const b=newBuild(false);b.stars={...old.stars};b.stars[n]=Math.min(10,(b.stars[n]||0)+1);b.lives=old.lives+1;
   b.gear=old.gear;b.dust=old.dust+old.earned;
   const pool=playerData.traits.map(t=>t.name);
   for(const t of playerData.angel_dust)if(t.required_dust<=b.dust)b.traits.push(...pool.splice(Math.floor(battleRoll()*pool.length),1));
   p.build=b;p.myst=Math.min(99999999,refund);p.lv=[0,0,1,0,0,0,0,0,1];p.cd.fill(0);p.caraway=p.poisonUntil=p.slow=p.shell=p.wind=p.mute=0;p.exp=0;
   recalc(p,true);record('reincarnate',p,{skill:n,refund:p.myst});reset();spellCards();roster();refresh()
  },26,12,!!obj.able)
 }else if(type==='commands')showCommands(packet.d);
 else if(type==='appearance')appearancePanel();
 else if(type==='menu')menuPanel();
 else if(type==='interface')interfacePanel();
 else if(type==='quit'){
  dialog(type,170,70,'Do you want to log out?',false);
  button('Yes',32,32,34,()=>{dismissPanel();play(false);if(gameView)changeView(false)});
  button('No',104,32,34,dismissPanel)
 }else if(type==='help'||type==='credits'){
  dialog(type,320,170,toTitle(type));
  paragraph(type==='help'?'Move with WASD or the arrow keys. Hold Space to attack. Tab opens your inventory. Use Q E R T F for abilities. Enter opens chat. Click the channel icon to change chat. Use /swap 1 7 to move another spell to Q.':'Mystera Legacy\nGame, artwork and client by the Mystera Legacy creators.\n\nCombat model and interface adapted for Mystera Lab.',22,43,265,12)
 }
}
function menuPanel(){
 dialog('menu',200,310,'Menu');
 for(const [k,name,y] of [['sound','Sound Volume',42],['music','Music Volume',90]]){
  label(name,100,y,10,0xffffff,'center',2);slider(50,y+16,100,preferences[k],v=>preferences[k]=v)
 }
 button('Help',50,138,100,()=>openPanel('help'));
 button('Credits',50,170,100,()=>openPanel('credits'));
 const full=button('Fullscreen: Off',50,202,100,toggleFullscreen);
 panel.update=()=>{let t='Fullscreen: '+(document.fullscreenElement||tabFull?'On':'Off');if(full.title.text!==t)full.set_text(t)};
 button('Interface',50,234,100,()=>openPanel('interface'));
 button('Log Out',50,266,100,()=>openPanel('quit'))
}
function togglePref(k){
 if(k==='quick')$('quick').checked=!$('quick').checked;
 else preferences[k]=!preferences[k];
 if(k==='pad')padDir=-1;
 savePrefs()
}
function interfacePanel(){
 dialog('interface',360,300,'Interface Options');
 for(let [n,k,x,y] of [['Inventory Buttons','inventory',16,40],['Chat Window','pinned',16,70],['D-Pad','pad',16,100],['Quick Buttons','quick',184,40],['Action Button','action',184,70]])
  button('Toggle '+n,x,y,160,()=>togglePref(k));
 for(let [n,k,y] of [['Chat Opacity','opacity',130],['Chat Width','width',180],['Font Size','font',230]]){
  label(n,180,y,12,0xeeeeee,'center');
  const v=preferences[k];
  slider(120,y+20,120,k==='width'?(v/3.46-30)/.7:k==='font'?(v-9)/.07:v,
   pct=>preferences[k]=k==='width'?Math.floor(346*(30+.7*pct)/100):k==='font'?9+.07*pct:pct)
 }
}


function appearancePanel(){
 const p=player(),draft={...skins[p.id],suit:''};
 draft.clothColor??=draft.tint?col(p):'#dddddd';draft.nameColor??=channelColor[1];draft.tint=false;
 draft.eyeColor??='#93bcff';draft.hairColor??='#2d2b29';
 const root=dialog('appearance',300,300,'Character Appearance');
 const poses=[3,2,0].map((face,i)=>{
  let doll=jv.sprite();doll.x=25+45*i;doll.y=30;doll.scale.x=doll.scale.y=2;root.addChild(doll);return {doll,face}
 });
 panel.update=()=>{let frame=[0,1,2,1][Math.floor(performance.now()/200)%4];for(const {doll,face} of poses)doll.texture=sheet(p,draft)[frame][face]};
 for(const [k,name,x,y,max] of [['body','Choose Body',185,50,9],['hair','Hair Style',40,120,22],['coat','Clothing Style',40,184,16]]){
  label(name,x+30,y-(k==='body'?18:24),12,0xeeeeee,'center');
  const val=()=>parseInt(draft[k]?.slice(1))||1;
  let v=label(val(),x+29,y+6,12);
  function shift(n){let a=(val()-1+n+max)%max+1;draft[k]=k==='body'?'b'+a:(k==='hair'?'h':'c')+a+'_a';v.text=String(a)}
  button('<',x,y,24,()=>shift(-1));button('>',x+48,y,24,()=>shift(1))
 }
 for(let [k,name,x,y,palette] of [['hairColor','Hair Color',150,120,[6504471,2960169,16772694]],['clothColor','Clothing Color',150,184,[14540253,4958277,7059967]],['eyeColor','Eye Color',20,248,[9682175,11700288,8843904]],['nameColor','Name Color',174,248,[]]]){
  label(name,x+(palette.length?52:12),y-24,12,0xeeeeee,'center');
  const indicators=[];
  function reflect(){for(let [m,color] of indicators){m.clear();m.beginFill(color??parseInt(draft[k].slice(1),16));m.drawRect(0,0,16,16);m.endFill();m.alpha=color==null||rgb(color)===draft[k]?1:.64}}
  for(const [j,color] of [...palette,null].entries()){
   const o=button('',x+30*j,y,24,()=>{
    if(color!=null){draft[k]=rgb(color);reflect();return}
    const field=$('lookColor');field.value=draft[k];field.oninput=()=>{draft[k]=field.value;reflect()};field.click()
   });
   const m=new Graphics();
   m.x=4;m.y=5;o.addChild(m);indicators.push([m,color]);
   if(color==null){const a=jv.sprite('data/misc/color.png');a.x=4;a.y=5;a.scale.x=16/a.width;a.scale.y=16/a.height;o.addChild(a)}
  }
  reflect()
 }
 button('Apply',239,262,49,()=>{
  const number=k=>parseInt(draft[k].slice(1))||1,color=k=>parseInt(draft[k].slice(1),16);
  const packet={type:'plr_tpl',id:p.id,l:p.level||1,n:p.name,t:p.tribe||'',pr:0,s:-1,b:number('body'),c:number('coat'),h:number('hair'),cc:color('clothColor'),hc:color('hairColor'),ec:color('eyeColor'),p:color('nameColor')};
  record('appearance',p,{packet});skins[p.id]=draft;
  dismissPanel();populate();mark(p.lockOn);roster();saveRoster('skin',p)
 });
 button('Costume Shop',38,310,100,()=>{dismissPanel();$('artBtn').click()});
 button('Get Diamonds',162,310,100,()=>chatNotice('Purchases are unavailable in Mystera Lab.'))
}
function showCommands(extra=[]){
 dialog('commands',360,260,'Command Shortcuts');
 const list=[['PvP Damage','pvp'],['Friend List','friend'],['Ignore List','ignorelist'],["Who's Online",'who'],['Toggle BChat','bchat'],['Myst Cost','mystcost'],['Unstuck','unstuck'],['Allow','allow'],['Ping','ping'],['FPS','showfps']];
 list.forEach(([t,c],i)=>button(t,i===9?292:20+(i%3)*110,36+Math.floor(Math.min(8,i)/3)*28,i>=8?48:100,()=>{if(i<7)dismissPanel();chatCommand('/'+c)}));
 let names=[...new Set(chatLines.slice().reverse().filter(m=>m.from&&visibleMessage(m)).map(m=>m.from))].slice(0,5);
 for(let n of extra)if(!names.includes(n))names.splice(Math.min(names.length,3),0,n);
 names.slice(0,5).forEach((n,i)=>{
  const y=132+24*i;label(n,20,y+3,12);
  for(let [k,t] of ['Ignore','Report','Whisper'].entries())button(t,140+68*k,y,62,()=>{
   dismissPanel();if(k===2)focusChat('/t '+n+' ');else chatCommand((k?'/report ':'/ignore ')+n)
  },20)
 })
}
function drawPanel(g){
 if(panel){panel.update?.();paintNode(g,panel.layer)}
}
