// The file contains just the changed fields, keyed by spell name and tier.
const fs=require('node:fs'),path=require('node:path');
const {randomUUID}=require('node:crypto');
const tiers={Dash:3,Disorient:3,Whirlwind:3,Shell:5,'Healing Rain':5,Frostbite:5,Intimidate:4,Firewall:3,Strike:1};
const keys=Object.entries(tiers).flatMap(([name,n])=>Array.from({length:n},(_,i)=>name+' '+(i+1)));
const isObject=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
function checkEntry(key,value){
 if(!keys.includes(key)||!isObject(value)||!Object.keys(value).length)throw Error('Invalid spell or level in config/sprites.json');
 const result={};
 for(const k of Object.keys(value).sort()){
  const id=value[k];
  if(!['icon','fx'].includes(k)||!Number.isInteger(id)||id>1023||id<(k==='icon'?0:-1023))throw Error('Invalid sprite ID in config/sprites.json for '+key);
  result[k]=id
 }
 return result
}
function readSprites(root){
 const file=path.join(root,'config','sprites.json');
 if(!fs.existsSync(file))return {};
 const settings=JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''));
 if(!isObject(settings))throw Error('Expected an object in config/sprites.json');
 return Object.fromEntries(Object.entries(settings).map(([k,v])=>[k,checkEntry(k,v)]))
}
function updateSprites(root,{key,previous,value}){
 if(!keys.includes(key))throw Error('Invalid spell level.');
 const next=value===null?null:checkEntry(key,value);
 const expected=previous===null?null:checkEntry(key,previous);
 const all=readSprites(root),current=all[key]??null;
 if(JSON.stringify(current)===JSON.stringify(next))return;
 if(JSON.stringify(current)!==JSON.stringify(expected)){
  throw Object.assign(Error('Sprite settings changed elsewhere. Reload before editing this level.'),{code:'STALE_SPRITES'})
 }
 if(next)all[key]=next;else delete all[key];
 const ordered=Object.fromEntries(keys.filter(k=>Object.hasOwn(all,k)).map(k=>[k,all[k]]));
 const dir=path.join(root,'config');
 fs.mkdirSync(dir,{recursive:true});
 if(!fs.lstatSync(dir).isDirectory())throw Error('Expected a regular config directory.');
 const tmp=path.join(dir,'.sprites-'+randomUUID()+'.tmp');
 try{
  fs.writeFileSync(tmp,JSON.stringify(ordered,null,2)+'\n',{flag:'wx'});
  fs.renameSync(tmp,path.join(dir,'sprites.json'))
 }finally{fs.rmSync(tmp,{force:true})}
}
module.exports={readSprites,updateSprites,tiers};
