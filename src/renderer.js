function terrainSprite(k){if(floors.has(k))return floors.get(k);let v=terrain.get(k)||0,m=modelFor(v);if(m)return m.base;if(missing(k))return 0;if(!v&&wall.has(k)&&W===17)return layoutSheet[1];return furniture.has(v)?v===24||v===22?10:21:assign[v]?.[0]==='tile16'?assign[v][1]:layoutSheet[v]}
function ground(g,x,y){
 let k=idOf(x,y),v=terrain.get(k)||0,b=wall.has(k),i=x*32,j=y*32;
 if(!inside(x,y)){rect(g,'#000',i,j,32,32);Client.tileAt(g,'tile16',16,i,j);return}
 if(drawBase(g,x,y,k,v,b))return;
 let onPhoto=photo&&x>=photo.x&&y>=photo.y&&x<photo.x+photo.w&&y<photo.y+photo.h;
 let code=assign[v]||['tile16',layoutSheet[v]],t=code[1];
 if(onPhoto)g.drawImage(photo.img,photo.left+(x-photo.x)*photo.s,photo.top+(y-photo.y)*photo.s,photo.s,photo.s,i,j,32,32);
 else if(furniture.has(v)||code[0]==='item16')Client.tileAt(g,'tile16',v===24||v===22?10:21,i,j);
 if(!(onPhoto&&!v)){
 if(!v&&b&&W===17)t=layoutSheet[1];
 if(code[0]==='tile16'&&flipTile&&altTiles[t]!==undefined)t=altTiles[t];Client.tileAt(g,code[0],t,i,j);if(!onPhoto&&!furniture.has(v)&&code[0]==='tile16')Client.edge(g,x,y)}
 if(!gameView&&b&&(showBlocks||(!blockedCodes.has(v)&&W>17&&!photo)))rect(g,'#e7695259',i,j,31,31);
 if(editWalls){g.strokeStyle='#ffefbe40';g.lineWidth=1;g.strokeRect(i+.5,j+.5,31,31)}
}
let groundCache={};
function paintGround(g,xx,yy){
 // Keep the frame loop independent of map area. Rebuild the visible background when tile state changes.
 let key=[xx,yy,gameView,flipTile,showBlocks,editWalls,W,H,JSON.stringify(assign)].join('|');
 if(editWalls||groundCache.key!==key||groundCache.map!==terrain||groundCache.photo!==photo||groundCache.art!==art.tile16||groundCache.item!==art.item16){
  let b=bg.getContext('2d');b.imageSmoothingEnabled=false;b.clearRect(0,0,bg.width,bg.height);b.save();b.translate(-xx*32,-yy*32);
  for(let y=yy;y<yy+14;y++)for(let x=xx;x<xx+25;x++)ground(b,x,y);
  // Composite captured parts after all background tiles, including offsets to the east and south.
  if(stacks.size)for(let y=Math.max(0,yy-5);y<Math.min(H,yy+19);y++)for(let x=Math.max(0,xx-5);x<Math.min(W,xx+30);x++){
   for(let [id,dx,dy,front] of stacks.get(idOf(x,y))||[])if(!front&&inside(x+dx,y+dy))signedTile(b,id,(x+dx)*32,(y+dy)*32)
  }
  b.restore();groundCache={key,map:terrain,photo,art:art.tile16,item:art.item16}
 }
 g.drawImage(bg,xx*32,yy*32)
}
function render(time){
 closeVacated();camera();preview(time);let g=ctx;g.imageSmoothingEnabled=false;g.fillStyle='#192334';g.fillRect(0,0,740,416);let [dx,dy]=Client.cameraPos(),xx=Math.floor(-dx/32),yy=Math.floor(-dy/32);g.save();g.translate(dx,dy);
 paintGround(g,xx,yy);
 if(!$('showFX').checked||$('inspect').checked)for(let f of fire)rect(g,'#e9693766',f.x*T,f.y*T,32,32);
 let p=player();drawReach(g,p);if(hover>=0&&p.hp&&$('inspect').checked)for(let [x,y] of area(p,hover)){rect(g,spells[hover][4]+'42',x*T,y*T,31,31)}
 if(aim&&(editWalls||$('inspect').checked)){g.strokeStyle=editWalls?'#f7bd78':'#ddd6a789';g.strokeRect(aim[0]*32+.5,aim[1]*32+.5,30,30)}
 Client.world(g);g.restore();Client.drawHud(g);
 if(!gameView)drawStamp(g);
 if(movie&&!movie.stopping)composeCapture(movie.layout)
}
function download(name,data){let u=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),4000)}
const fields={cd:[1,180000,'Cooldown · ms'],cost:[0,99999,'Myst cost'],reach:[0,16,'Range / half-width · tiles'],power:[0,1000,'Power'],duration:[0,180000,'Status · ms'],wind:[0,30000,'Intimidate windup · ms'],icon:[0,1023,'Item icon ID'],fx:[-1023,1023,'Effect sprite ID'],frames:[2,1200,'Effect life · frames']};
function settings(){
 $('picker').hidden=true;
 let i=+$('spellSelect').value,v=+$('rank').value||1,k=i+'-'+v,r=activeProfile[k]||defaults(i,v);
 for(let f of Object.keys(fields)){$('cf'+f).value=r[f]}
 $('cfwind').disabled=i!==6;$('cfreach').disabled=[1,3,5,8].includes(i);if(i===5)$('cfreach').value=frostReach(v);$('cfpower').disabled=i===6;$('cfduration').disabled=[0,1,2,4,8].includes(i);
 $('valueHelp').textContent=['Damage × attack. A recent hit or slow can reduce travel. Dash uses a copy of the caster at the default setting of 835. Other IDs override it.','Damage × attack. Needs an adjacent enemy.','Damage × attack. Circular area with a line-of-sight test.','Fraction absorbed. Values from 0 to 1.','Fraction of max HP for everyone in range. Values above 1 give flat HP.','Movement time multiplier. Minimum 1. Frostbite stays three tiles wide and reaches one tile beyond its tier.','Max-rank duration, windup and radius are estimates.','Fraction of max HP on placement. Radius 2 gives 3, 5 or 8 blocking tiles by tier.','A custom cooldown overrides weapon timing. Defaults are 1100 ms for bows, 1400 ms for Basic Whip and 1200 ms for Chain Whip.'][i];
 $('ruleLabel').textContent=activeProfile[k]?'Custom setting':'Model default';renderIcons()
}
function renderIcons(){let g=$('sample').getContext('2d');g.clearRect(0,0,84,38);for(let [j,f] of ['icon','fx'].entries()){let t=+$('cf'+f).value;if(Number.isInteger(t)&&Math.abs(t)<=1023)Client.tileAt(g,t<0?'tile16':'item16',Math.abs(t),j*44+4,3)}}
function listRanks(){let i=+$('spellSelect').value;$('rank').replaceChildren();for(let v=1;v<=spells[i][1];v++)option('rank',v,'Level '+v);$('rank').value=player().lv[i]||1;settings()}
function fixRule(i,r){
 let q={};for(let [f,[min,max]] of Object.entries(fields)){let a=Number(r[f]);if(!Number.isFinite(a)||a<min||a>max||f!=='power'&&!Number.isInteger(a))throw Error('Check '+fields[f][2]);q[f]=a}
 if((i===3||i===7)&&q.power>1||i===5&&q.power<1)throw Error('Check the power range.');return q
}
function chooseSprite(id){
 let c=$('pickCanvas'),isIcon=id==='cficon',sheet=$('pickSheet');$('picker').hidden=false;$('pickTitle').textContent=isIcon?'Slot icon':'Effect sprite';sheet.value=+$(id).value<0?'tile16':'item16';sheet.disabled=isIcon;
 function paint(){
 let k=sheet.value,g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.drawImage(art[k],0,0);let num=+$(id).value;
 if((num<0)===(k==='tile16')){let x=Math.abs(num)%16,y=Math.floor(Math.abs(num)/16);g.strokeStyle='#ffdc7f';g.strokeRect(x*16+.5,y*16+.5,15,15);$('atlasClip').scrollTop=(y-3)*c.getBoundingClientRect().width/16}
 }
 sheet.onchange=paint;
 function spriteIndex(e){let r=c.getBoundingClientRect();return Math.max(0,Math.min(1023,Math.floor((e.clientX-r.left)*16/r.width)+16*Math.floor((e.clientY-r.top)*64/r.height)))*(sheet.value==='tile16'?-1:1)}
 c.onmousemove=e=>$('pickID').textContent='#'+spriteIndex(e);
 c.onclick=e=>{$(id).value=spriteIndex(e);renderIcons();$('picker').hidden=true};paint()
}
function tune(){
 $('native').onchange=()=>canvas.style.maxWidth=$('native').checked?'740px':'none';
 $('pickIcon').onclick=()=>chooseSprite('cficon');$('pickFX').onclick=()=>chooseSprite('cffx');$('hidePick').onclick=()=>$('picker').hidden=true;

 for(let [k,[mn,mx,txt]] of Object.entries(fields))$('tuneFields').insertAdjacentHTML('beforeend','<label>'+txt+'<input type="number" id="cf'+k+'" min="'+mn+'" max="'+mx+'" step="'+(k==='power'?'any':1)+'" required></label>');
 spells.forEach((s,i)=>option('spellSelect',i,s[0]));$('spellSelect').value=0;
 $('tune').onclick=()=>{play(false);listRanks();$('rules').showModal()};
 $('spellSelect').onchange=listRanks;$('rank').onchange=settings;
 $('cficon').oninput=$('cffx').oninput=renderIcons;
 $('applyRule').onclick=()=>{try{let i=+$('spellSelect').value,v=+$('rank').value,ruleIn={};for(let f of Object.keys(fields))ruleIn[f]=$('cf'+f).value;
 activeProfile[i+'-'+v]=fixRule(i,ruleIn);Client.reset();spellCards();refresh();settings();$('ruleLabel').textContent='Applied · active effects reset'}catch(e){$('ruleLabel').textContent=e.message}};
 $('defaultRule').onclick=()=>{delete activeProfile[$('spellSelect').value+'-'+$('rank').value];Client.reset();spellCards();refresh();settings()};
 $('outRules').onclick=()=>download('Spell-Lab-Rules.json',{simulation:true,format:1,profile:activeProfile});
 $('inRules').onclick=()=>$('ruleFile').click();
 $('ruleFile').onchange=async e=>{try{let file=e.target.files[0];if(file.size>200000)throw Error();let m=JSON.parse(await file.text()),pr={};if(m.format!==1)throw Error();for(let [k,r] of Object.entries(m.profile)){if(!/^[0-8]-[1-5]$/.test(k)||+k[2]>spells[+k[0]][1])throw Error();pr[k]=fixRule(+k[0],r)}activeProfile=pr;Client.reset();spellCards();settings();refresh();$('ruleLabel').textContent='Loaded custom settings'}catch{$('ruleLabel').textContent='Invalid rules file.'}e.target.value=''};
 $('trace').onclick=()=>download('Spell-Lab-Trace.json',{simulation:true,client:'5.1.2 fallback',map:sceneName,grid:[W,H],viewport:[740,416],units:'tiles, px, ms',buffColumns:['shell','slow','mute','windup'],sourceSHA256:'13bdc70ea4b88e84861787aaad8f1078322227f16e0bc67e31056e9349667b97',sampleColumns:['id','x','y','spriteX','spriteY','direction','pose','foot','hp'],authority:$('authority').value,hz:+$('hz').value,lag:+$('lag').value,profile:activeProfile,frame:simFrame,time:clock,players:ps,events:traces});
 $('frame').onclick=singleFrame;
 $('authority').onchange=()=>{play(false);$('lag').disabled=strict();endTrial();pending=[];showPending();$('showFX').checked=!strict();$('policy').textContent=strict()?'Manual • confirm or reject casts in the log. Bots and model damage are off.':'Model • server results and uncaptured outcomes are estimates.';log(null,strict()?'Manual response mode.':'Local model enabled.')};
 $('hz').onchange=()=>{record('change frame rate',player(),{hz:+$('hz').value})};
 $('bag').onclick=()=>Client.key('tab',true);
}

let trial=null,due=[],armed=false;
const actions={press:'Press',accept:'Confirm',reject:'Reject',position:'Position',hp:'Set HP',effect:'Sample FX',control:'Take control',walk:'Move one tile',turn:'Turn',strike:'Weapon FX'};
const castEvents=['press','accept','reject','effect'],facingNames=['North','East','South','West'];
function makeTrial(){return {simulation:true,format:'client-lab-trial-1',start:structuredClone(exportState()),first:chosen,hz:+$('hz').value,rows:[],profile:structuredClone(activeProfile)}}
function trialText(m){$('eventMsg').textContent=m}
function setTrialFields(){
 let p=trial.start.players.find(q=>q.id===+$('whose').value)||trial.start.players[0];for(let [f,k] of [['eventHp','hp'],['eventX','x'],['eventY','y'],['eventFace','face'],['eventPace','pace']])$(f).value=p[k];
 let t=$('kindOf').value,where=t==='position';$('whichSpell').hidden=!castEvents.includes(t);$('whichHP').hidden=t!=='hp';$('whichX').hidden=$('whichY').hidden=$('whichPace').hidden=!where;$('whichFacing').hidden=!where&&t!=='walk'&&t!=='turn'
}
function trialIntro(){
 $('whose').replaceChildren();for(let p of trial.start.players)option('whose',p.id,p.name+' · '+p.id);
 $('whose').value=trial.first;$('kindOf').value='press';$('atTime').value=0;$('eventSpell').value=0;
 setTrialFields();drawEvents();trialText('')
}
function drawEvents(){
 $('eventRows').replaceChildren();$('baseLabel').textContent='Starting setup · '+trial.start.W+' × '+trial.start.H+' · '+trial.start.players.map(p=>p.name+' ('+p.x+', '+p.y+')').join(' / ')+' · '+trial.hz+' fps';
 for(let [index,a] of trial.rows.entries()){
 let row=document.createElement('div'),lab=document.createElement('span'),del=document.createElement('button'),editBtn=document.createElement('button'),p=trial.start.players.find(q=>q.id===a.id);
 let detail=castEvents.includes(a.type)?spells[a.spell][0]:a.type==='position'?'('+a.x+', '+a.y+') · '+facingNames[a.face]+' · '+a.pace+' ms':a.type==='hp'?a.hp:['walk','turn'].includes(a.type)?facingNames[a.face]:'';
 lab.textContent=a.at+' ms   ·   '+p.name+'   ·   '+actions[a.type]+' '+detail;del.textContent='×';del.title='Remove row';editBtn.textContent='Copy';
 del.onclick=()=>{trial.rows.splice(index,1);drawEvents()};editBtn.onclick=()=>{$('atTime').value=a.at;$('whose').value=a.id;$('kindOf').value=a.type;setTrialFields();for(let key of ['spell','x','y','hp','pace','face'])if(a[key]!=null)$('event'+key[0].toUpperCase()+key.slice(1)).value=a[key]};
 row.append(lab,editBtn,del);$('eventRows').append(row)
 }
}
function checkRow(a,t){
 function int(n,lo,hi){if(!Number.isInteger(n)||n<lo||n>hi)throw Error('Check the time and event values.')}
 let p=t.start.players.find(q=>q.id===a.id);if(!p||!Object.hasOwn(actions,a.type))throw Error('Check the event and player.');
 int(a.at,0,600000);if(castEvents.includes(a.type)){int(a.spell,0,7);if(!p.lv[a.spell])throw Error('Enable this ability in the starting setup first.')}
 if(a.type==='hp')int(a.hp,0,p.max);
 if(['position','walk','turn'].includes(a.type))int(a.face,0,3);
 if(a.type==='position'){int(a.x,0,t.start.W-1);int(a.y,0,t.start.H-1);int(a.pace,100,2000)}
}
function trialFire(){
 while(due.length&&due[0].at<=clock){
 let a=due.shift(),p=ps.find(q=>q.id===a.id);if(!p)continue;
 record('timeline',p,{cue:a});
 if(a.type==='strike')trialWeapon(p);
if(a.type==='control')select(p);
 if(a.type==='walk'||a.type==='turn'){if(!walk(p,a.face,a.type==='turn'))log(p,'could not move.')}
 if(a.type==='position'){Client.position(p,a.x,a.y,a.face,a.pace);log(p,'reported at '+a.x+', '+a.y+'.')}
 if(a.type==='hp'){let before=p.hp;p.hp=a.hp;Client.updateBar(p,before);log(p,'HP update · '+before+' → '+a.hp)}
 if(a.type==='press')Client.press(a.spell,p);
 if(a.type==='accept'||a.type==='reject'){
 let ticket=pending.find(q=>q.id===a.id&&q.i===a.spell);if(ticket)settle(ticket,a.type);else log(p,'no matching cast to answer.')}
 if(a.type==='effect')Client.fxCast(p,a.spell,rule(p,a.spell),{...p},area(p,a.spell),'cast',true)
 }
 if(armed){$('openTrial').textContent=due.length?'Timeline · '+due.length:'Timeline · done';if(!due.length)armed=false}
}
function endTrial(){due=[];armed=false;$('openTrial').textContent='Timeline'}
function trialControls(){
 spells.slice(0,8).forEach(([name],i)=>option('eventSpell',i,name));
 $('openTrial').onclick=()=>{play(false);if(!trial)trial=makeTrial();trialIntro();$('timeline').showModal()};
 $('leaveLab').onclick=()=>$('timeline').close();
 $('baseline').onclick=()=>{let t=makeTrial();for(let a of trial.rows)try{checkRow(a,t);t.rows.push(a)}catch{}let n=trial.rows.length-t.rows.length;trial=t;trialIntro();trialText('Captured current players, map, rules and frame rate.'+(n?' Removed '+n+' incompatible rows.':''))};
 $('demo').onclick=()=>{let p=trial.first,q=trial.start.players.find(b=>b.id!==p);
 if(!trial.start.players.find(b=>b.id===p).lv[0])return trialText('Enable Dash in the starting setup first.');
 trial.rows=[{id:p,type:'press',spell:0,at:0},{id:p,type:'accept',spell:0,at:150},{id:p,type:'effect',spell:0,at:150}];
 let source=trial.start.players.find(b=>b.id===p),[dx,dy]=dir[source.face],x=source.x+3*dx,y=source.y+3*dy;
 if(x>=0&&y>=0&&x<trial.start.W&&y<trial.start.H&&!trial.start.blocks.includes(x+y*trial.start.W)&&!trial.start.players.some(z=>z.x===x&&z.y===y))trial.rows.push({id:p,type:'position',at:150,x,y,face:source.face,pace:source.pace});
 if(q)trial.rows.push({id:q.id,type:'hp',at:200,hp:Math.max(0,q.hp-30)});drawEvents();trialText('Example values only. Change or remove rows before arming.')};
 $('empty').onclick=()=>{trial.rows=[];drawEvents();trialText('')};
 $('whose').onchange=$('kindOf').onchange=setTrialFields;
 $('appendEvent').onclick=()=>{try{
 let a={id:+$('whose').value,at:$('atTime').value===''?-1:+$('atTime').value,type:$('kindOf').value};
 for(let key of castEvents.includes(a.type)?['spell']:a.type==='hp'?['hp']:a.type==='position'?['x','y','face','pace']:['turn','walk'].includes(a.type)?['face']:[]){
 let val=$('event'+key[0].toUpperCase()+key.slice(1)).value;a[key]=val===''?-1:+val}
 checkRow(a,trial);if(trial.rows.length>=1000)throw Error('The limit is 1,000 rows.');trial.rows.push(a);trial.rows.sort((a,b)=>a.at-b.at);drawEvents();trialText('Added at '+a.at+' ms.')}catch(e){trialText(e.message)}};
 $('exportTrial').onclick=()=>download('Mystera-Trial.json',trial);
 $('importTrial').onclick=()=>$('trialFile').click();
 $('trialFile').onchange=async e=>{try{
 let f=e.target.files[0];if(!f||f.size>12000000)throw Error();let t=JSON.parse(await f.text());
 if(t.format!=='client-lab-trial-1'||![30,60,120,144].includes(t.hz)||!Array.isArray(t.rows)||t.rows.length>1000||!t.start.players.some(p=>p.id===t.first))throw Error();
 importState(t.start,true);let pr={};for(let [k,r] of Object.entries(t.profile)){if(!/^[0-8]-[1-5]$/.test(k)||+k[2]>spells[+k[0]][1])throw Error();pr[k]=fixRule(+k[0],r)}t.profile=pr;
 t.rows.forEach(a=>checkRow(a,t));t.rows.sort((a,b)=>a.at-b.at);trial=t;trialIntro();trialText('Trial ready to arm.')}catch{trialText('Choose a valid exported trial.')}e.target.value=''};
 $('arm').onclick=()=>{try{
 if(!trial.rows.length)return trialText('Add at least one event first.');
 trial.rows.forEach(a=>checkRow(a,trial));$('authority').value='manual';$('authority').onchange();$('hz').value=trial.hz;$('showFX').checked=trial.rows.some(a=>a.type==='effect'||a.type==='strike');activeProfile=structuredClone(trial.profile);
 importState(structuredClone(trial.start));select(ps.find(p=>p.id===trial.first));snapshot();due=structuredClone(trial.rows);armed=true;$('timeline').close();log(null,'Timeline armed. P runs it.');trialFire();refresh()
 }catch(e){trialText('Could not arm · '+e.message)}}
}

// Placed composites come from object definitions. Other icons are single-tile previews.
