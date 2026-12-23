const fs=require('node:fs');
const read=f=>fs.readFileSync(f,'utf8');
const encode=f=>fs.readFileSync(f).toString('base64');
const list=JSON.parse(read('assets/manifest.json'));
const pictures=Object.fromEntries(list.map(f=>[f,encode('assets/'+f)]));
const code=JSON.parse(read('src/order.json')).map(f=>read('src/'+f)).join('')
 .replace('@@sprites@@',()=>JSON.stringify(pictures));
new (require('node:vm').Script)(code);
const html=read('src/layout.html')
 .replace('@@css@@',()=>read('src/style.css'))
 .replace('@@js@@',()=>code)
 .replace(/@@(assets\/(?:logo|backdrop)\.webp)@@/g,(_,name)=>encode(name));
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/Mystera-Client-Lab.html',html);
console.log('Built standalone HTML with '+list.length+' sprites and sheets.');
