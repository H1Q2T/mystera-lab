const fs=require('node:fs'),path=require('node:path');
const {readSprites}=require('./sprite-settings.cjs');
function build(root=__dirname,token=null){
 const read=f=>fs.readFileSync(path.join(root,f),'utf8');
 const encode=f=>fs.readFileSync(path.join(root,f)).toString('base64');
 const list=JSON.parse(read('assets/manifest.json'));
 const pictures=Object.fromEntries(list.map(f=>[f,encode('assets/'+f)]));
 const safe=data=>JSON.stringify(data).replace(/</g,'\\u003c');
 const seed=name=>safe(JSON.parse(read('maps/seeds/'+name+'.json')));
 const shelf=fs.readdirSync(path.join(root,'maps'),{withFileTypes:true})
  .filter(e=>e.isFile()&&e.name.endsWith('.json')).map(e=>e.name).sort().map(f=>{
   const data=JSON.parse(read('maps/'+f));
   if(data.v!==2&&!['ml-map/1','lab-terrain/1'].includes(data.format))throw Error('Unsupported map '+f);
   return [f,data]
  });
 const startup=fs.existsSync(path.join(root,'maps/STARTUP'))?read('maps/STARTUP').trim():'';
 if(startup&&!shelf.some(([file])=>file===startup))throw Error('Missing startup map '+startup+'. Restore it or clear maps/STARTUP.');
 const values={players:safe(JSON.parse(read("config/players.json"))),calibration:safe(readSprites(root)),gale:seed('galebrook'),cross:seed('crossroads'),shelf:'JSON.parse('+safe(JSON.stringify(shelf))+')',sprites:safe(pictures),startup:safe(startup),project:safe(token)};
 const code=JSON.parse(read('src/order.json')).map(f=>read('src/'+f)).join('')
  .replace(/@@(players|calibration|gale|cross|shelf|sprites|startup|project)@@/g,(_,name)=>values[name]);
 new (require('node:vm').Script)(code);
 let html=read('src/layout.html');
 if(token)html=html.replace("connect-src 'none'","connect-src 'self'");
 return html.replace('@@css@@',()=>read('src/style.css'))
  .replace(/@@(assets\/(?:logo|backdrop)\.webp)@@/g,(_,name)=>encode(name)).replace('@@js@@',()=>code)
}
module.exports={build};
if(require.main===module){
 const html=build();
 fs.mkdirSync(path.join(__dirname,'dist'),{recursive:true});
 fs.writeFileSync(path.join(__dirname,'dist/Mystera-Client-Lab.html'),html);
 console.log('Built standalone HTML with project maps.');
}
