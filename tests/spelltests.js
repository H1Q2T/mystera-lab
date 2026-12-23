function start(i){
 $('preset').selectedIndex=i;scenario();return ps
}
function frameCount(n){while(n-->0)tick()}
function output(name){render(performance.now());fs.writeFileSync('test-output/'+name+'.png',canvas.toBuffer('image/png'))}
function pass(s){console.log('PASS',s)}
function eq(a,b){assert.deepEqual(JSON.parse(JSON.stringify(a)),JSON.parse(JSON.stringify(b)))}
function state(kind){return Client.fxState().filter(f=>f.kind===kind)}
function close(a,b){assert(Math.abs(a-b)<1e-6,a+' <> '+b)}
const expected=[
 [[24,27],[25,27],[23,27],[24,28],[25,28],[23,28]],
 [[30,1],[30,0],[30,2],[31,1],[31,0],[31,2],[32,1],[32,0],[32,2],[33,1],[33,0],[33,2]],
 [[24,20],[25,21],[23,21]],
 [[24,19],[25,20],[23,20],[26,21],[22,21]],
 [[40,24],[39,25],[39,23],[38,26],[38,22],[36,24],[37,25],[37,23]]
];
const first=['frost','frost','slow_blaze','slow_blaze','slow_blaze','blaze','heal_up','bigwhirl','whirl','barrier','sprite_thrust'];
for(let j=0;j<spellTakes.length;j++){
 let [p,q]=start(16+j),t=spellTakes[j],fx=state(first[j]),z=fx[0],initial=Client.fxState();
 assert(z&&z.frame===1,'missing '+first[j]);
 assert.equal(order(p).indexOf(t.s),t.slot);
 assert(!Client.getButton(p,t.s).ready);
 assert.equal(weapon(p),t.q);assert.equal(p.myst,t.m);
 if(j<5){
  eq(fx.map(f=>[Math.floor(f.anchor[0]/32),f.anchor[1]/32]),expected[j]);
  if(j<2){
   frameCount(6);assert(state('frost').every(a=>a.n===5));assert.equal(z.life,90);
  }else{
   eq(fire.map(f=>[f.x,f.y]),expected[j]);
   for(let f of fire){assert(block(f.x,f.y));assert.equal(f.template,t.obj)}
   assert.equal(z.life,350);assert.equal(z.n,2);close(z.scale[1],.415);
   frameCount(13);assert.equal(state('slow_blaze')[0].n,5)
  }
 }
 if(j===5){eq([p.x,p.y,z.n,z.life],[35,8,4,60]);close(z.first[0],35*32+16+6*32/5+.001);close(z.first[3],.68)}
 if(j===6){assert.equal(p.hp,p.max);assert.equal(state('rain')[0].n,7);assert.equal(state('rain')[0].life,96);frameCount(18);assert.equal(state('heal_up')[0].n,19)}
 if(j===7){eq(z.scale,[5,5]);close(z.first[2],.3);assert.equal(z.life,20)}
 if(j===8){eq([p.x,p.y,q.x,q.y],[34,29,34,28]);eq(z.anchor,[1104,896]);close(z.first[2],.6)}
 if(j===9){eq(z.scale,[2,2]);assert.equal(z.life,360);p.x++;Client.sync(p);tick();assert.equal(state('barrier')[0].first[0],Client.actor(p.id).sx+Client.actor(p.id).spr.width/2)}
 if(j===10){assert.equal(z.first[4],7);assert.equal(z.first[2],.8);frameCount(8);assert.equal(state('sprite_thrust')[0].first[4],0);output('thrust');assert(!q.mute);frameCount(23);assert(q.mute>clock);assert(state('buff_up').length===1&&state('bigwhirl').length===1)}
 output('take'+j);
 frameCount(375);assert(!fire.length);assert.equal(Client.fxState().length,0);
 $('again').click();eq(initial,Client.fxState());pass('sample '+t.s+' lvl '+t.l+' · '+first[j]+', slots, particles, replay and cleanup')
}
let [p,q]=start(3);p.x=20;p.y=20;W=60;H=60;q.x=22;q.y=22;Client.reset();
for(let d=0;d<4;d++){
 p.face=d;for(let tier=1;tier<=3;tier++){
  p.lv[7]=tier;let cells=area(p,7),[a,b]=dir[d];
  assert.equal(cells.length,[3,5,8][tier-1]);
  for(let [x,y] of cells){assert.equal(Math.abs(x-p.x)+Math.abs(y-p.y),2);assert((x-p.x)*a+(y-p.y)*b>=[1,0,-2][tier-1])}
 }
 for(let tier=1;tier<=5;tier++){p.lv[5]=tier;assert.equal(area(p,5).length,3*(tier+1))}
}
pass('all facings and ranks, Frostbite and Firewall');
for(let id of [482,507,793,794]){
 setWeapon(p,id);let r=reachFor(p),cells=new Set(attackCells(p).map(([x,y])=>idOf(x,y)));
 for(let dx=-9;dx<=9;dx++)for(let dy=-9;dy<=9;dy++){
  if(!dx&&!dy)continue;
  q.x=p.x+dx;q.y=p.y+dy;
  let yes=Math.hypot(dx,dy)<=r&&Math.abs(dy)<=6;
  assert.equal(!rangedIssue(p,q),yes);assert.equal(cells.has(idOf(q.x,q.y)),yes)
 }
}
assert(!area(p,2).some(([x,y])=>x===24&&y===24));assert(area(p,2).some(([x,y])=>x===24&&y===20));
pass('1440 target offsets and radial Whirlwind');
[p,q]=start(3);p.lv[5]=3;p.lv[7]=3;Client.reset();$('frames').checked=true;cast(p,7);tick();assert.equal(fire.length,8);assert.equal(traces.at(-1).walls.length,8);assert.equal(traces.at(-1).combat[0].remaining.length,9);assert.equal(state('slow_blaze').length,8);
pass('free play, attack labels and frame observations');
[p,q]=start(8);changeView(true);output('play');let raw=canvas.toBuffer('image/png'),marked=composeCapture().toBuffer('image/png');assert(!raw.equals(marked));assert(canvas.toBuffer('image/png').equals(raw));fs.writeFileSync('test-output/marked.png',marked);changeView(false);assert(!gameView);
pass('separate gameplay and labeled export surfaces');
console.log('DONE spells')
