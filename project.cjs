// Local project mode. No Git commands or credentials.
const {updateSprites}=require('./sprite-settings.cjs');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const crypto=require('node:crypto');
const {build}=require('./build.cjs');
const MAX=64_000_000;
const mapFile=/^lab-[\w-]{0,40}-\d{10,16}-[a-z0-9]{1,16}\.json$/;
function start(port=4178,root=__dirname){
 const token=crypto.randomUUID();
 const dir=path.join(root,'maps');
 if(!fs.lstatSync(dir).isDirectory())throw Error('Use a regular maps directory.');
 const server=http.createServer(async(req,res)=>{
  const host='127.0.0.1:'+server.address().port;
  const reply=(status,msg,type='text/plain')=>{
   res.writeHead(status,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store',
    'X-Frame-Options':'DENY','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'});
   res.end(msg)
  };
  if(req.headers.host!==host)return reply(403,'Local access only.');
  try{
   if(req.method==='GET'&&req.url==='/')return reply(200,build(root,token),'text/html');
   if(req.method!=='POST'||!['/snapshot','/startup','/sprites'].includes(req.url))return reply(404,'Unknown route.');
   if(req.headers.origin!=='http://'+host||req.headers['x-lab-project']!==token||
      req.headers['content-type']!=='application/json')return reply(403,'Reload the lab and try again.');
   let length=0,chunks=[];
   for await(const chunk of req){
    length+=chunk.length;
    if(req.url==='/sprites'&&length>4096)return reply(413,'Sprite settings too large.');
    if(length>MAX)return reply(413,'Map exceeds 64 MB.');
    chunks.push(chunk)
   }
   const input=JSON.parse(Buffer.concat(chunks).toString('utf8'));
   if(req.url==='/sprites'){
    updateSprites(root,input);
    return reply(200,'Saved')
   }
   const {file,data}=input;
   if(typeof file!=='string')return reply(400,'Missing map name.');
   const startup=req.url==='/startup';
   if(startup){
    if(file!==''&&!fs.readdirSync(dir,{withFileTypes:true}).some(e=>e.isFile()&&e.name===file&&file.endsWith('.json')&&!/[\r\n]/.test(file)))return reply(400,'Save the map to this project first.')
   }else if(!mapFile.test(file)||data?.v!==2||!Array.isArray(data.players)||!data.players.length||
    !Array.isArray(data.terrain)||!Array.isArray(data.blocks)||
    !Number.isInteger(data.W)||!Number.isInteger(data.H)||data.W<17||data.H<9||data.W>500||data.H>500||
    typeof data.sceneName!=='string'||!data.sceneName.trim())return reply(400,'Invalid map snapshot.');
   const target=path.join(dir,startup?'STARTUP':file);
   const temp=path.join(dir,'.snapshot-'+crypto.randomUUID()+'.tmp');
   fs.writeFileSync(temp,startup?file+'\n':JSON.stringify(data)+'\n',{flag:'wx'});
   try{
    if(startup)fs.renameSync(temp,target);
    else fs.linkSync(temp,target) // Never replace an existing snapshot.
   }finally{fs.rmSync(temp,{force:true})}
   reply(200,'Saved')
  }catch(err){
   if(err.code==='STALE_SPRITES')return reply(409,err.message);
   if(req.url==='/sprites')return reply(400,'Could not save config/sprites.json. Check the IDs and project permissions.');
   if(err.code==='EEXIST')return reply(409,'Snapshot exists. Save a new copy.');
   reply(400,req.method==='GET'?err.message:'Could not write the map. Check project permissions.')
  }
 });
 return server.listen(port,'127.0.0.1')
}
module.exports={start};
if(require.main===module){
 const port=Number(process.env.PORT||4178);
 const server=start(port);
 server.on('error',err=>{
  if(err.code==='EADDRINUSE')console.error('Port '+port+' is busy. Close the other lab window and try again.');
  else console.error(err.message);
  process.exitCode=1
 });
 server.on('listening',()=>{
  const url='http://127.0.0.1:'+server.address().port+'/';
  console.log('Open '+url+'  •  Maps save into '+path.join(__dirname,'maps'));
  if(process.argv.includes('--open')){
   const file=process.platform==='win32'?'explorer.exe':process.platform==='darwin'?'open':'xdg-open';
   const browser=require('node:child_process').spawn(file,[url],{stdio:'ignore',detached:true});
   browser.on('error',()=>console.log('Open '+url+' in your browser.'));
   browser.unref()
  }
 });
}
