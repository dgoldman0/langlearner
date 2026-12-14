const tracks=['words','sentences'];
assert.ok(!pack.verbs);
assert.equal(new Set(all.map(e=>e.id)).size,all.length);
for (const topic of tracks) {
 const ids=pack[topic].map(e=>e.id).sort();
 for(const mode of ['text','picture']){
  const boards=newMatch(topic,mode).rounds;
  assert.deepEqual([...boards.flatMap(r=>r.left)].sort(),[...ids]);
  for(const r of boards){
   assert.deepEqual([...r.left].sort(),[...r.right].sort());
   for (const side of sides(mode,false)){
    const phrases=r.left.map(id=>term(byId[id],side,mode));assert.equal(new Set(phrases).size,r.left.length)
   }
   assert.equal(match(r,{id:r.left[0],side:0}),'select');
   assert.equal(match(r,{id:r.left[1],side:1}),'miss');
   assert.equal(r.done.length,0);
   assert.equal(match(r,{id:r.left[0],side:1}),'correct');
   for(const id of r.left.slice(1)){
    assert.equal(match(r,{id,side:1}),'select');assert.equal(match(r,{id,side:0}),'correct')
   }
   assert.equal(r.done.length,r.left.length);
  }
 }
 for(const extra of [false,true]){
  const game=newBank(topic,extra);
  for(const t of game.turns){
   const e=byId[t.id],tokensNeeded=needed(e);
   assert.ok(images[e.image||e.id]);
   if(e.parts){
    assert.equal(e.parts.join('').replace('-',''),e.word);
    assert.equal(tokens(e.phrase)[0],e.word);
    assert.equal(e.parts[0],e.focus+'-');
    assert.ok(pack.cast.some(p=>p.name===e.actor))
   }
   assert.ok(e.phrase.toLowerCase().includes(e.focus.toLowerCase()),e.id);
   assert.ok(e.extra.every(v=>!tokensNeeded.includes(v)),e.id+' repeated distractor');
   assert.equal(t.tiles.length,tokensNeeded.length+(extra?2:0));
   t.chosen=tokensNeeded.map((_,i)=>i);
   if(!rightAnswer(t))assert.equal(submit(t),false);
   t.chosen=[];
   for(const v of tokensNeeded)hint(t);
   assert.equal(new Set(t.chosen).size,tokensNeeded.length);
   assert.equal(submit(t),true,e.id);
   for(const alt of (e.alternatives||[]))assert.deepEqual(tokens(alt).sort(),[...tokensNeeded].sort())
  }
 }
}
if(pack.variant){
 const vocabulary=new Set(packs.slice(0,packs.indexOf(pack)+1).flatMap(p=>p.words.map(e=>e.word)));
 for(const e of (pack.chapters?pack.words:all)){
  const text=tokens(e.phrase).concat(e.parts?[]:e.extra);
  for(const token of text)assert(vocabulary.has(token),e.id+' uses an untaught word: '+token);
  assert(e.translation&&e.note&&e.alt);
 }
 if(!pack.chapters){
  assert.equal(pack.words.length,15);
  assert.equal(pack.sentences.length,12);
  assert.equal(new Set(all.map(e=>e.image||e.id)).size,27);
 }
}
if(pack.chapters){
 assert.equal(pack.words.length,48);
 assert.equal(pack.words.filter(e=>e.parts).length,16);
 assert.equal(pack.sentences.length,32);
 assert.equal(new Set(all.map(e=>e.image||e.id)).size,all.length);
 assert.equal(new Set(all.map(e=>e.phrase)).size,all.length);
 for(const topic of ['words','sentences']){
  for(let part=1;part<=pack.chapters.length;part++){
   for(const mode of ['text','picture']){
    const game=newMatch(topic,mode,part);
    assert.equal(game.rounds.length,topic==='words'?2:1);
    for(const r of game.rounds){
     assert.equal(r.left.length,topic==='words'?3:4);
     assert(r.left.every(id=>byId[id].level===part));
    }
   }
   for(const extra of [false,true]){
    const g=newBank(topic,extra,part);
    assert.equal(g.turns.length,topic==='words'?6:4);
    assert(g.turns.every(t=>byId[t.id].level===part));
    for(const t of g.turns){
     const e=byId[t.id];
     const orders=e.parts?[e.parts.join(" ")]:[e.phrase,...(e.alternatives||[])];
     for(const a of orders){
      const tt=newTurn(e,extra);
      for(const part of tokens(a)){
       const pos=tt.tiles.findIndex((v,k)=>v===part&&!tt.chosen.includes(k));assert(pos>=0);
       tt.chosen.push(pos)
      }
      assert.equal(submit(tt),true,a)
     }
    }
   }
  }
 }
}
console.log(pack.title,all.length,'cards passed matching, picture, and word bank checks');
