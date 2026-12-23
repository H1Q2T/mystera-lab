function menuState(open){
 screenOpen=!!open;
 $('shell').classList.toggle('panelOpen',screenOpen);
 if(screenOpen){
  let head=$('playHeading');
  $('shell').style.setProperty('--barY',((head.offsetTop||0)+(head.offsetHeight||0)-4)+'px')
 }
}
function initPresentation(){
 $('toolsMenu').onclose=()=>{let m=$('toolsMenu'),v=m.returnValue;m.returnValue='';if(v)$(v).click()};
 $('cancelChat').onclick=()=>$('compose').close();
 window.addEventListener('pointerdown',e=>{
  if(screenOpen&&!e.target.closest?.('#screenBar, #playHeading, dialog'))menuState(false)
 });
 window.addEventListener('resize',()=>{if(screenOpen)menuState(true)})
}
// The recording surface is independent of the playback and review controls.
// Freeze page layout at record start so resizing the window cannot move the fighting area inside a clip.
let outputFrame;
function prepareCapture(){
 if($('framing').value!=='page'||tabFull||document.fullscreenElement||!gameView)return null;
 let box=n=>{let b=n.getBoundingClientRect();return {x:Math.round(b.left+window.scrollX),y:Math.round(b.top+window.scrollY),w:Math.round(b.width),h:Math.round(b.height)}};
 let nav=box($('site-navigation')),head=box($('playHeading')),end=box($('colophon')),game=box(canvas);
 if(!head.w||!game.w||!game.h)return null;
 let sheet=document.createElement('canvas'),vw=document.documentElement.clientWidth,vh=end.y+end.h+18;
 let scale=Math.min(1,3840/vw,2160/vh),size=n=>Math.ceil(n*scale/2)*2;
 sheet.width=size(vw);sheet.height=size(vh);
 let g=sheet.getContext('2d',{alpha:false});
 g.fillStyle='#252d32';g.fillRect(0,0,sheet.width,sheet.height);
 g.scale(scale,scale);
 let bg=$('recordBackdrop');
 if(bg.naturalWidth)g.drawImage(bg,0,0,vw,Math.round(vw*bg.naturalHeight/bg.naturalWidth));
 function panel(r,color){g.fillStyle=color;g.fillRect(r.x,r.y,r.w,r.h)}
 function type(n,label,align='center',color){
  let r=box(n),css=getComputedStyle(n);
  g.save();g.fillStyle=color||css.color;g.font=css.fontWeight+' '+css.fontSize+' '+css.fontFamily;
  if(css.letterSpacing!=='normal'&&'letterSpacing' in g)g.letterSpacing=css.letterSpacing;
  g.textAlign=align;g.textBaseline='middle';
  g.fillText(label,align==='center'?r.x+r.w/2:r.x,r.y+r.h/2+1,r.w);
  g.restore()
 }
 let logo=uploadedBanner?$('pageBanner'):$('siteLogo'),bounds=box(logo);
 if(bounds.w&&bounds.h)g.drawImage(logo,bounds.x,bounds.y,bounds.w,bounds.h);
 g.save();g.shadowColor='#010303bb';g.shadowBlur=6;g.shadowOffsetY=3;panel(nav,'#19292e');g.restore();
 rect(g,'#010303',nav.x,nav.y+nav.h-2,nav.w,2);
 for(let n of $('site-navigation').querySelectorAll('button'))type(n,n.textContent.toUpperCase(),'center','#fff');
 panel({...head,h:end.y-head.y},'#162020');rect(g,'#475752',head.x,head.y-1,head.w,1);
 rect(g,'#121b1b',head.x,head.y+head.h-1,head.w,1);
 let h=$('pageTitle');type(h,h.textContent.toUpperCase(),'left');
 // Permanent attribution belongs to the page title in the page view.
 let b=box($('simulationMenu')),bw=Math.min(156,b.w),bx=b.x+b.w-bw;
 g.save();
 g.fillStyle='#c2efe3';g.font='600 13px Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';
 g.fillText('PvP simulation',bx+bw/2,b.y+b.h/2+1,bw-10);g.restore();
 let go=$('toFull');type(go,go.textContent);
 rect(g,'#344452',end.x,end.y,end.w,1);
 for(let node of $('colophon').querySelectorAll('span,a'))type(node,node.textContent);
 return {sheet,x:Math.round(game.x*scale),y:Math.round(game.y*scale),w:Math.round(game.w*scale),h:Math.round(game.h*scale)}
}
function composeCapture(layout=null){
 let w=layout?.sheet.width||740,h=layout?.sheet.height||416;
 if(!outputFrame||outputFrame.width!==w||outputFrame.height!==h){
  outputFrame=document.createElement('canvas');outputFrame.width=w;outputFrame.height=h
 }
 let g=outputFrame.getContext('2d',{alpha:false});g.imageSmoothingEnabled=false;
 if(layout){
  if(layout.frame!==outputFrame){g.drawImage(layout.sheet,0,0);layout.frame=outputFrame}
  g.drawImage(canvas,layout.x,layout.y,layout.w,layout.h)
 }else{g.drawImage(canvas,0,0);drawStamp(g)}
 return outputFrame
}
function drawStamp(g){
 g.save();rect(g,'#0b1725ec',608,387,122,21);g.font='bold 11px monospace';g.fillStyle='#b8e3d7';g.textAlign='left';g.textBaseline='alphabetic';g.fillText('PVP SIMULATION',616,401);g.restore()
}

let gameView=false,labView=null,actualSize=false,movie=null,lastVideo='',peekTimer;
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
 menuState(false);
 if(gesture)canvas.onpointerup?.({});
 Client.blur();keys=[];aim=null;hover=-1;Client.hoverAt(-100,-100);consumedClick=false;
 if(on){
  $('fitGame').hidden=$('framing').hidden=false;
  labView={showBlocks,follow,pan,editWalls,camX,camY,top:window.scrollY||0,flags:{}};
  for(let [k,v] of Object.entries(viewOptions)){labView.flags[k]=$(k).checked;$(k).checked=v}
  editing(false);panMode(false);lockCam(true);focusPlayer();showBlocks=false;
  $('gameName').textContent=sceneName;
  $('playGame').textContent=run?'Pause':'Play';
  canvas.setAttribute?.('aria-label','Game view. P plays or pauses. V returns to the lab. K records.');
 }else{
  stopCapture();tabFull=false;
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  $('shell').classList.remove('cinema','peek');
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
function showControlBar(){
 if(!gameView||!(tabFull||document.fullscreenElement))return;
 $('shell').classList.add('peek');clearTimeout(peekTimer);
 peekTimer=setTimeout(()=>$('shell').classList.remove('peek'),1500)
}
function syncScreen(){
 if(gameView)menuState(false);
 let full=gameView&&(tabFull||!!document.fullscreenElement);
 $('shell').classList.toggle('cinema',full);
 $('fitGame').hidden=$('framing').hidden=!!full;let title=full?'Exit full screen':'Full screen';if(full)window.scrollTo?.(0,0);
 $('fullGame').title=title;$('fullGame').setAttribute('aria-label',title);
 sizeView();if(full)showControlBar()
}
function recordingText(s){
 $('movieStatus').textContent=s;
 let live=!!movie&&!movie.stopping;
 let label='PvP simulation'+(live?' · '+s:'');
 $('simulationMenu').textContent=$('cinemaInfo').textContent=label;
 $('simulationMenu').classList.toggle('active',live)
}
function filename(ext){return 'Mystera-Lab-Simulation-'+new Date().toISOString().slice(0,19).replace(/:/g,'-')+'.'+ext}
function timerText(ts){
 if(!movie||movie.stopping)return;
 let sec=Math.max(0,Math.floor((ts-movie.start)/1000));
 if(movie.elapsed===sec)return;
 movie.elapsed=sec;
 recordingText('REC '+String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0'))
}
function videoReady(job){
 if(movie!==job)return;
 job.stream.getTracks().forEach(t=>t.stop());
 movie=null;$('framing').disabled=false;$('reviewVideo').classList.toggle('pageReview',!!job.layout);$('reviewClip').hidden=!lastVideo;$('capture').disabled=false;$('capture').classList.remove('on');$('recLabel').textContent='Record';
 if(gameView&&!tabFull&&!document.fullscreenElement)menuState(true);
 if(!job.parts.length||job.failed){recordingText('Recording failed. Try another browser.');return}
 let type=job.rec.mimeType||job.parts[0].type||'video/webm',blob=new Blob(job.parts,{type});
 if(lastVideo)URL.revokeObjectURL(lastVideo);
 lastVideo=URL.createObjectURL(blob);
 let name=filename(type.includes('mp4')?'mp4':'webm');
 $('reviewClip').hidden=false;
 for(let k of ['clip','labClip']){let link=$(k);link.href=lastVideo;link.download=name;link.hidden=false;link.title='Download '+name+' before recording again'}
 recordingText(job.dimensions+' · '+(blob.size/1048576).toFixed(2)+' MB');
 log(null,'Clip ready. Save it before recording another one.')
}
function stopCapture(){
 let job=movie;if(!job||job.stopping)return;
 job.stopping=true;$('capture').disabled=true;recordingText('Finishing clip…');
 // The recorder may still be starting when K is tapped twice. Hold the last
 // rendered frame briefly so the encoder has time to produce a playable packet.
 let finish=()=>{if(job.rec.state!=='inactive')job.rec.stop()};
 let left=600-(performance.now()-job.start);
 if(left>0&&!job.failed&&document.visibilityState==='visible'){
  let frame=job.stream.getVideoTracks()[0];
  let hold=()=>{if(movie===job&&!job.failed)frame?.requestFrame?.()};
  hold();window.setTimeout(hold,Math.round(left/2));window.setTimeout(finish,Math.ceil(left))
 }else finish()
}
function toggleCapture(){
 if(!gameView||$('capture').disabled)return;
 if(movie){stopCapture();return}
 let stream;
 try{
  let type=['video/webm;codecs=vp8','video/webm;codecs=vp9','video/webm','video/mp4'].find(t=>window.MediaRecorder.isTypeSupported?.(t));
  render(performance.now());
  let layout=prepareCapture(),surface=composeCapture(layout);
  stream=surface.captureStream(60);
  let rec=new window.MediaRecorder(stream,{...(type?{mimeType:type}:{}),videoBitsPerSecond:layout?10000000:4500000});
  let job={rec,stream,layout,dimensions:surface.width+' × '+surface.height,parts:[],start:performance.now()};
  rec.ondataavailable=e=>{if(e.data?.size)job.parts.push(e.data)};
  rec.onerror=()=>{job.failed=true;stopCapture()};
  rec.onstop=()=>videoReady(job);
  rec.start(1000);movie=job;$('framing').disabled=true;$('reviewClip').hidden=true;$('capture').classList.add('on');$('recLabel').textContent='Stop';
  menuState(false);timerText(job.start);render(job.start);if(!run)play(true)
 }catch(err){
  stream?.getTracks().forEach(t=>t.stop());movie=null;$('framing').disabled=false;recordingText('Cannot record here. PNG is available.');
  $('capture').classList.remove('on');$('recLabel').textContent='Record'
 }
}
function bindViews(){
 initPresentation();
 $('enterScreen').onclick=()=>changeView(true);$('leaveScreen').onclick=()=>changeView(false);
 $('playGame').onclick=()=>{play(!run);menuState(false);focusArena()};
 $('capture').onclick=()=>{toggleCapture();focusArena()};
 if(!canvas.captureStream||!window.MediaRecorder){$('capture').disabled=true;$('capture').title='Recording is unsupported in this browser';recordingText('Video unavailable')}
 $('still').onclick=()=>{
  render(performance.now());let a=document.createElement('a');a.download=filename('png');a.href=composeCapture(movie?movie.layout:prepareCapture()).toDataURL('image/png');a.click();focusArena()
 };
 $('fitGame').onclick=()=>{actualSize=!actualSize;$('fitGame').textContent=actualSize?'Fit':'1∶1';menuState(false);sizeView();focusArena()};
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
 window.addEventListener('pointermove',e=>{if(e.clientY<45)showControlBar()});
 window.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')showControlBar()});
 if(window.ResizeObserver)new window.ResizeObserver(sizeView).observe($('app'));
 window.addEventListener('pagehide',()=>{if(movie)stopCapture()})
}
// The supplied WordPress page is used as a layout reference. No tracking, account or remote scripts.
let uploadedBanner=null;
function paintBanner(){
 let c=$('pageBanner'),g=c.getContext('2d');
 $('siteLogo').hidden=!!uploadedBanner;c.hidden=!uploadedBanner;
 if(uploadedBanner){c.width=uploadedBanner.width;c.height=uploadedBanner.height;c.style.width='';g.drawImage(uploadedBanner,0,0);return}
}
