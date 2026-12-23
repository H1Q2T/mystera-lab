// Run in the game page after entering a map. No network or movement commands.
// Collects only the client's current local map window. Save before closing the page.
(()=>{
 'use strict';
 const w=window;
 if(document.getElementById('mlSurvey'))return;
 const title=()=>String(w.jv?.map_title?.text||'').trim();
 const W=w.MAP_WIDTH,H=w.MAP_HEIGHT,name=title(),level=w.dlevel;
 if(!w.map_index||!w.map||!w.jv||!Number.isInteger(w.mx)||!Number.isInteger(W)||!Number.isInteger(H)||!name)
   throw Error('Enter a map first. This tool needs the map globals in the supplied web client.');
 const rows=Object.create(null),cells={
  size:0,set(k,v){if(!(k in rows))this.size++;rows[k]=v},values(){return Object.values(rows)}
 },panel=document.createElement('div');
 panel.id='mlSurvey';
 panel.style.cssText='position:fixed;right:10px;bottom:10px;z-index:2147483647;background:#152529;color:#ecfffa;border:1px solid #678985;padding:10px;font:13px system-ui;max-width:330px;border-radius:6px';
 document.body.append(panel);
 const line=document.createElement('div'),note=document.createElement('div');
 panel.append(line,note);
 const overview=document.createElement('canvas');
 overview.width=W;overview.height=H;
 overview.style.cssText='display:block;width:144px;max-height:144px;image-rendering:pixelated;background:#10181a;margin:5px auto';
 panel.append(overview);
 const pen=overview.getContext('2d');
 function button(label,fn){
  const b=document.createElement('button');b.textContent=label;b.type='button';
  b.style.cssText='margin:6px 4px 0 0;background:#345457;color:white;border:1px solid #809999;padding:4px;cursor:pointer';
  b.onclick=fn;panel.append(b);return b
 }
 function pieces(o){
  if(!o.build)return [[Number(o.sprite),0,0,0]];
  const parts=[];let x=0,y=0;
  for(let t of String(o.build).split(',')){
   if(t==='n'){y--;continue}if(t==='s'){y++;continue}
   if(t==='w'){x--;continue}if(t==='e'){x++;continue}
   let off=0;
   t=t.replace(/([otq])([^|]*)\|/g,(_,tag,value)=>{if(tag==='o')off=Number(value);return ''});
   let id=Number(t.replace(/[abf]/g,''));
   parts.push([id,x,y+off/32,+t.includes('f')])
  }
  return parts
 }
 let paused=false,prev='',stable=0;
 function scan(){
  if(paused||w.jv?.transition)return;
  if(title()!==name||w.dlevel!==level||w.MAP_WIDTH!==W||w.MAP_HEIGHT!==H){
   paused=true;toggle.textContent='Resume';note.textContent='Map changed. Save this map and restart for another.';return
  }
  const {mx,my,jv,map,map_index}=w,rows=jv.update_map_height,cols=jv.update_map_width;
  if(!Number.isInteger(rows)||!Number.isInteger(cols)||rows*cols>10000||!Number.isInteger(my)||!Number.isInteger(mx))return;
  const pos=mx+','+my;
  if(pos!==prev){prev=pos;stable=0}
  if(++stable<2&&!cells.size)return;
  let skipped=0;
  for(let a=0;a<cols;a++)for(let b=0;b<rows;b++){
   let x=mx+a,y=my+b;
   if(x<0||y<0||x>=W||y>=H)continue;
   const obj=map_index[x*10000+y],floor=map[a*rows+b]?.spr;
   if(!obj||!Array.isArray(obj.o)||!Number.isInteger(floor)||floor<0||floor>1023||obj.o.some(o=>+o.x!==x||+o.y!==y)){skipped++;continue}
   const parts=obj.o.flatMap(pieces);
   if(parts.length>96||parts.some(([id,i,j])=>!Number.isInteger(id)||Math.abs(id)>1023||!(Math.abs(i)<=32&&Math.abs(j)<=32))){skipped++;continue}
   const blocked=!!obj.block||floor===325||!!w.cur_wall&&floor===w.cur_wall;
   const k=y*W+x;
   cells.set(k,[k,floor,+blocked,parts]);
   pen.fillStyle=blocked?'#c18556':'#71c6a9';pen.fillRect(x,y,1,1)
  }
  line.textContent=name+' · '+cells.size+' / '+(W*H)+' tiles · '+(100*cells.size/(W*H)).toFixed(1)+'%'+(skipped?' · skipped '+skipped:'')
 }
 const data=()=>JSON.stringify({format:'ml-map/1',name,W,H,level:String(level??''),cells:[...cells.values()]});
 const toggle=button('Pause',()=>{paused=!paused;toggle.textContent=paused?'Resume':'Pause';note.textContent=paused?'Paused':'';scan()});
 button('Coverage',()=>{overview.style.display=overview.style.display==='none'?'block':'none'});
 button('Copy JSON',async()=>{try{await navigator.clipboard.writeText(data());note.textContent='Copied'}catch{note.textContent='Clipboard unavailable. Use Save JSON.'}});
 button('Save JSON',()=>{
  let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data()],{type:'application/json'}));
  a.download=name.replace(/[^\w-]/g,'_')+'-'+cells.size+'-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 });
 button('Close',()=>{if(!cells.size||confirm('Discard this in-memory capture? Save JSON first to keep it.')){clearInterval(timer);panel.remove()}});
 line.textContent='Reading map…';const timer=setInterval(scan,220);scan()
})();
