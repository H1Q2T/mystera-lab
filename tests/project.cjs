const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {start}=require('../project.cjs'),{build}=require('../build.cjs');
const {merge}=require('../tools/merge-crossroads.cjs');
const {promisify}=require('node:util'),exec=promisify(require('node:child_process').execFile);
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'Lab project test '));
async function test(){
 for(const file of ['src','assets','maps/seeds','config/players.json'])fs.cpSync(file,path.join(temp,file),{recursive:true});
 fs.mkdirSync(path.join(temp,'dist'));
 const seed=JSON.parse(fs.readFileSync('maps/seeds/crossroads.json'));
 const small={...seed,cells:seed.cells.slice(0,20)};
 const updated=merge(small,[{...seed,cells:[seed.cells[23],[0,2,0,[]]]}]);
 assert.equal(updated.cells.length,21);assert.deepEqual(updated.cells[0],seed.cells[0]);
 assert.throws(()=>merge(small,[{...small,name:'Wrong'}]));
 console.log('PASS Crossroads additions retain existing tiles and reject other zones');
 const server=start(0,temp);
 await require('node:events').once(server,'listening');
 try{
  const origin='http://127.0.0.1:'+server.address().port;
  const live=await (await fetch(origin)).text();
  assert(live.includes("connect-src 'self'"));
  fs.writeFileSync(path.join(temp,'dist/Mystera-Client-Lab.html'),live);
  const run=async(file,url='')=>{
   const args=[path.resolve('tests/test.cjs'),path.resolve(file)];
   const r=await exec(process.execPath,args,{cwd:temp,env:{...process.env,LAB_TEST_ORIGIN:url}});
   process.stdout.write(r.stdout)
  };
  await run('tests/write-project.js',origin);
  const file=fs.readFileSync(path.join(temp,'maps/STARTUP'),'utf8').trim();
  assert(file.startsWith('lab-Persistent-'));
  const entry=JSON.parse(fs.readFileSync(path.join(temp,'maps',file)));
  assert.equal(entry.sceneName,'Persistent');assert.equal(entry.mapKind,'excel');
  const saved=JSON.parse(fs.readFileSync(path.join(temp,'config/sprites.json')));
  assert.deepEqual(saved,{'Dash 3':{icon:777,fx:-451},'Healing Rain 5':{fx:0},'Frostbite 4':{icon:900},'Strike 1':{icon:620}});
  const html=build(temp);
  assert(html.includes("connect-src 'none'"));
  assert.doesNotMatch(html,/MediaRecorder|captureStream|composeCapture|LAB SIMULATION|PvP simulation|id="(?:capture|movieStatus|reviewVideo|still|simulationMenu|framing)"/i);
  assert.doesNotMatch(html,/id="(?:screenBar|leaveScreen|gameName|fitGame|fullGame|playGame)"/);assert.match(html,/id="playHeading"/);assert(html.includes('const projectToken=null'));
  fs.writeFileSync(path.join(temp,'dist/Mystera-Client-Lab.html'),html);
  await run('tests/read-project.js')
 }finally{server.close()}
}
test().catch(err=>{console.error(err.message);process.exitCode=1}).finally(()=>fs.rmSync(temp,{recursive:true,force:true}));
