$('preset').selectedIndex=3;scenario(true);
let [p,q]=ps;
function place(x,y,v){paintID=v;gesture={changes:new Map()};paint(x,y);historyMap.push(gesture.changes);gesture=null}
function tap(x,y){assert(Client.hudDown(x,y));assert(Client.hudUp(x,y))}
function press(){Client.key(' ',true);tick();Client.key(' ',false);tick()}
p.face=1;let x=p.x+1,y=p.y,k=idOf(x,y);
place(x,y,4);assert(block(x,y,p));press();assert(!block(x,y,p));assert(gates.get(k).side);
assert.equal(p.x,x);assert.equal(Client.actor(p.id).fromx,x);assert.equal(structureAt(k,4).parts.length,0);
function leave(){p.x=x-1;p.y=y;p.face=1;Client.sync(p);tick();assert(block(x,y,p))}
leave();assert(gates.get(k).side);
let owner=p.id;gates.get(k).owner=q.id;p.team=1;press();assert(block(x,y,p));
p.team=0;press();assert(!block(x,y,p));leave();gates.get(k).owner=owner;p.team=1;
tap(620,337);assert(!block(x,y,p));
console.log('PASS instantaneous entry, hidden gate, owner, tribe and denied access');
let json=JSON.parse(JSON.stringify(exportState()));importState(json);assert(gates.get(k).side&&gates.get(k).open);
p=player();leave();place(x,y,0);assert(!gates.has(k));$('undo').click();assert(gates.has(k)&&!gates.get(k).open);
json.gates[0][1].owner=-4;assert.throws(()=>importState(json,true));
console.log('PASS gate map round trip, validation and undo');
p.x=x;p.y=y+1;p.face=0;Client.sync(p);press();assert(!gates.get(k).side);assert.equal(p.y,y);
place(5,4,13);place(9,4,11);place(6,6,10);place(7,6,9);place(8,6,10);
assert.equal(linkAt(idOf(6,6),817),idOf(7,6));assert.equal(structureAt(idOf(8,6),10).parts[0][0],818);
assert.equal(modelFor(11).parts.length,2);assert.equal(modelFor(13).parts.length,3);
p.x=6;p.y=5;p.face=2;Client.sync(p);press();assert.equal(traces.at(-1).event,"bellows");
place(7,6,0);assert.equal(linkAt(idOf(6,6),817),null);$("undo").click();
console.log("PASS pump linked bloomery and unlink on removal");
place(11,5,3);place(12,5,4);place(13,5,12);
render(performance.now());fs.writeFileSync('test-output/workshop.png',canvas.toBuffer('image/png'));
console.log('PASS clear gate axis on re-opening vertically, linked bellows, composite sprites');
let cv=document.createElement('canvas'),g=cv.getContext('2d');g.translate(32,0);ground(g,-1,0);assert.deepEqual([...g.getImageData(14,14,1,1).data],[0,0,0,255]);
console.log('PASS black map edge');
tap(20,19);tap(74,14);assert(Client.typing());$('talkInput').value='test';$('talkInput').onkeydown({key:'Enter',preventDefault(){}});assert.equal(traces.at(-1).packet.data,'/b test');assert(!Client.typing());
tap(628,16);assert.equal(Client.panelName(),'stat');Client.dismissPanel();tap(680,17);assert.equal(Client.panelName(),'menu');Client.dismissPanel();
tap(631,245);assert($('catalog').open);assert.equal($('category').value,'recipes');$('catalog').close();
assert(Client.hudDown(48,324));assert.equal(p.face,3);Client.hudUp(48,324);
console.log('PASS HUD chat cycle, Character, Menu, Craft and D-pad');
