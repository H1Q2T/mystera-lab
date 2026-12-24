require('./capture.cjs');
const {spawnSync}=require('node:child_process');
require('node:fs').mkdirSync('test-output',{recursive:true});
for(const name of ["balance","wiki","players","updates","travel","new","world-maps","crossroads","vault","layers", "extra", "profiletest", "spelltests", "part0", "part1", "part2", "part3"]){
 const result=spawnSync(process.execPath,['--max-old-space-size=320','tests/test.cjs','tests/'+name+'.js'],{stdio:'inherit'});
 if(result.status!==0)process.exit(1);
}
