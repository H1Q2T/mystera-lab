let gameView=false,labView=null;
const viewOptions={inspect:false,showRange:false,hud:true,quick:true,showFX:true};
function sizeView(){
 if(!gameView||!canvas.style)return;
 let w=$('app').firstElementChild?.clientWidth||$('app').clientWidth||window.innerWidth,h=$('app').clientHeight||window.innerHeight;
 let scale=Math.min(w/740,(tabFull||document.fullscreenElement)?h/416:Infinity);
 if(scale>0){canvas.style.width=Math.floor(740*scale)+'px';canvas.style.height=Math.floor(416*scale)+'px'}
}
function focusArena(){canvas.focus?.({preventScroll:true})}
function changeView(on){
 if(on===gameView||!ps||document.querySelector('dialog[open]'))return;
 if(hudPress)return;
 Client.dismissPanel();Client.cancelChat();
 if(gesture)canvas.onpointerup?.({});
 Client.blur();keys=[];aim=null;hover=-1;Client.hoverAt(-100,-100);consumedClick=false;
 if(on){
  labView={sceneName,showBlocks,follow,pan,editWalls,camX,camY,top:window.scrollY||0,flags:{}};
  for(let [k,v] of Object.entries(viewOptions)){labView.flags[k]=$(k).checked;$(k).checked=v}
  editing(false);panMode(false);lockCam(true);focusPlayer();showBlocks=false;
  canvas.setAttribute?.('aria-label','Game view. P plays or pauses. V returns to the lab.');
 }else{
  tabFull=false;Client.finishTransition();
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  $('shell').classList.remove('cinema');
  for(let [k,v] of Object.entries(labView.flags))$(k).checked=v;
  showBlocks=labView.showBlocks;
  if(!run&&labView.sceneName===sceneName&&(labView.pan||labView.editWalls||!labView.follow)){camX=labView.camX;camY=labView.camY;lockCam(false);editing(labView.editWalls);panMode(labView.pan)}
  else{lockCam(true);focusPlayer()}
  if(canvas.style)canvas.style.width=canvas.style.height='';
  canvas.setAttribute?.('aria-label','Combat grid. Select a character or click an empty tile to place the selected player while paused.');
 }
 gameView=on;$('shell').classList.toggle('game',on);
 groundCache={};refresh();render(performance.now());sizeView();focusArena();
 window.scrollTo?.(0,on?0:labView.top)
}
function syncScreen(){
 let full=gameView&&(tabFull||!!document.fullscreenElement);
 $('shell').classList.toggle('cinema',full);
 if(full)window.scrollTo?.(0,0);
 sizeView()
}
async function toggleFullscreen(){
  if(tabFull){tabFull=false;syncScreen();focusArena();return}
  try{
   if(document.fullscreenElement)await document.exitFullscreen();
   else if(document.documentElement?.requestFullscreen&&document.fullscreenEnabled!==false)await document.documentElement.requestFullscreen();
   else tabFull=true
  }catch{tabFull=!document.fullscreenElement}
  if(!gameView){tabFull=false;return}
  syncScreen();focusArena()
}
function bindViews(){
 $('enterScreen').onclick=()=>changeView(true);
 document.addEventListener?.('fullscreenchange',syncScreen);
 window.addEventListener('resize',sizeView);
 if(window.ResizeObserver)new window.ResizeObserver(sizeView).observe($('app'));
}
// The supplied WordPress page is used as a layout reference. No tracking, account or remote scripts.
let uploadedBanner=null;
function paintBanner(){
 let c=$('pageBanner'),g=c.getContext('2d');
 $('siteLogo').hidden=!!uploadedBanner;c.hidden=!uploadedBanner;
 if(uploadedBanner){c.width=uploadedBanner.width;c.height=uploadedBanner.height;c.style.width='';g.drawImage(uploadedBanner,0,0);return}
}
