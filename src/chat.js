
// The text input mirrors the canvas. A native input keeps IME, clipboard,
// caret movement and touch keyboards while the captured frame includes text.
const talk=$('talkInput'),conversations=new Map();
let chatScroll=0,chatMode=false,chatDrag=null,historyIndex=0;
function chatFor(id=chosen){
 if(!conversations.has(id))conversations.set(id,{ignored:new Set(),friends:new Set(),lastTell:'',broadcast:true,history:[]});
 return conversations.get(id)
}
function visibleMessage(m){
 const prefs=chatFor();
 return (!m.audience||m.audience.includes(chosen))&&!prefs.ignored.has(m.from)&&(!m.broadcast||prefs.broadcast)
}
const channelText=['Chat..','Global chat..','Tribe chat..','Party chat..','Tell..'];
const channelPrefix=['','/b ','/tc ','/p ','/t '];
const channelColor=['#ffffff','#cc44bb','#ee941e','#00ccee','#189918'];
const chatBox={x:34,y:10,w:180,h:24,do_click:()=>focusChat()};
const mystBox={x:482,y:0,w:101,h:30,do_click:()=>openPanel('upg')};
function chatNotice(text,color='#d0d5de',from='',audience=null){
 const match=String(text).match(/color:#([0-9a-f]{6})/i);
 const line=from?text:String(text).replace(/<br>/gi,'\n').replace(/<[^>]+>/g,'').replaceAll('&amp;','&').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"');
 chatLines.push({line,from,color:match&&!from?'#'+match[1]:color,at:simFrame,audience});
 if(chatLines.length>500)chatLines.shift()
}
function focusChat(value){
 dismissPanel();blur();input_field.hasFocus=true;chatMode=true;
 const {lastTell,history}=chatFor();historyIndex=history.length;
 talk.value=value??(channel===4&&lastTell?lastTell+' ':'');talk.tabIndex=0;
 talk.focus?.({preventScroll:true});talk.setSelectionRange?.(talk.value.length,talk.value.length)
}
function cancelChat(){
 chatMode=false;input_field.hasFocus=false;talk.value='';talk.tabIndex=-1;talk.blur?.()
}
talk.onblur=()=>{chatMode=false;input_field.hasFocus=false};
talk.onkeydown=e=>{
 e.stopPropagation?.();if(e.isComposing)return;
 const chatHistory=chatFor().history;
 if(e.key==='Escape'){e.preventDefault();cancelChat();focusArena()}
 if(e.key==='Enter'){
  e.preventDefault();let value=talk.value.trim();cancelChat();focusArena();
  if(value){chatHistory.push(value);if(chatHistory.length>100)chatHistory.shift();chatCommand(value.startsWith('/')?value:channelPrefix[channel]+value)}
 }
 if(['ArrowUp','ArrowDown'].includes(e.key)){
  e.preventDefault();historyIndex=Math.max(0,Math.min(chatHistory.length,historyIndex+(e.key==='ArrowUp'?-1:1)));talk.value=chatHistory[historyIndex]||''
 }
};
function chatCommand(value){
 const prefs=chatFor(),{ignored,friends}=prefs;
 const p=player(),[cmd,...args]=value.split(/\s+/),arg=args[0],k=cmd.toLowerCase();
 record('chat',p,{packet:{type:'chat',data:value}});
 const tell=t=>chatNotice(t,'#b1e6ce','',[p.id]);
 const name=ps.find(q=>q.name.toLowerCase()===arg?.toLowerCase())?.name||arg;
 const set=(bag,word)=>{if(!name)return tell(word+': '+([...bag].join(', ')||'None'));bag.has(name)?bag.delete(name):bag.add(name);tell(word+': '+([...bag].join(', ')||'None'))};
 if(k==='/pvp'){
  if(!p.build)return tell('PvP settings are fixed for this example.');
  p.build.pvp=!p.build.pvp;tell('PvP damage is '+(p.build.pvp?'on.':'off.'));return
 }
 if(k==='/travel'){const error=travelCommand(args.join(' '));if(error)tell(error);return}
 if(k==='/who')return tell(ps.map(q=>q.name).join(', '));
 if(k==='/friend')return set(friends,'Friends');
 if(k==='/ignore')return set(ignored,'Ignored');
 if(k==='/ignorelist')return tell('Ignored: '+([...ignored].join(', ')||'None'));
 if(k==='/report')return tell('Reports are disabled in Mystera Lab.');
 if(k==='/bchat'){prefs.broadcast=!prefs.broadcast;return tell('Broadcast chat '+(prefs.broadcast?'on.':'off.'))}
 if(k==='/mystcost')return tell(order(p).map(i=>spells[i][0]+' '+rule(p,i).cost).join(' · '));
 if(k==='/allow')return tell('Allowed: '+(ps.filter(q=>q.team===p.team&&q!==p).map(q=>q.name).join(', ')||'None'));
 if(k==='/unstuck'){p.unstuckAt=clock+600000;return tell('Unstuck in 10 minutes.')}
 if(k==='/quit')return openPanel('quit');
 if(k==='/commands')return openPanel('commands');
 if(k==='/swap'){
  const a=Number(args[0])-1,b=Number(args[1]||1)-1,slots=order(p);
  if(slots[a]==null||slots[b]==null)return tell('Usage: /swap 1 2');
  let i=p.order.indexOf(slots[a]),j=p.order.indexOf(slots[b]);
  [p.order[i],p.order[j]]=[p.order[j],p.order[i]];loadButtons(p);jv.ability=abilityBank.get(p.id).btns;spellCards();refresh();return
 }
 const toggles={'/chat':'pinned','/dpad':'pad','/quick':'quick','/inv':'inventory','/action':'action','/fps':'fps','/showfps':'fps','/ping':'ping','/showping':'ping'};
 if(toggles[k]){togglePref(toggles[k]);return}
 if(['/fontsize','/chatwidth','/chatopacity'].includes(k)&&Number.isFinite(+arg)){
  let n=Math.max(0,Math.min(100,+arg));
  if(k==='/fontsize')preferences.font=Math.max(9,Math.min(16,n));
  if(k==='/chatwidth')preferences.width=Math.floor(346*Math.max(30,n)/100);
  if(k==='/chatopacity')preferences.opacity=n;savePrefs();return
 }
 let mode=cmd.startsWith('/')?['','/b','/tc','/p','/t'].indexOf(k):0;
 if(mode<0)return tell('Unknown command.');
 if(mode===1&&!prefs.broadcast)return;
 const msg=mode===0?value:args.slice(mode===4?1:0).join(' ');
 if(mode===4){
  if(!name)return;
  const who=ps.find(q=>q.name===name),suffix=':'+(msg?' '+msg:'');
  chatNotice('To '+name+suffix,channelColor[4],p.name,[p.id]);
  if(!who)return chatNotice('No such player online.','#ffffff','',[p.id]);
  prefs.lastTell=who.name;
  if(who!==p&&!chatFor(who.id).ignored.has(p.name)){
   chatFor(who.id).lastTell=p.name;
   chatNotice('From '+p.name+suffix,channelColor[4],p.name,[who.id])
  }
  return
 }
 if(!msg)return;
 let audience=null;
 if(mode===2)audience=ps.filter(q=>p.tribe?q.tribe===p.tribe:!q.tribe&&q.team===p.team).map(q=>q.id);
 if(mode===3){
  if(!p.party)return chatNotice("You aren't in a party!",channelColor[3],'',[p.id]);
  audience=ps.filter(q=>q.party===p.party).map(q=>q.id)
 }
 const color=mode===1?skins[p.id]?.nameColor||channelColor[1]:channelColor[mode];
 chatNotice(p.name+': '+msg,color,p.name,audience);
 chatLines.at(-1).broadcast=mode===1
}
function chatBounds(){return {x:0,y:40,w:preferences.width,h:preferences.pad?210:377}}
function historyVisible(){return preferences.pinned||chatMode||chatScroll>0}
function scrollChat(delta){chatScroll=Math.min(chatLines.length*500,Math.max(0,chatScroll+delta))}
function drawChat(g){
 const active=historyVisible(),box=chatBounds(),h=active?box.h:210,w=box.w,size=preferences.font;
 g.save();g.textBaseline='top';g.textAlign='left';g.font='12px Verdana';
 g.globalAlpha=.6;g.drawImage(art['chat_'+channels[channel]],14,14,16,16);
 g.globalAlpha=.4;g.fillStyle=rgb(jv.color_dark);g.strokeStyle='#77777788';g.lineWidth=2;g.beginPath();g.roundRect?.(34,10,180,24,4);g.fill();g.stroke();
 g.save();g.beginPath();g.rect(35,10,178,24);g.clip();
 g.globalAlpha=chatMode?1:.8;g.fillStyle=chatMode?'#fff':'#aaa';
 const value=chatMode?talk.value:channelText[channel],pos=talk.selectionStart??value.length;
 const cursor=g.measureText(value.slice(0,pos)).width,offset=Math.max(0,cursor-169);
 g.fillText(value,(chatMode?36:38)-offset,14);
 if(chatMode&&Math.floor(performance.now()/450)%2===0)g.fillText('|',36+cursor-offset,13);
 g.restore();
 if(active){g.globalAlpha=preferences.opacity/100;rect(g,'#181f1c',0,40,w,h);g.strokeStyle=rgb(jv.color_base);g.strokeRect(0,40,w,h)}
 g.beginPath();g.rect(0,40,w,h);g.clip();
 const lines=[],lh=size+8;
 for(let m of chatLines.slice(active?0:-20)){
  if(!visibleMessage(m))continue;
  const alpha=active?1:Math.min(1,1-(simFrame-m.at-600)*.02);if(alpha<=0)continue;
  const cacheKey=w+'-'+size;
  if(m.key!==cacheKey){m.rows=wrapLines(m.line,w-10,size);m.key=cacheKey}
  for(let l of m.rows)lines.push([l,m.color,alpha])
 }
 let extent=Math.max(0,lines.length*lh-h+8);chatScroll=Math.min(extent,chatScroll);
 let y=44-extent+chatScroll;
 g.font=size+'px Verdana,Arial,sans-serif';g.lineJoin='round';g.lineWidth=active?4:5;
 for(let [line,color,alpha] of lines){
  if(y+lh>40&&y<40+h){
   // PIXI multiplies the white-to-gray text gradient and stroke by the channel tint.
   const tint=parseInt(color.slice(1),16),shade=q=>'rgb('+[16,8,0].map(k=>Math.round((tint>>k&255)*q)).join(',')+')';
   const ink=g.createLinearGradient(0,y,0,y+size+4);
   ink.addColorStop(0,shade(1));ink.addColorStop(.5,shade(221/255));ink.addColorStop(1,shade(170/255));
   g.globalAlpha=alpha;g.fillStyle=ink;g.strokeStyle=shade(active?34/255:51/255);
   g.strokeText(line,6,y);g.fillText(line,6,y)
  }
  y+=lh
 }
 if(chatScroll>0){g.globalAlpha=.9;g.fillStyle='#4449';g.strokeStyle='#bbb';g.lineWidth=2;g.beginPath();g.moveTo(w/2-30,40+h-35);g.lineTo(w/2+30,40+h-35);g.lineTo(w/2,40+h-5);g.closePath();g.fill();g.stroke()}
 g.restore()
}
const historyHit={on_up:()=>{chatDrag=null},do_click:()=>{chatDrag=null}};
// The supplied sprite atlas is missing its .fnt metrics. Use its glyph
// bounds and estimated advances for 24px map names and 20px currency.
const glyphs=[[243,335,25,30],[244,222,19,34],[249,258,28,34],[266,175,27,41],[267,108,31,40],[273,54,33,43],[249,294,28,39],[281,2,26,41],[253,429,26,39],[253,470,25,40],[181,402,36,37]];
const glyphLetters=[
 [34,428,47,50],[59,354,39,50],[66,298,35,51],[81,73,45,50],[106,2,33,54],[91,125,32,51],[94,178,42,51],
 [95,231,46,52],[125,125,21,50],[83,406,30,67,16],[138,177,45,51],[100,351,37,51],[103,285,52,52],[143,230,46,51],
 [128,58,47,52],[141,2,39,50],[148,112,67,62,11],[185,176,42,51],[177,54,36,51],[115,404,46,51],[182,2,46,50],
 [115,457,49,51],[215,54,56,52],[230,2,49,50],[139,339,44,50],[157,283,45,50],
 [2,2,30,33],[2,37,29,51],[2,90,23,34],[2,126,33,51],[27,90,23,33],[33,37,26,51],[2,179,32,45,12],
 [2,226,31,53],[2,281,19,43],[2,326,17,57,14],[2,385,26,51],[21,326,19,51],[34,2,40,33],[23,281,29,33],
 [35,226,27,34],[2,438,30,48,15],[30,379,27,47,14],[36,179,22,33],[37,125,23,33],[42,316,22,36],[52,90,27,33],
 [61,37,32,34],[54,262,39,34],[60,160,29,40,4],[64,202,28,47,14],[76,2,28,33]
];
function drawPlaceName(g,name,alpha){
 g.save();g.globalAlpha=alpha;
 const letters=[...name].map(c=>glyphLetters['ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'.indexOf(c)]);
 if(letters.some((t,i)=>!t&&name[i]!==' ')){
  g.textAlign='center';g.textBaseline='top';g.font='20px Georgia';g.fillStyle='white';g.strokeStyle='#222';g.lineWidth=4;
  g.strokeText(name,378,318);g.fillText(name,378,318)
 }else{
  const width=t=>t?Math.round(t[2]*.4):7;
  let x=Math.floor(378-letters.reduce((w,t)=>w+width(t),0)/2);
  for(const t of letters){
   if(t){
    const [u,v,w,h,descent=0]=t;
    g.drawImage(art.mapfont,u,v,w,h,x,340-Math.round((h-descent)*.4),width(t),Math.round(h*.4))
   }
   x+=width(t)
  }
 }
 g.restore()
}
function drawMyst(g){
 const v=jv.upgrade_number??0,old=jv.upgrade_current??v,delta=v-old;
 // Large upgrades can cost millions. Finish the counter within one second.
 if(jv.lastBalance!==v){
  jv.gainText=delta>0?'+'+delta:'';jv.gainUntil=delta>0?clock+2400:0;
  jv.lastBalance=v;jv.countStep=Math.ceil(Math.abs(delta)/30)
 }
 const stride=Math.abs(delta)>10000?1000:Math.abs(delta)>1000?100:Math.abs(delta)>100?10:1;
 jv.upgrade_current=old+Math.sign(delta)*Math.min(Math.abs(delta),Math.max(stride,jv.countStep||0));
 function digits(text,y,opacity){
  let x=569;g.globalAlpha=opacity;
  for(let c of [...text].reverse()){
   const [u,v,w,h]=glyphs[c==='+'?10:+c],dw=Math.round(w*.34),dh=Math.round(h*.34);
   x-=dw;g.drawImage(art.mapfont,u,v,w,h,x,y+18-dh,dw,dh)
  }
 }
 g.save();g.globalAlpha=.6;drawTexture(g,items[13][14],548,-5,32,32);
 digits(String(jv.upgrade_current).padStart(8,'0').slice(-8),3,.8);
 if(jv.gainUntil>clock)digits(jv.gainText,24,Math.min(.8,(jv.gainUntil-clock)/500));
 if(preferences.fps||preferences.ping){
  g.font='11px Verdana';g.fillStyle='white';g.strokeStyle='#222';g.textAlign='left';g.lineWidth=3;
  const txt=[preferences.fps?$('hz').value+' FPS':'',preferences.ping?(+$('lag').value||0)+' ms':''].join(' ');
  g.strokeText(txt,334,38);g.fillText(txt,334,38)
 }
 g.restore()
}
