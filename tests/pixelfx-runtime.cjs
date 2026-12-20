const fs=require('fs'),assert=require('assert');
eval(fs.readFileSync('src/pixelfx/events.js','utf8'));eval(fs.readFileSync('src/pixelfx/runtime.js','utf8'));
let updates=0,draws=[];const registry={'hit-spark':o=>({update(){updates++},draw(ctx,s){draws.push([ctx,s.eventId,o.seed])},done(){return updates>2}})};
const host=new FxHost({registry,matchSeed:42});const item=host.emit('hit',{x:10,y:20,eventId:7});
assert(item);assert.equal(item.seed,pixelFxSeedOf(42,7));host.update();host.draw('front','ctx');assert.deepEqual(draws[0],['ctx',7,item.seed]);
host.pause();host.update();assert.equal(updates,1);host.pause(false);host.update();host.update();assert.equal(host.size(),0);console.log('pixelfx-runtime: ok');
