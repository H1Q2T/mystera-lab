function keyHandle(e,down){
 if(!ps)return;let k=e.key.toLowerCase();if(k==='unidentified')return;
 if(!down){Client.key(k,false);return}
 if(Client.typing())return;
 if(k==='escape'&&Client.panelName()){e.preventDefault();Client.dismissPanel();return}
 if(document.querySelector('dialog[open]')||e.metaKey||e.altKey||e.target.matches('input:not([type=checkbox]),textarea'))return;
 if(e.target.matches('select')&&(k.startsWith('arrow')||k===' '))return;if(k===' '&&e.target.matches('input[type=checkbox]'))return;
 if(!e.ctrlKey&&!e.shiftKey&&k==='v'){
  e.preventDefault();if(!e.repeat)changeView(!gameView);return
 }
 if(!e.ctrlKey&&!e.metaKey&&!e.target.matches('button,select,input')){
  const shortcut={'/':'/', '\\':'/b ', "'":'/tc ', ']':'/t '}[k];
  if(shortcut&&(!e.repeat)&&(k!==']'||gameView)){e.preventDefault();Client.focusChat(shortcut);return}
  if(['i','m','b'].includes(k)){e.preventDefault();if(!e.repeat)Client.hudShortcut(k);return}
 }
 if(!e.ctrlKey&&!e.shiftKey&&(['c','enter'].includes(k)&&!e.target.matches('button,select,input'))){
  e.preventDefault();if(!e.repeat)Client.hudShortcut(k);return
 }
 let d=keydir[k];if(d===undefined&&!['control','shift',' ','tab','q','e','r','t','f','p','.',',','[',']','escape','i','b','m'].includes(k)&&!/^[1-9]$/.test(k))return;
 if(e.ctrlKey&&d===undefined&&k!=='control')return;e.preventDefault();if(e.repeat)return;
 if(k==='p'){play(!run);return}
 if(k==='.'){singleFrame();return}
 if(k===']'||k==='['){select(ps[(ps.indexOf(player())+(k===']'?1:ps.length-1))%ps.length]);return}
 if(k==='escape'&&gameView&&tabFull){tabFull=false;syncScreen();focusArena();return}
 if(k==='escape'){if(Client.bag())Client.key('tab',true);else $('dropLock').click();editing(false);panMode(false);return}

 if(d!==undefined){player().goal=null;if(!run){if(!Client.actor(chosen).still()&&!e.ctrlKey)info('Mid-step. Advance the clock before moving again.');else walk(player(),d,e.ctrlKey);refresh();return}}
 Client.key(k,true);if(!run&&k===' ')singleFrame();refresh()
}
function singleFrame(){play(false);tick();refresh()}
window.addEventListener('keydown',e=>keyHandle(e,true));window.addEventListener('keyup',e=>keyHandle(e,false));window.addEventListener('blur',()=>{Client.blur();play(false)});
function screenAt(e){let r=canvas.getBoundingClientRect();return [Math.floor(740*(e.clientX-r.left)/r.width),Math.floor(416*(e.clientY-r.top)/r.height)]}
function worldAt(e){let [x,y]=screenAt(e),[a,b]=Client.cameraPos();return [x-a,y-b]}
function tile(e){return worldAt(e).map(q=>Math.floor(q/32))}
let hudPress=false,consumedClick=false;
function installHUD(){
 canvas.addEventListener?.('wheel',e=>{if(Client.chatWheel(...screenAt(e),e.deltaY))e.preventDefault()},{passive:false});
 let oldDown=canvas.onpointerdown,oldMove=canvas.onpointermove,oldUp=canvas.onpointerup,oldContext=canvas.oncontextmenu;
 canvas.onpointerdown=e=>{if(e.button!==0)return;hudPress=Client.hudDown(...screenAt(e));consumedClick=hudPress;if(hudPress){if(Client.typing())e.preventDefault?.();canvas.setPointerCapture(e.pointerId);if(!run&&Client.actionPressed())singleFrame();if(!run)refresh();return}oldDown(e)};
 canvas.onpointermove=e=>{if(hudPress){Client.hudDrag(...screenAt(e));return}oldMove(e)};
 canvas.onpointerup=canvas.onpointercancel=e=>{if(hudPress){hudPress=false;Client.hudUp(...screenAt(e));refresh();return}oldUp(e)};
 canvas.oncontextmenu=e=>{e.preventDefault();if(!Client.hudAlt(...screenAt(e),true))oldContext(e)};
 canvas.ondblclick=e=>Client.hudAlt(...screenAt(e),false);
 canvas.onmousemove=e=>{aim=tile(e);Client.hoverAt(...worldAt(e));let slot=Client.hudHover(...screenAt(e));hover=slot<0?-1:order(player())[slot];info()};
 canvas.onmouseleave=()=>{aim=null;hover=-1;Client.hoverAt(-100,-100);info()};
 canvas.onclick=e=>{if(consumedClick){consumedClick=false;return}if(hudPress||editWalls||pan)return;canvas.focus?.({preventScroll:true});let [x,y]=tile(e),q=on(x,y),p=player(),who=Client.aimAt(...worldAt(e));
 if(who||q){let id=q?.id||who;if(e.shiftKey)select(ps.find(t=>t.id===id));else{Client.mark(id);record('target',p,{target:p.lockOn});refresh()}return}
 if(!inside(x,y)||!p.hp||block(x,y,p))return;
 if(run)p.goal=[x,y];else if(!gameView){p.x=x;p.y=y;p.goal=null;p.walk=0;Client.sync(p);record('place',p);refresh()}}
}
