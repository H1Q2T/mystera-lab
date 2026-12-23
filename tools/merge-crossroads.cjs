const fs=require('node:fs'),path=require('node:path');
const src=path.join(__dirname,'../maps/seeds/crossroads.json');
function merge(base,extra){
 const cells=new Map(base.cells.map(c=>[c[0],c]));
 for(const part of extra){
  for(const key of ['format','name','W','H','level'])if(part[key]!==base[key])throw Error('Different capture '+key);
  for(const cell of part.cells){
   const [k,f,b,parts]=cell;
   const sprite=n=>Number.isInteger(n)&&Math.abs(n)<=1023;
   if(cell.length!==4||!Number.isInteger(k)||k<0||k>=base.W*base.H||!sprite(f)||f<0||![0,1].includes(b)||
     !Array.isArray(parts)||parts.length>96||!parts.every(p=>Array.isArray(p)&&p.length===4&&sprite(p[0])&&Number.isInteger(p[1])&&Math.abs(p[1])<=32&&Number.isFinite(p[2])&&Math.abs(p[2])<=32&&[0,1].includes(p[3])))throw Error('Invalid capture cell '+k);
   if(!cells.has(k))cells.set(k,cell)
  }
 }
 return {...base,cells:[...cells.values()].sort((a,b)=>a[0]-b[0])}
}
module.exports={merge};
if(require.main===module){
 const paths=process.argv.slice(2);
 if(!paths.length)throw Error('Supply one or more Crossroads capture JSON files.');
 const read=f=>JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''));
 const old=read(src),merged=merge(old,paths.map(read));
 if(merged.cells.length>old.cells.length){
  fs.writeFileSync(src+'.tmp',JSON.stringify(merged),{flag:'wx'});
  fs.renameSync(src+'.tmp',src)
 }
 console.log('Added '+(merged.cells.length-old.cells.length)+' tiles. '+merged.cells.length+' / '+merged.W*merged.H+' captured.')
}
