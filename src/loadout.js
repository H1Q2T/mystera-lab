
// Build edits live on a draft until Apply, just like spell slots.
let draftBuild, tuningDraft, draftFood;
function editBuild(p) {
 draftFood=p.food??100;draftBuild=structuredClone(p.build);tuningDraft={...battleTuning};
 $('buildPanel').open=false;
 $('creatureMode').checked=p.creature==='Creeper';
 $('maxBuild').onclick=()=>{
  draftFood=100;draftBuild=newBuild();$('myst').value=defaultMyst;$('maxSpells').click();
  $('creatureMode').checked=false;showBuild();calculateDraft(true)
 };
 $('baseBuild').onclick=()=>{draftFood=100;draftBuild=newBuild(false);draftBuild.level=60;$('myst').value=25;showBuild();calculateDraft(true)};
 $('exportNumbers').onclick=()=>download('Mystera-Player-Data.json',playerData);
 showBuild()
}
function calculateDraft(fill=false){
 if(!draftBuild)return;
 const s=derived(draftBuild),full=fill||+$('hp').value===+$('max').value;
 for(let k of ['max','pace','atk','def'])$(k).value=Math.max(k==='def'?0:k==='pace'?100:1,s[k]+(draftBuild.offsets[k]||0));
 $('hp').value=full?$('max').value:Math.min(+$('hp').value,+$('max').value);
 previewBuild()
}
function previewBuild(){
 const b=draftBuild,s=derived(b),weapon=gearByName.get(b.gear.weapon.name);
 const req=Math.max(0,...equipped(b).map(a=>equipmentLevel(a)??0));
 $('buildInfo').textContent=s.armor+' · '+armorMitigation(s,+$('def').value).toFixed(1)+'% mitigation before penetration · '+s.profile.approx_def_for_full_mitigation_at_100+' DEF cap at skill 100 · '+s.interval+' ms · '+s.crit+'% crit · '+s.block+'% block · '+Math.min(100,s.piercing+s.innate)+'% pierce · '+s.speed+' speed · '+s.profile.wiki_combat_speed_delta+' armor speed modifier in combat.'+
  (playerData.weapon_classes[weapon?.category]?.two_handed?' Shield inactive with this weapon.':'')+
  (b.level<req?' Level '+req+' required in game. Lab permits testing below that level.':'')+
  (equipped(b).some(a=>equipmentLevel(a)==null)?' Some equip levels are unknown.':'');
}
function showBuild(){
 const b=draftBuild,node=$('buildForm');node.replaceChildren();
 $('buildInfo').textContent=b?'':'This roster uses the original fixed stats. Choose a preset to enable equipment calculations.';
 if(!b)return;
 function group(title){
  const el=document.createElement('details'),head=document.createElement('summary'),box=document.createElement('div');
  head.textContent=title;box.className='fields';el.append(head,box);node.append(el);return box
 }
 function field(parent,label,value,kind,fn,min=0,step=1){
  const row=document.createElement('label'),list=Array.isArray(kind),input=document.createElement(list?'select':'input');
  row.textContent=label;
  if(list){for(const x of kind){const c=document.createElement('option');c.textContent=x||'None';c.value=x;input.append(c)}input.value=value}
  else if(kind==='check'){input.type='checkbox';input.checked=value;row.className='checks'}
  else{input.type='number';input.min=min;input.max=kind;input.step=step;input.value=value;input.required=true}
  input.onchange=()=>{if(input.validity&&!input.validity.valid)return;fn(kind==='check'?input.checked:list?input.value:+input.value);calculateDraft()};
  row.append(input);parent.append(row)
 }
 const ranks=group('Level & upgrades');
 field(ranks,'Serenity in Wellington',!!b.serenity,'check',x=>b.serenity=x);
 field(ranks,'Logic myst buff (24 h)',!!b.logicMyst,'check',x=>b.logicMyst=x);
 field(ranks,'Food %',draftFood,100,x=>draftFood=x,0,'any');
 field(ranks,'Level',b.level,3000,x=>b.level=x);
 field(ranks,'Reincarnations',b.lives,1000,x=>b.lives=x);
 for(const u of progression)field(ranks,u.name+(u.rank_cap?' / '+u.rank_cap:' *'),b.ranks[u.name],tierLimit(u),x=>b.ranks[u.name]=x);
 const traits=group('Traits');
 for(const {name} of playerData.traits)field(traits,name,b.traits.includes(name),'check',on=>{b.traits=b.traits.filter(n=>n!==name);if(on)b.traits.push(name)});
 const skill=group('Skill levels & blue stars');
 for(const n of jobNames){
  field(skill,n,b.skills[n],100,x=>b.skills[n]=x);
  field(skill,'Blue stars',b.stars[n]||0,10,x=>b.stars[n]=x)
 }
 for(const [i,k] of qualitySlots.entries()){
  let a=b.gear[k],slot=i>=3?'accessory':k;
  const g=group(['Weapon','Armor','Offhand','Accessory 1','Accessory 2'][i]+' · '+(a.name||'None'));
  const opts=playerData.equipment.filter(m=>m.slot===slot).map(m=>m.name);
  field(g,'Item',a.name,['',...opts],v=>{
   b.gear[k]=newPiece(v,true);showBuild();
   if(node.children[i+3])node.children[i+3].open=true
  });
  if(!a.name)continue;
  const m=gearByName.get(a.name),cap=playerData.weapon_classes[m.category]?.two_handed?10:5;
  if(a.name!=='Glasteel Hammer'){
   field(g,'Quality +',a.quality,3,x=>a.quality=x);
   field(g,'Ruby ATK',a.attack,cap,x=>a.attack=x);
   field(g,'Emerald DEF',a.defense,cap,x=>a.defense=x);
   field(g,'Skill',a.skill,jobNames,x=>a.skill=x);
   field(g,'Bonus',a.bonus,cap*2,x=>a.bonus=x);
  }
  for(const {name:n} of playerData.runes)field(g,n,a.runes[n],cap,x=>a.runes[n]=x);
 }
 const t=group('Fight assumptions · shared for this session');
 for(let [k,label,limit,step] of [['hitRolls','Check accuracy','check'],['baseHit','Base hit %',200,1],['critical','Critical ×',10,.1],['variance','Damage ±',100,1],['recovery','Frostbite recovery / step',600,1],
 ['regenPct','Regen % HP per action',1,.01],['foodCost','Food points per action',100,.01],
 ['starvePct','Starving % HP per action',100,.01],
 ['poisonDps','PvP blade poison HP/s',9999,1],['poisonPct','Creature poison %/s',100,.1],
 ['poisonSeconds','Poison seconds (0 off)',600,1],['intimidateDodge','Dodge penalty',100,1]])
  field(t,label,tuningDraft[k],limit,v=>tuningDraft[k]=v,0,step);
 previewBuild()
}
function applyBuild(p){
 p.creature=$('creatureMode').checked?'Creeper':undefined;
 if(!draftBuild)return;
 p.food=draftFood;p.build=structuredClone(draftBuild);battleTuning={...tuningDraft};
 let a=derived(p.build);
 for(let k of ['max','def','atk','pace'])p.build.offsets[k]=p[k]-a[k];
 recalc(p);bagLoadout(p);
}
$('editForm').addEventListener?.('invalid',e=>{
 for(let el=e.target;el&&el!==$('editForm');el=el.parentElement)if(el.tagName==='DETAILS')el.open=true
},true);
