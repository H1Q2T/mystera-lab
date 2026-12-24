let gameView=false,labView=null,actualSize=false;
const viewOptions={inspect:false,showRange:false,hud:true,quick:true,showFX:true};
function sizeView(){
 if(!gameView||!canvas.style)return;
 let w=$('app').firstElementChild?.clientWidth||$('app').clientWidth||window.innerWidth,h=$('app').clientHeight||window.innerHeight;
 let scale=Math.min(w/740,(tabFull||document.fullscreenElement)?h/416:Infinity,actualSize&&!tabFull&&!document.fullscreenElement?1:Infinity);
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
  $('fitGame').hidden=false;
  labView={showBlocks,follow,pan,editWalls,camX,camY,top:window.scrollY||0,flags:{}};
  for(let [k,v] of Object.entries(viewOptions)){labView.flags[k]=$(k).checked;$(k).checked=v}
  editing(false);panMode(false);lockCam(true);focusPlayer();showBlocks=false;
  $('gameName').textContent=sceneName;
  $('playGame').textContent=run?'Pause':'Play';
  canvas.setAttribute?.('aria-label','Game view. P plays or pauses. V returns to the lab.');
 }else{
  tabFull=false;
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  $('shell').classList.remove('cinema');
  for(let [k,v] of Object.entries(labView.flags))$(k).checked=v;
  showBlocks=labView.showBlocks;
  if(!run&&(labView.pan||labView.editWalls||!labView.follow)){camX=labView.camX;camY=labView.camY;lockCam(false);editing(labView.editWalls);panMode(labView.pan)}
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
 $('fitGame').hidden=!!full;let title=full?'Exit full screen':'Full screen';if(full)window.scrollTo?.(0,0);
 $('fullGame').title=title;$('fullGame').setAttribute('aria-label',title);
 sizeView()
}
function bindViews(){
 $('enterScreen').onclick=()=>changeView(true);$('leaveScreen').onclick=()=>changeView(false);
 $('playGame').onclick=()=>{play(!run);focusArena()};
 $('fitGame').onclick=()=>{actualSize=!actualSize;$('fitGame').textContent=actualSize?'Fit':'1∶1';sizeView();focusArena()};
 $('fullGame').hidden=false;
 $('fullGame').onclick=async()=>{
  if(tabFull){tabFull=false;syncScreen();focusArena();return}
  try{
   if(document.fullscreenElement)await document.exitFullscreen();
   else if(document.documentElement?.requestFullscreen&&document.fullscreenEnabled!==false)await document.documentElement.requestFullscreen();
   else tabFull=true
  }catch{tabFull=!document.fullscreenElement}
  if(!gameView){tabFull=false;return}
  syncScreen();focusArena()
 };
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
