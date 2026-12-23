assert(!projectMode);
assert.equal(areaCopies.length,1);
openStartup();
assert.equal(sceneName,'Persistent');
assert.equal(mapKind,'excel');assert.equal(terrain.size,cross.cells.length);
assert.equal(stacks.size,crossLayout.stacks.length);
assert.equal(floors.get(1474),43);
console.log('PASS standalone rebuild restores a pinned project map without browser storage');
