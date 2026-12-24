// Read only worksheet values. Never run spreadsheet formulas or fetch linked files.
async function openPlanner(buffer){
 const view=new DataView(buffer),u16=n=>view.getUint16(n,true),u32=n=>view.getUint32(n,true);
 const decode=new TextDecoder(),files=new Map();
 let end=buffer.byteLength-22;
 while(end>=0&&end>=buffer.byteLength-65557&&u32(end)!==0x06054b50)end--;
 mapCheck(end>=0&&u32(end)===0x06054b50,'Use an unencrypted .xlsx workbook.');
 let p=u32(end+16);
 for(let i=0;i<u16(end+10);i++){
  mapCheck(u32(p)===0x02014b50);
  let length=u16(p+28),path=decode.decode(buffer.slice(p+46,p+46+length));
  files.set(path,{offset:u32(p+42),type:u16(p+10),size:u32(p+20),raw:u32(p+24)});
  p+=46+length+u16(p+30)+u16(p+32)
 }
 async function xml(path){
  let file=files.get(path);mapCheck(file,'Missing workbook entry '+path);
  let {offset,type,size,raw}=file;
  mapCheck(raw<=48000000&&[0,8].includes(type)&&u32(offset)===0x04034b50,'Unsupported or oversized worksheet.');
  let at=offset+30+u16(offset+26)+u16(offset+28);
  let bytes=new Uint8Array(buffer,at,size);
  if(type===8){
   let stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
   bytes=new Uint8Array(raw);let pos=0,reader=stream.getReader();
   while(true){let {value,done}=await reader.read();if(done)break;bytes.set(value,pos);pos+=value.length}
   mapCheck(pos===raw)
  }
  let source=decode.decode(bytes);mapCheck(!/<!DOCTYPE/i.test(source));
  let doc=new DOMParser().parseFromString(source,'application/xml');
  mapCheck(!doc.querySelector('parsererror'),'Malformed worksheet XML.');return doc
 }
 const tags=(doc,name)=>Array.from(doc.getElementsByTagNameNS('*',name));
 const txt=node=>tags(node,'t').map(t=>t.textContent).join('');
 const shared=files.has('xl/sharedStrings.xml')?tags(await xml('xl/sharedStrings.xml'),'si').map(txt):[];
 const rel=new Map(tags(await xml('xl/_rels/workbook.xml.rels'),'Relationship').map(r=>[r.getAttribute('Id'),r.getAttribute('Target')]));
 let sheets=tags(await xml('xl/workbook.xml'),'sheet').map(s=>{
  let path=rel.get(s.getAttribute('r:id')||Array.from(s.attributes).find(a=>a.localName==='id')?.value)||'';
  path=path.startsWith('/')?path.slice(1):'xl/'+path;
  return {name:s.getAttribute('name'),async rows(){
   let grid=[];
   for(let c of tags(await xml(path),'c')){
    let ref=/^([A-Z]+)(\d+)$/.exec(c.getAttribute('r'));if(!ref)continue;
    let x=0;for(let ch of ref[1])x=x*26+ch.charCodeAt(0)-64;
    let y=+ref[2];if(x>550||y>600)continue;
    let t=c.getAttribute('t'),v=c.getElementsByTagNameNS('*','v')[0]?.textContent;
    if(t==='inlineStr')v=txt(c);else if(t==='s')v=shared[+v];
    if(v==null&&c.getElementsByTagNameNS('*','f').length)v='=';
    if(v!=null&&v!=='')(grid[y-1]??=[])[x-1]=v
   }
   return grid
  }}
 });
 mapCheck(sheets.length,'No worksheet found.');return sheets
}
function csvGrid(text){
 let first=text.split(/\r?\n/,1)[0],sep=first.includes('\t')?'\t':first.includes(';')?';':',';
 let rows=[],row=[],field='',quoted=false;
 for(let i=0;i<=text.length;i++){
  let c=text[i]??'\n';
  if(c==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++}else quoted=!quoted}
  else if(!quoted&&(c===sep||c==='\n')){
   row.push(field.trim());field='';
   if(c==='\n'){rows.push(row);row=[];mapCheck(rows.length<=250002,'Grid too large.')}
  }else field+=c
 }
 mapCheck(!quoted,'Unclosed quoted cell.');return rows
}
function readPlanner(grid,name){
 if(grid[0]?.[0]==='ML-LAYERS-1'){
  let [,w,h,partial,...bands]=grid[0],d=transferBase(+w,+h,name);d.partial=partial==='1';
  if(bands.length){
   d.groundBands=bands.map(s=>{const [end,kind]=s.split('=');return [+end,kind]});
   mapCheck(validateBands(d.groundBands,d.H)&&!d.partial,'Invalid terrain bands.');
   d.mapKind='game'
  }
  for(let [x,y,v,f,b] of grid.slice(2)){
   if(x===''&&y==null)continue;
   mapCheck(/^\d+$/.test(x)&&+x<d.W&&/^\d+$/.test(y)&&+y<d.H&&/^\d+$/.test(v)&&/^[01]$/.test(b),'Invalid layer row.');
   let k=+x+y*d.W;if(+v)d.terrain.push([k,+v]);if(f!=='')d.floors.push([k,+f]);if(+b)d.blocks.push(k)
  }
  return {data:spawnOnMap(d),label:'Layered CSV'}
 }
 let get=(r,c)=>String(grid[r]?.[c]??'').trim();
 let axis=(r,c,n)=>get(r,c)!==''&&Number(get(r,c))===n||get(r,c)==='=';
 let header=get(0,0)===''&&axis(0,1,0)&&axis(1,0,0)&&axis(0,2,1)&&axis(2,0,1);
 let w=0,h=0;
 if(header){
  while(w<500&&axis(0,w+1,w))w++;
  while(h<500&&axis(h+1,0,h))h++
 }else{w=Math.max(0,...grid.slice(0,501).map(r=>r?.length||0));h=grid.length}
 let d=transferBase(w,h,name),start=+header;
 let legacy=/wood wall/i.test(get(105,11))&&/stone wall/i.test(get(106,11));
 let group=[null,null,null],materials={wood:526,stone:1,clay:234};
 for(let i=h+start;i<grid.length;i++){
  let row=grid[i]||[],s=row.join(' ').toLowerCase();
  if(!s.includes('floor under'))continue;
  let col=row.findIndex(v=>/floor under/i.test(v));
  let choice=row.slice(col+1).map(v=>materials[String(v).trim().toLowerCase()]).find(Number.isInteger);
  if(choice!=null)group[s.includes('door')?2:s.includes('through')?1:0]=choice
 }
 let legacyMap=[0,2,1,19,11,3,14,6,5,99,99,99,99,4,18,23,13,27,12,12,28];
 let errors=[],approx=new Set();
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let raw=get(y+start,x+start);if(!raw||Number(raw)===0)continue;
  if(legacy&&raw.toLowerCase()==='hole'){approx.add('hole → stairs');d.terrain.push([x+y*w,22]);continue}
  let n=Number(raw),v=legacy?legacyMap[n]:n,k=x+y*w;
  if(!Number.isInteger(v)||v<1||v>29&&!(v in surfaces)&&v!==99){if(errors.length<4)errors.push(x+','+y+' ('+raw.slice(0,15)+')');continue}
  let f=surfaces[v]??group[underGroup(v)];
  if(legacy){
   if(n===18)f=1;if(n===19||n===10)f=526;
   let extras={9:[],10:[[890,0,0,0],[1,0,0,0]],11:[[-10,0,0,0]],12:[[972,0,0,0]],15:[[941,0,0,0]],20:[[-432,0,0,0]]};
   if(extras[n]){approx.add(n);d.stacks.push([k,extras[n]])}
  }
  if(f!=null)d.floors.push([k,f]);
  d.terrain.push([k,v]);if(blockedCodes.has(v)||legacy&&n===12)d.blocks.push(k)
 }
 mapCheck(!errors.length,'Unrecognized cells at '+errors.join(' · '));
 mapCheck(header||d.terrain.length,'Choose a worksheet with a map grid.');
 let label=legacy?'UW legend'+(approx.size?' · estimated art for codes '+[...approx].join(', '):''):'Gale legend · walls / fixtures / doors '+group.map(v=>v??'default').join(' / ');
 return {data:spawnOnMap(d),label}
}
