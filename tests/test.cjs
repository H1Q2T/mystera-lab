const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),canv=require('@napi-rs/canvas');
const file=fs.readFileSync('dist/Mystera-Client-Lab.html','utf-8'),code=file.split('<script>')[1].split('</script>')[0];
// The native test canvas copies the entire source canvas per draw. Cache
// 32px crops from the two immutable scaled sprite sheets to avoid copying
// four megabytes per tile. Browser rendering uses its own canvas implementation.
const atlasCrops=new WeakMap();
const proto=Object.getPrototypeOf(canv.createCanvas(1,1).getContext('2d'));
const drawImage=proto.drawImage;
proto.drawImage=function(source,...args){
 if(args.length===8&&source.width===512&&source.height===2048&&source.getContext&&args[2]===32&&args[3]===32){
  let crops=atlasCrops.get(source);
  if(!crops)atlasCrops.set(source,crops=new Map());
  const [x,y]=args,key=y*512+x;
  if(!crops.has(key)){
   const tile=canv.createCanvas(32,32);
   tile.getContext('2d').putImageData(source.getContext('2d').getImageData(x,y,32,32),0,0);
   crops.set(key,tile)
  }
  return drawImage.call(this,crops.get(key),...args.slice(4))
 }
 return drawImage.call(this,source,...args)
};
let nodes={};
class Item{
constructor(){this.style={setProperty:()=>{}};this.classList={toggle:()=>{},add:()=>{},remove:()=>{}};this.children=[];this.items={};this.selectedIndex=0;this.value='0';this.checked=false}
append(...ar){for(let el of ar){this.children=this.children.filter(t=>t!==el);this.children.push(el)}}
prepend(...ar){this.children.unshift(...ar)}
get lastChild(){let obj=this;return {remove(){obj.children.pop()}}}
replaceChildren(){this.children=[]}
insertAdjacentHTML(where,c){let m=c.match(/id="(\w+)"/);if(m)nodes[m[1]]=new Item()}
set innerHTML(val){let m=val.match(/<input id="(lv\d+)"/);if(m)this.items.input=nodes[m[1]]=new Item();let sel=val.match(/<select id="(lv\d+)"/);if(sel)this.items.select=nodes[sel[1]]=new Item()}
setAttribute(){}removeAttribute(){} showModal(){this.open=true}close(){this.open=false}
querySelectorAll(k){return [new Item(),new Item()]}
querySelector(k){return this.items[k]??=k==='canvas'?canv.createCanvas(32,32):new Item()}
click(){this.onclick?.()}
}
for(let m of file.split('<script>')[0].matchAll(/<[^<>]+?\bid="([^"]+)"[^>]*>/g)){let k=m[1],x=nodes[k]=new Item();x.value=m[0].match(/value="([^"]*)"/)?.[1]||'0';x.checked=m[0].includes(' checked');if(m[0].startsWith('<canvas'))nodes[k]=canv.createCanvas(+(m[0].match(/width="(\d+)"/)?.[1]||300),+(m[0].match(/height="(\d+)"/)?.[1]||150))}
nodes.pageBanner.style={};nodes.arena.style={};nodes.preset.selectedIndex=8;nodes.hz.value='60';nodes.speed.value='1';nodes.authority.value='model';nodes.sheet.value='tile16';
let document={getElementById(id){assert(nodes[id],'missing '+id);return nodes[id]},createElement(k){return k==='canvas'?canv.createCanvas(32,32):new Item()},createTextNode(t){return t},querySelector(){return null}};
let harness={tiers:require('../sprite-settings.cjs').tiers,stockTests:!['write-project.js','read-project.js'].includes(require('node:path').basename(process.argv[2]||'')),window:{addEventListener(){}},console,document,Image:canv.Image,structuredClone,performance,requestAnimationFrame:()=>{},fs,assert};
if(process.env.LAB_TEST_ORIGIN){
 const base=process.env.LAB_TEST_ORIGIN;
 harness.fetch=(url,options)=>fetch(base+url,{...options,headers:{...options.headers,Origin:base}})
}
let code2=code.slice(0,code.lastIndexOf('boot().catch'))+`
(async()=>{
 await boot();
 assert.equal(JSON.stringify(tiers),JSON.stringify(Object.fromEntries(spells.map(([name,max])=>[name,max]))));
 for(let [i,[name,max]] of spells.entries())for(let v=1;v<=max;v++){
  const saved=savedSprites[spriteKey(i,v)];
  if(saved)for(let [field,id] of Object.entries(saved))assert.equal(activeProfile[i+'-'+v][field],id)
 }
 if(stockTests&&Object.keys(savedSprites).length){
  // The original animation fixtures assert the stock IDs. Exercise the
  // committed settings above, then isolate the reference data for these tests.
  activeProfile={};Client.reset();spellCards()
 }
 if(startupFile){
  const pinned=areaCopies.find(e=>e.key===startupFile);
  assert(pinned);assert.equal(sceneName,pinned.data.sceneName);
  console.log("PASS selected project startup map");
  $('preset').selectedIndex=8;scenario(true)
 }
 ${fs.readFileSync(process.argv[2]||'tests/new.js','utf8')}
})()`;
vm.runInNewContext(code2,harness,{filename:'lab.js'}).catch(e=>{console.error(e.stack.slice(0,1300));process.exitCode=1})
