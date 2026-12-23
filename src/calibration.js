// Hydrate before the first roster, map or hotbar is built. Keep balance fields
// in the session profile so sprite edits never freeze future model defaults.
const savedSprites=@@calibration@@;
const spriteKey=(i,v)=>spells[i][0]+' '+v;
function loadSpriteSettings(){
 for(let [i,[name,max]] of spells.entries())for(let v=1;v<=max;v++){
  const saved=savedSprites[spriteKey(i,v)];
  if(saved)activeProfile[i+'-'+v]={...defaults(i,v),...saved,...(i===8?{weaponTiming:true}:{})}
 }
 $('spriteHelp').textContent=projectMode
  ?'Apply saves icon and effect IDs for this level to config/sprites.json. Default removes the override. Other values apply to this session.'
  :'Apply changes this session. Open Start Lab.cmd to save sprite changes to the project.'
}
function spriteOverride(i,v,rule){
 if(!rule)return null;
 const result={},base=defaults(i,v);
 for(const key of ['icon','fx'])if(rule[key]!==base[key])result[key]=rule[key];
 return Object.keys(result).length?result:null
}
async function saveCalibration(reset){
 const i=+$('spellSelect').value,v=+$('rank').value,k=i+'-'+v;
 const key=spriteKey(i,v),previous=savedSprites[key]??null;
 let next;
 try{
  if(reset)delete activeProfile[k];
  else{
   const input={};
   for(const f of Object.keys(fields)){
    const value=$('cf'+f).value;
    if(String(value).trim()==='')throw Error('Check '+fields[f][2]);
    input[f]=value
   }
   if(i===8)input.weaponTiming=!activeProfile[k]||activeProfile[k].weaponTiming===true;
   next=fixRule(i,input);
   activeProfile[k]=next
  }
  Client.reset();spellCards();refresh();settings()
 }catch(err){$('ruleLabel').textContent=err.message;return}
 const status=$('spriteSave'),value=spriteOverride(i,v,next);
 if(!projectMode){status.textContent=key+' · Applied for this session';return}
 if(previous?.icon===value?.icon&&previous?.fx===value?.fx){
  status.textContent=key+' · Applied. Project sprites unchanged.';return
 }
 const buttons=[$('applyRule'),$('defaultRule')];
 buttons.forEach(b=>b.disabled=true);
 status.textContent=key+' · Saving sprites…';
 try{
  await projectWrite('sprites',{key,previous,value});
  if(value)savedSprites[key]=value;else delete savedSprites[key];
  status.textContent=key+' · '+(value?'Saved to config/sprites.json':'Restored original sprites in config/sprites.json')
 }catch(err){
  status.textContent=key+' · Applied in this tab only. '+err.message
 }finally{buttons.forEach(b=>b.disabled=false)}
}
