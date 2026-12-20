const fs=require('fs'),assert=require('assert');
eval(fs.readFileSync('src/pixelfx/events.js','utf8'));
for(const type of ['hit','heavy','guard','parry','break','landing','wallBurst']){
  const e=pixelFxEvents.eventSpec(type,{x:12,y:24,d:-1,eventId:9,rank:3,element:'雷'});
  assert.equal(e.type,type);assert.equal(e.x,12);assert.equal(e.y,24);assert.equal(e.d,-1);assert(e.effect);assert(['back','front'].includes(e.layer));
}
assert.equal(pixelFxEvents.eventSpec('landing').anchor,'feet');
assert.equal(pixelFxEvents.eventSpec('wallBurst').anchor,'wall');
console.log('pixelfx-events: ok');
