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
   for(const alt of e.alternatives||[]){
    const altTurn=newTurn(e,extra);
    for(const v of tokens(alt)){
     const tile=altTurn.tiles.findIndex((x,i)=>x===v&&!altTurn.chosen.includes(i));
     assert(tile>=0,alt);
     altTurn.chosen.push(tile)
    }
    assert.equal(submit(altTurn),true,alt)
   }
  }
 }
}
if(pack.variant){
 // Only count vocabulary taught in this course, even when pack order changes.
 const vocabulary=new Set();
 for(const source of packs){
  if(source.language!==pack.language||source.ordinal>pack.ordinal||(source!==pack&&source.chapters))continue;
  for(const entry of source.words){
   vocabulary.add(entry.word);
   for(const form of entry.forms||[]){
    assert(form.focus&&form.word.includes(form.focus)&&form.meaning);
    vocabulary.add(form.word)
   }
  }
  for(const name of [...(source.properNames||[]),...(source.cast||[]).map(p=>p.name)]){
   for(const token of tokens(name))vocabulary.add(token)
  }
 }
 // Preserve only the additional forms in the original beach materials.
 // Story vocabulary is never counted as prior knowledge for Beginner.
 const legacyForms={
  'ceb-beach-1':'kinhason nagdagan naglakaw asul naglukso naglangoy milukso naglingkod nakita mipakpak kay mikatawa nabasa mipauli dihang misalop',
  'ceb-beach-story-preview-1':'nagdagan naglakaw kabhang mikatawa nabasa si maya milukso na tunob'
 };
 for(const form of legacyForms[pack.id]?.split(' ')||[])vocabulary.add(form);
 for(const e of (pack.chapters?pack.words:all)){
  const text=tokens(e.phrase).concat(e.parts?[]:e.extra);
  for(const token of text)assert(vocabulary.has(token),e.id+' uses an untaught word: '+token);
  assert(e.translation&&e.note&&e.alt);
 }
 if(pack.id==='hu-garden-story-1'){
  for(const e of pack.sentences)for(const tile of e.extra)assert(vocabulary.has(tile),e.id+' uses an untaught extra: '+tile)
 }
 if(!pack.chapters){
  assert.equal(pack.words.length,15);
  assert.equal(pack.sentences.length,12);
  assert.equal(new Set(all.map(e=>e.image||e.id)).size,27);
 }
}
if(['ceb-beach-story-preview-1','ceb-park-story-3','hu-garden-story-1'].includes(pack.id)){
 const park=pack.cover==='park';
 assert.equal(pack.chapters.length,8);
 assert.equal(pack.words.length,park?48:32);
 assert.equal(pack.words.filter(e=>e.parts).length,park?16:0);
 if(pack.language==='ceb'&&!park)assert.deepEqual(tokens('“Ako na pud!”'),['ako','na','pud']);
 if(pack.id==='hu-garden-story-1'){
  assert.equal(pack.variant,'Full story');
  assert.deepEqual(needed(byId['hu-story-s21']),['cirmos','hol','vagy']);
  assert.deepEqual(needed(byId['hu-story-s27']),['két','alma','helyett','két','kis','fül']);
  const basket=pack.words.find(w=>w.word==='kosár');
  for(const form of ['kosárba','kosárban','kosárból']){
   assert(basket.forms.some(f=>f.word===form));
   assert(all.some(e=>needed(e).includes(form)))
  }
  for(const [i,c] of pack.chapters.entries()){
   assert(c.title===pack.levels[i]&&c.a&&c.b&&c.enA&&c.enB&&c.tip)
  }
  for(const e of all){
   assert(e.alt&&e.translation&&e.note);
   if(e.exampleImage)assert(e.exampleImage.alt&&images[e.exampleImage.image])
  }
 }
 assert.equal(pack.sentences.length,32);
 assert.equal(new Set(all.map(e=>e.image||e.id)).size,all.length);
 assert.equal(new Set(all.map(e=>e.phrase)).size,all.length);
 for(const topic of ['words','sentences']){
  for(let part=1;part<=pack.chapters.length;part++){
   const sixWords=park&&topic==='words';
   for(const mode of ['text','picture']){
    const game=newMatch(topic,mode,part);
    assert.equal(game.rounds.length,sixWords?2:1);
    for(const r of game.rounds){
     assert.equal(r.left.length,sixWords?3:4);
     assert(r.left.every(id=>byId[id].level===part));
    }
   }
   for(const extra of [false,true]){
    const g=newBank(topic,extra,part);
    assert.equal(g.turns.length,sixWords?6:4);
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
if(pack.id==='hu-garden-basic-1'){
 assert(!pack.chapters);
 assert.deepEqual([...pack.levels].map((_,i)=>pack.sentences.filter(s=>s.level===i+1).length),[3,3,3,3]);
 assert(!all.some(e=>e.parts));
 assert.deepEqual(needed(byId['hu-s-04']),['az','alma','piros']);
 assert.deepEqual(needed(byId['hu-s-11']),['a','cica','a','kosárban','van']);
 assert.deepEqual(tokens('Ül a zöld kosárban.'.normalize('NFD')),['ül','a','zöld','kosárban']);
 for(const word of ['a','az','hol','van']){
  const card=pack.words.find(e=>e.word===word);
  assert.equal(term(card,'target','picture'),card.phrase)
 }
 for(const person of pack.cast){
  assert(images[person.portrait]);
  for(const x of person.examples)assert(pack.sentences.some(s=>s.phrase===x.text))
 }
}
if(pack.language==='ceb'&&pack.cover==='park'){
 const word=name=>pack.words.find(e=>e.word===name);
 const bird=word('langgam'), red=word('pula'), white=word('puti');
 assert.equal(bird.phrase,'usa ka langgam');
 assert.equal(bird.image,'lesson2-bird');
 for(const [card,cue,example] of [[red,'lesson2-tomato','lesson2-redball'],[white,'lesson2-egg','lesson2-rock']]){
  assert.equal(term(card,'target','picture'),card.word);
  assert.equal(term(card,'image','picture'),cue);
  assert.equal(card.exampleImage.image,example);
  assert.ok(card.exampleImage.alt && images[example]);
 }
 if(!pack.chapters){
  assert.equal(word('naglukso').image,'p-02');
  assert.equal(word('nagsayaw').image,'p-03');
  assert.equal(byId['basic-s12'].image,'lesson2-twobirds');
 }
 for(const r of newMatch('words','picture').rounds){
  const group=r.left.map(id=>byId[id].word);
  assert(!(group.includes('bola')&&group.includes('pula')));
  assert(!(group.includes('sapatos')&&group.includes('puti')));
 }
 // A previously saved exercise may have the old bird count or color noun.
 for(const extras of [false,true]){
  const state=initial(), key=extras?'words-extra':'words-exact';
  const game=state.drafts[key]=newBank('words',extras);
  const stable=game.turns[0]; stable.chosen=[1];
  game.index=game.turns.findIndex(t=>t.id===bird.id);
  const current=game.index;
  game.turns[current].tiles=['duha','ka','langgam',...(extras?['usa','mga']:[])];
  const color=game.turns.findIndex(t=>t.id===red.id);
  game.turns[color].tiles=['pula','nga','langgam',...(extras?['ka','puti']:[])];
  state.saved.push(bird.id);
  refreshDrafts(pack,state);
  assert.equal(game.index,current);
  assert.equal(game.turns[0],stable);
  assert.deepEqual(stable.chosen,[1]);
  assert.deepEqual(state.saved,[bird.id]);
  for(const n of [current,color]){
   const t=game.turns[n];
   for(const v of needed(byId[t.id]))hint(t);
   assert(submit(t));
  }
 }
}
console.log(pack.title,all.length,'cards passed matching, picture, and word bank checks');
