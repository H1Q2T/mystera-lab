let padDir=-1,compass,characterButton,menuButton,craftButton,channel=0,chatLines=[];
const channels=['say','global','tribe','party','tell'];
const cross={x:34,y:259,w:136,h:140,on_up:()=>padDir=-1};
const cycle={x:4,y:0,w:30,h:38,do_click:()=>channel=(channel+1)%channels.length};
const chatBox={x:34,y:10,w:180,h:24,do_click:()=>{
 blur();$('channel').textContent=channels[channel];$('compose').showModal();$('line').focus?.()
}};
function steer(x,y){
 let a=x-101,b=y-324;
 padDir=!hit(x,y,cross)||Math.hypot(a,b)<8?-1:Math.abs(a)>Math.abs(b)?a>0?1:3:b>0?2:0;
 if(padDir>=0){player().goal=null;if(!run)move(player(),padDir)}
}
function makeControls(){
 padDir=-1;chatLines=[];
 compass=jv.sprite('data/misc/compass.png');compass.x=34;compass.y=236;compass.alpha=.55;compass.tint=jv.color_base;
 function button(x,y,text,height,alpha,fn){
  let b=jv.Button.create(x,y,60,text,ui_container,height);
  b.button_alpha=alpha;b.clear_item();b.draw_item();b.on_click=()=>{blur();fn()};return b
 }
 characterButton=button(596,4,'Character',32,.5,()=>edit(player()));
 menuButton=button(662,4,'Menu',32,.5,()=>gameView?menuState(!screenOpen):$('toolsMenu').showModal());
 craftButton=button(610,220,items[15][44],42,.2,()=>{
  $('category').value='recipes';$('searchSprites').value='';$('catalogBtn').click()
 });
 $('compose').onsubmit=e=>{
  e.preventDefault();let line=$('line').value.trim();
  if(line)chatLines.push({line,channel,at:clock});
  $('line').value='';$('compose').close();canvas.focus?.()
 };
}
function hudShortcut(k){
 let v={i:characterButton,b:craftButton,m:menuButton,c:cycle,enter:chatBox}[k];
 if(v)v.do_click()
}
function drawControls(g){
 craftButton.visible=!bagOpen;
 compass.alpha=padDir<0?.55:.85;paintNode(g,compass);g.save();
 if(padDir>=0){
  let [x,y]=dir[padDir];x=x*43+101;y=y*43+324;
  for(let r of [28,20,16,12,10,8,6,4]){g.fillStyle='#00dddd44';g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
 }
 g.globalAlpha=.6;g.drawImage(art['chat_'+channels[channel]],14,14,16,16);
 g.fillStyle='#18252d99';g.fillRect(34,10,180,24);g.strokeStyle='#cbdbd969';g.strokeRect(34.5,10.5,179,23);
 g.font='12px Verdana';g.textAlign='left';g.textBaseline='middle';g.fillStyle='white';g.fillText('Chat..',40,22);
 chatLines=chatLines.filter(m=>clock-m.at<8000).slice(-8);
 chatLines.forEach((m,i)=>{
  let y=48+i*18;g.globalAlpha=.9;g.fillStyle='#101920bb';g.fillRect(4,y-8,272,17);
  g.drawImage(art['chat_'+channels[m.channel]],8,y-7,14,14);g.fillStyle='#ecf7ef';g.fillText('[Sim] '+m.line,26,y,246)
 });
 g.restore()
}
function hudHit(x,y){
 if(!$('hud').checked||editWalls||pan)return;
 for(let b of jv.ability)if(hit(x,y,b))return b;
 for(let b of [characterButton,menuButton,cycle,chatBox,cross])if(hit(x,y,b))return b;
 if(!bagOpen&&hit(x,y,craftButton))return craftButton;
 if(hit(x,y,buttonBag))return buttonBag;
 if(y>=334&&y<354&&x>=191){let buff=jv.buffbar[Math.floor((x-191)/24)];if(buff?.visible)return buff}
 if(bagOpen&&x>=580&&y>=232&&y<270)return x<660?pagePrev:pageNext;
 if(bagOpen&&x>=580&&y>=34&&y<=270)return inv.find(v=>x-580>=v.x&&x-580<v.x+32&&y>=v.y&&y<v.y+32)||'blank';
 if(!bagOpen&&$('quick').checked)for(let b of jv.hot_button)if(hit(x-596,y-50,b))return b;
 if(hit(x,y,ph_action))return ph_action;if(hit(x,y,ph_pickup))return ph_pickup
}
function hudDown(x,y){let v=hudHit(x,y);if(!v)return false;pressed=v;if(v===cross)steer(x,y);else if(v.do_drag)v.do_drag();else v.on_down?.();return true}
function hudDrag(x,y){if(pressed===cross)steer(x,y);if(drag){drag.x=x-596;drag.y=y-16}}
function hudUp(x,y){let v=pressed;pressed=null;if(v===cross){padDir=-1;return true}if(!v)return false;
 if(v.do_drag){v.do_click();refreshBag()}else if(jv.ability.includes(v)&&v===hudHit(x,y)&&+$('delay').value){v.on_up();act(order(player())[v.ind])}else if(v===hudHit(x,y)||v===ph_action)v.do_click?.();else v.on_up?.();return true}
function hudAlt(x,y,drop){let v=hudHit(x,y);if(v?.do_drag){if(drop)dropItem(v.slot+item_page*15);else useItem(v.slot+item_page*15);return true}return !!v}
function hudHover(x,y){let v=hudHit(x,y);inv.forEach(n=>{if(n===v&&!drag)n.mouse_over();else n.mouse_out()});return jv.ability.indexOf(v)}
function drawHud(g){
 if(!$('hud').checked||pan||editWalls)return;
 let p=player(),buffs=[];if(p.burden)buffs.push({s:1,t:'Burdened'});if(p.shell>clock)buffs.push({s:6,t:'Shell '+Math.floor((p.shell-clock)/1000)+'s'});if(p.slow>clock)buffs.push({s:1,t:'Frostbite'});if(p.mute>clock)buffs.push({s:2,t:'Intimidate'});
 let equip=weapon(p),under=loose.find(o=>o.x===p.x&&o.y===p.y)?.spr||0;
 statusEvent({type:'s',h:Math.round(p.hp/p.max*100),f:p.food??50,e:p.exp??0,q:equip,u:under,b:buffs});
 drawControls(g);paintNode(g,ui_container);
 if(bagOpen){rect(g,'#28303de6',580,34,160,236);paintNode(g,inventoryPanel);g.font='12px Verdana';g.fillStyle='white';g.textAlign='center';g.fillText('‹    Bag   '+(item_page+1)+' / 5    ›',660,253)}
 else if($('quick').checked)paintNode(g,hotScene);
 for(let b of jv.ability)paintNode(g,b)
}
