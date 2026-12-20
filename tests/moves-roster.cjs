const fs=require('fs'),assert=require('assert');
eval(fs.readFileSync('src/moves/presentation.js','utf8'));
for(let kind=0;kind<10;kind++){
  const row=movePresentation.table[kind];
  assert(row.identity);assert(row.j1);assert(row.shot);assert(row.up);
}
const row=movePresentation.registerHero(3,{name:'雷千绝',title:'鸣川',tip:'挑空追击'});
assert.equal(row.identity.name,'雷千绝');assert.equal(row.identity.title,'鸣川');assert.equal(row.identity.role,'挑空追击');
console.log('moves-roster: ok');
