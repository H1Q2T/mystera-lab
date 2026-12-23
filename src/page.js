function bindPage(){
 paintBanner();
 function panel(title,body){play(false);Client.blur();$('pageHeading').textContent=title;$('pageCopy').textContent=body;$('pageInfo').showModal()}
 $('pageClose').onclick=()=>{$('pageInfo').close();focusArena()};
 $('pageNews').onclick=()=>panel('Lab updates','Switch views with V. Open World maps in Lab to start a new zone, load a captured area or save your work. Use K to record the full page or just the canvas. Choose the recording area in the PvP simulation menu.');
 $('pageAbout').onclick=()=>panel('About this lab','This local simulation uses the supplied Mystera Legacy sprites and client routines. It models combat offline. Maps, timings and server effects have gaps.\n\nActive map · '+sceneName+'\nGrid · '+W+' × '+H+' tiles');
 $('pageGuide').onclick=()=>panel('Controls','P   Play or pause\nWASD or arrows   Move\nCtrl + direction   Turn in place\nClick a player   Select a target\nSpace   Attack or interact\nQ E R T F   Cast spells\n1–9   Use items\nTab   Open the bag\n[ or ]   Change player\n.   Step one frame\nK   Start or stop recording\nV   Return to Lab');
 $('pageRanks').onclick=()=>panel('Local standings','Current health in this simulation\n\n'+[...ps].sort((a,b)=>b.hp-a.hp).map((p,i)=>(i+1)+'.  '+p.name+'     '+p.hp+' / '+p.max+' HP').join('\n'));
 $('pageContact').onclick=()=>panel('Contact','This offline copy cannot contact the game team. Use the official site for account support.');
 $('pageLogin').onclick=()=>panel('Offline simulation','There is no account connection here. Switch players with [ and ] or open the Lab to configure the roster.');
 $('pagePlay').onclick=()=>{play(true);focusArena();canvas.scrollIntoView?.({block:'nearest'})};
 $('toFull').hidden=$('fullGame').hidden;$('toFull').onclick=()=>$('fullGame').click()
}
// The index names places. Only the two supplied layouts have starter terrain.
