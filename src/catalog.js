function chooseItem(r,btn){
 catalogPick=r;$('detail').hidden=false;
 for(let b of $('sprites').children)b.setAttribute('aria-pressed',String(b===btn));
 let g=$('detailArt').getContext('2d');g.clearRect(0,0,96,96);g.save();g.imageSmoothingEnabled=false;
 if(composite.has(r.s))for(let [id,x,y] of composite.get(r.s))signedTile(g,id,32+x*32,64+y*32);
 else{g.scale(3,3);signedTile(g,r.s,0,0)}g.restore();
 $('itemName').textContent=r.n;
 $('origin').textContent=(r.s<0?'tile16':'item16')+' · '+r.s+' · '+(r.r?'recipe':'inventory');
 $('costs').textContent=r.r?Object.entries(r.r).map(([k,n])=>n+' × '+(recipes.find(z=>z.t===k)?.n||k.replaceAll('_',' '))).join('  ·  '):'No recipe in this capture.';
 $('placement').textContent=composite.has(r.s)?'Placed pieces · '+composite.get(r.s).map(c=>c[0]).join(' / '):'Single sprite preview. Brush collision is '+(solids.has(r.s)?'solid.':'open.');
 $('catalogEquip').hidden=!isWeapon(r.s);$('collect').textContent=r.s===701?'Add 50 arrows':'Add to bag';$('catMessage').textContent=''
}
function filterCatalog(){
 let needle=$('searchSprites').value.toLowerCase().trim().replace(/[#_]/g,' ' ).trim(),cat=$('category').value,el=$('sprites');
 el.replaceChildren();let top;
 for(let r of recipes){
  if(cat==='weapons'&&!isWeapon(r.s)||cat==='structures'&&!structures.has(r.s)||cat==='inventory'&&r.r||cat==='recipes'&&!r.r)continue;
  if(![r.n,r.t,r.s,...Object.keys(r.r||{})].join(' ').toLowerCase().replaceAll('_',' ').includes(needle))continue;
  let btn=document.createElement('button'),c=document.createElement('canvas'),s=document.createElement('span'),sm=document.createElement('small');
  c.width=c.height=32;let g=c.getContext('2d');g.imageSmoothingEnabled=false;signedTile(g,r.s,0,0);
  s.textContent=r.n;sm.textContent='#'+r.s;s.append(sm);btn.append(c,s);el.append(btn);btn.onclick=()=>chooseItem(r,btn);
  if(!top||r===catalogPick)top=[r,btn]
 }
 el.scrollTop=0;$('matches').textContent=el.children.length+' found';if(top)chooseItem(...top);else{$('detail').hidden=true;el.textContent='Try a shorter name or clear the filter.'}
}
function setupExtra(){
 for(let [j,t] of spellTakes.entries())option('preset',16+j,'Spell · '+spells[t.s][0]+' '+t.l);
 $('dropLock').onclick=()=>{Client.mark(null);record('target',player(),{target:null});refresh();canvas.focus?.({preventScroll:true})};
 $('showRange').onchange=()=>canvas.focus?.({preventScroll:true});
 $('supplyKit').onclick=loadKit;
 option('gear',0,'Unarmed');for(let id of armory)option('gear',id,recipeByID.get(id).n+' · '+id);
 $('gear').onchange=()=>{switchWeapon(+$('gear').value);canvas.focus?.({preventScroll:true})};
 startingControls();
 $('towerView').onclick=()=>visit(43,25);
 $('catalogBtn').onclick=()=>{play(false);$('catalog').showModal();filterCatalog();$('searchSprites').focus?.()};
 $('leaveCatalog').onclick=()=>$('catalog').close();
 $('searchSprites').oninput=$('category').onchange=filterCatalog;
 $('catalogEquip').onclick=()=>{switchWeapon(catalogPick.s);$('catalog').close()};
 $('collect').onclick=()=>{
  let s=catalogPick.s,p=player(),bag=bagFor(p),k=bag.findIndex(o=>o?.spr===s);if(k<0)k=bag.indexOf(null);
  if(k<0){$('catMessage').textContent='Bag full. Free a slot first.';return}
  let o=bag[k]||freshItem(s,0);o.qty=Math.min(9999,o.qty+(s===701?50:1));bag[k]=o;Client.refreshBag();refresh();saveRoster('bag',p);
  $('catMessage').textContent=p.name+' · slot '+(k+1)+' · '+o.qty+' × '+o.name;record('supply',p,{sprite:s,qty:o.qty})
 };
 option('brush',99,'Painted ground');
 land.forEach((v,j)=>{if(v.block)blockedCodes.add(100+j);option('brush',100+j,'Crossroads · '+(v.label||v.base)+' / '+(v.parts.map(t=>t[0]).join(',')||'floor'))});
 recipes.forEach((r,j)=>{option('brush',1000+j,r.n+' · '+r.s);if(solids.has(r.s))blockedCodes.add(1000+j)});
 $('stamp').onclick=()=>{paintID=1000+recipes.indexOf(catalogPick);$('brush').value=paintID;$('catalog').close();editing(true)}
}
function trialWeapon(p){
 if(!p.hp)return;
 let {id,q,to,mode,issue}=strikePlan(p);if(issue){log(p,'Weapon FX · '+issue+'.');return}
 Client.attackVisual(p,mode,id,to,p.trail)
}
function kitFor(p,i){
 let kit=libraryData.kits[i];delete bagState[p.id];
 if(!kit){p.pace=407;bagFor(p);return}
 let bag=bagState[p.id]=Array(75).fill(null);
 for(let [slot,s,qty,eqp] of kit.slots)bag[slot]={...freshItem(s,qty),equip:!!eqp};
 p.pace=kit.pace
}
function loadKit(){
 let p=player(),i=+$('kitChoice').value;kitFor(p,i);
 if(p.build){
  // Supplied inventory fixtures replace both equipment and step time exactly.
  const g=p.build.gear;
  for(let k of qualitySlots)g[k]=newPiece('',false);
  for(const item of bagFor(p)){
   if(!item?.equip)continue;
   const m=gearBySprite.get(item.spr);if(!m)continue;
   const slot=m.slot==='accessory'?g.left.name?'right':'left':m.slot;
   g[slot]=newPiece(m.name,false)
  }
  p.build.offsets.pace=p.pace-derived(p.build).pace;recalc(p)
 }
 Client.pageBag(0);Client.actor(p.id).cur_speed=p.pace;saveRoster('bag',p);
 $('catalog').close();refresh();log(p,'loaded '+['the login inventory','the post-shot inventory','test supplies'][i]+' with a '+p.pace+' ms step.');record('inventory setup',p,{preset:i,weapon:weapon(p),pace:p.pace})
}

let editOrder=[],embedded={},last=0,acc=0;
function showSlots(p){
 editOrder=[...(p.order||[0,1,2,3,4,5,6,7])];
 const box=$('sortList');box.replaceChildren();
 const rows=spells.slice(0,8).map(([name,max],i)=>{
  let row=document.createElement('div');
  row.innerHTML='<small></small><canvas width="32" height="32" aria-hidden="true"></canvas><label for="lv'+i+'">'+name+'</label><select id="lv'+i+'" aria-label="'+name+' level"></select><button type="button" aria-label="Move '+name+' up">↑</button><button type="button" aria-label="Move '+name+' down">↓</button>';
  let input=row.querySelector('select');
  for(let n=0;n<=max;n++){
   let op=document.createElement('option');op.value=String(n);op.textContent=n?'T'+n:'Off';input.append(op)
  }
  input.value=String(p.lv[i]);input.onchange=labels;
  let icon=row.querySelector('canvas'),g=icon.getContext('2d');g.imageSmoothingEnabled=false;
  Client.tileAt(g,'item16',rule(p,i).icon,0,0);
  Array.from(row.querySelectorAll('button')).forEach((b,k)=>b.onclick=()=>{
   let a=editOrder.indexOf(i),t=a+(k?1:-1);if(t<0||t>=8)return;
   [editOrder[a],editOrder[t]]=[editOrder[t],editOrder[a]];sortRows();b.focus?.({preventScroll:true})
  });
  return row
 });
 function labels(){
  let count=0;
  editOrder.forEach((i,j)=>{
   let r=rows[i],l=+r.querySelector('select').value;
   r.classList.toggle('inactive',!l);r.querySelector('small').textContent=l?(hotkeys[count++]||'Click'):'—';
   let [up,down]=r.querySelectorAll('button');up.disabled=j===0;down.disabled=j===editOrder.length-1
  });
  let frost=+rows[5].querySelector('select').value,fire=+rows[7].querySelector('select').value;
  $('spellSummary').textContent='Frostbite '+(frost?'3 × '+frostReach(frost):'off')+'   ·   Firewall '+['off','3 tiles','5 tiles','8 tiles'][fire]
 }
 function sortRows(){for(let i of editOrder)box.append(rows[i]);labels()}
 $('maxSpells').onclick=()=>{rows.forEach((row,i)=>row.querySelector('select').value=String(spells[i][1]));labels()};
 $('refillStats').onclick=()=>{
  $('hp').value=$('max').value;$('myst').value=Math.max(2000,+$('myst').value||0)
 };
 sortRows()
}


// Roster edits go to the starting setup. A cast, a walk or a hit does not save a new starting position or resource balance.
const rosterPrefix='client-lab.setup.v1.',profileMemory=new Map();
let activePreset=8,customSetup=false,replayingOriginal=false,storageMode='',draftBefore;
