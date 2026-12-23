const fs=require('node:fs');
const read=f=>fs.readFileSync(f,'utf8');
const encode=f=>fs.readFileSync(f).toString('base64');
const list=JSON.parse(read('assets/manifest.json'));
const pictures=Object.fromEntries(list.map(f=>[f,encode('assets/'+f)]));
// Embed local snapshots as JSON data, never as inline executable content.
const safe=data=>JSON.stringify(data).replace(/</g,'\\u003c');
const seed=name=>safe(JSON.parse(read('maps/seeds/'+name+'.json')));
const shelf=fs.readdirSync('maps').filter(f=>f.endsWith('.json')).sort().map(f=>{
 const data=JSON.parse(read('maps/'+f));
 if(data.v!==2&&data.format!=='ml-map/1')throw Error('Unsupported map '+f);
 return [f,data]
});
const code=JSON.parse(read('src/order.json')).map(f=>read('src/'+f)).join('')
 .replace('@@gale@@',()=>seed('galebrook'))
 .replace('@@cross@@',()=>seed('crossroads'))
 .replace('@@shelf@@',()=>safe(shelf))
 .replace('@@sprites@@',()=>JSON.stringify(pictures));
new (require('node:vm').Script)(code);
const html=read('src/layout.html')
 .replace('@@css@@',()=>read('src/style.css'))
 .replace('@@js@@',()=>code)
 .replace(/@@(assets\/(?:logo|backdrop)\.webp)@@/g,(_,name)=>encode(name));
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/Mystera-Client-Lab.html',html);
console.log('Built standalone HTML with '+list.length+' sprites and sheets.');
