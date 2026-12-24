async function boot(){
 const pictures=@@sprites@@;
 await Promise.all(Object.entries(pictures).map(([n,b])=>new Promise((yes,no)=>{let image=new Image();image.onload=()=>{embedded[n.split('/').pop().slice(0,-4)]=image;yes()};image.onerror=()=>no(Error(n));image.src='data:image/png;base64,'+b})));
 art={...embedded};Client.assets();loadSpriteSettings();tune();setupExtra();trialControls();installHUD();bindViews();bindPage();bindWorld();bindExchange();loadInitial();await loadLibrary();openStartup();info();render(performance.now());
 $('app').removeAttribute('inert');$('headBar').removeAttribute('inert');$('ready').hidden=true;last=performance.now();requestAnimationFrame(frame)
}
function frame(time){
 // Some browsers restore select controls after scripts have initialized.
 if($('preset').selectedIndex!==activePreset&&document.activeElement!==$('preset')){
  $('preset').selectedIndex=activePreset;refresh()
 }


 let delta=Math.max(0,Math.min(time-last,250));last=time;let dt=1000/(+$('hz').value||60);
 if(run){acc+=delta*Number($('speed').value);let changed=false;while(acc>=dt){tick();acc-=dt;changed=true}
 if(changed)refresh()}else acc=0;
 if(run||time-lastPaint>33){render(time);lastPaint=time}requestAnimationFrame(frame)
}
