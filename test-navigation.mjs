import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';

const files=process.argv.slice(2);
for(const file of files.length ? files : ['dist/index.html','dist/Baybay-Cebuano.html','dist/beach-story/index.html','dist/Sa-baybayon-story.html']){
 const html=readFileSync(file,'utf8');
 const source=id=>html.split('<script id="'+id+'"')[1].split('</script>')[0].replace(/^[^>]*>/,'');
 const {packs,images}=JSON.parse(source('content'));
 const program=source('program');
 assert.doesNotMatch(program,/location\s*\.\s*(reload|assign|replace)\s*\(|location\.(hash|href)\s*=[^=]/);
 for(const p of packs){
  for(const e of [...p.words,...p.sentences]){
   const webp=Buffer.from(images[e.image||e.id].split(',')[1],'base64');
   assert.equal(webp.subarray(8,12).toString(),'WEBP');
  }
 }
 for(const mode of ['sandbox','file','browser']){
  let root={innerHTML:'',querySelectorAll(){return []}},events={},dialog={
   ...root,open:false,close(){this.open=false},showModal(){this.open=true},addEventListener(){}
  };
  const start=html.match(/data-start="([a-z0-9_-]+)"/)?.[1];
  const document={documentElement:{dataset:{start}},querySelector:s=>s==='dialog'?dialog:root,
   getElementById:id=>({textContent:source(id)}),addEventListener:(name,cb)=>events[name]=cb};
  let attempts=0,hash='';
  const location={get hash(){return hash},protocol:mode==='file'?'file:':'https:',reload(){throw Error('Reload attempted')}};
  const window={addEventListener(){},setTimeout(){},scrollTo(){}};window.self=window;window.top=mode==='sandbox'?{}:window;
  const history={pushState:(_,title,url)=>{attempts++;hash=url}};
  const ctx=vm.createContext({window,document,history,location,navigator:{},clearTimeout(){},console});
  vm.runInContext(program,ctx);
  await new Promise(ok=>setImmediate(ok));
  const click=action=>events.click({target:{closest:()=>({dataset:{act:action}})}});
  const check=(p)=>{
   assert(document.title.includes(p.title));
   assert(root.innerHTML.includes(p.title));
   const variants=packs.filter(q=>q.ordinal===p.ordinal);
   if(variants.length>1){
    const group=root.innerHTML.split('aria-label="Lesson format">')[1]?.split('</div>')[0];
    assert(group,'Missing selector for '+p.title);
    assert.deepEqual(variants.map(q=>q.variant),['Beginner','Full story']);
    for(const q of variants){
     const button=group.split('data-act="lesson:'+(q.route||q.cover)+'"')[1]?.split('</button>')[0];
     assert(button?.includes('aria-pressed="'+(p===q)+'"')&&button.endsWith('>'+q.variant),q.title+' '+q.variant);
    }
   }
   assert(root.innerHTML.includes('data-act="topic:sentences"'));
   assert(root.innerHTML.includes((p.chapters?'Story':'Sentences')+' <span>'+p.sentences.length+'</span>'));
   assert(!root.innerHTML.includes('topic:verbs'));
   assert(!root.innerHTML.includes('class="in-use"'));
   assert.equal(root.innerHTML.split('<article ').length-1,p.words.length);
   assert.equal(root.innerHTML.includes('class="chapter"'),!!p.chapters);
  };
  const first=packs[0];
  if(first.id==='ceb-beach-story-preview-1'){
   assert(root.innerHTML.includes('data-act="card:'+first.sentences[0].id+'"'));
   click('topic:words');
   assert.equal(root.innerHTML.split('<article ').length-1,32);
   click('card:'+first.words[0].id);
   assert(dialog.innerHTML.includes(first.words[0].translation));
   click('close');click('nav:match');assert(root.innerHTML.includes('Swap sides'));
   click('nav:bank');assert(root.innerHTML.includes('Check answer'));
   if(mode!=='browser'||start)assert.equal(attempts,0);
   continue;
  }
  check(first);
  if(packs.length===4){
   assert.deepEqual(packs.map(p=>p.route||p.cover),['beach','beach-story','park','park-story']);
   for(const p of packs){
    click('lesson:'+(p.route||p.cover));
    click('lessons');assert(dialog.open);
    const rows=[...dialog.innerHTML.matchAll(/<button [^>]*class="lesson-row"[^>]*>.*?<\/button>/g)].map(m=>m[0]);
    assert.equal(rows.length,2);
    assert.doesNotMatch(dialog.innerHTML,/Beginner|Full story/);
    for(const [i,row] of rows.entries()){
     const lesson=packs[i*2], active=lesson.ordinal===p.ordinal;
     assert(row.includes('<small>Lesson '+lesson.ordinal+'</small>')&&row.includes(lesson.title));
     assert.equal(row.includes('aria-current="true"'),active);
     assert(row.includes('data-act="lesson:'+(active?(p.route||p.cover):lesson.cover)+'"'));
    }
    const select=row=>click(row.match(/data-act="([^"]+)"/)[1]);
    select(rows[p.ordinal-1]);check(p);
    click('lessons');select(rows[2-p.ordinal]);check(packs[p.ordinal===1?2:0]);
   }
   click('lesson:beach');
   // Both beach formats contain this card. Saving it in one must not save it in the other.
   click('pin:w-bata');
   click('lesson:beach-story');check(packs[1]);
   assert(root.innerHTML.includes('aria-label="Save bata"'));
   click('part:2');assert.equal(root.innerHTML.split('<article ').length-1,4);
   click('nav:bank');click('put:0');
   click('lesson:beach');check(first);
   assert(root.innerHTML.includes('aria-label="Unsave bata"'));
   click('lesson:beach-story');click('nav:bank');
   assert(root.innerHTML.includes('data-act="take:0"'));
   click('nav:study');click('part:0');
   click('lesson:beach');check(first);
  }
  click('pin:'+first.words[0].id);
  click('nav:bank');click('put:0');
  for(const p of packs.slice(1)){
   click('lesson:'+p.cover);
   if(p.route)click('lesson:'+p.route);
   check(p);
   click('card:'+p.words[1].id);
   assert(dialog.innerHTML.includes(p.words[1].translation));
   assert(!dialog.innerHTML.includes('taas')); click('close');
   for(const e of p.words.filter(e=>e.exampleImage)){
    assert(root.innerHTML.includes('data-pic="'+e.image+'"'));
    click('card:'+e.id);
    assert(dialog.innerHTML.includes('data-pic="'+e.exampleImage.image+'"'));
    assert(dialog.innerHTML.includes(e.exampleImage.alt));
    assert(dialog.innerHTML.includes(e.translation));
    click('close');
   }
   click('topic:sentences');assert.equal(root.innerHTML.split('<article ').length-1,p.sentences.length);
   click('nav:match');assert(root.innerHTML.includes('Swap sides'));
   click('topic:words');
  }
  click('lesson:'+first.cover);check(first);
  assert(root.innerHTML.includes('Unsave '+first.words[0].word));
  click('nav:bank');assert(root.innerHTML.includes('data-act="take:0"'));
  click('nav:study');
  for(let i=0;i<3;i++)for(const p of packs){click('lesson:'+(p.route||p.cover));check(p)}
  if(mode!=='browser'||start)assert.equal(attempts,0);
  else if(packs.length>1){
   assert(attempts>0);hash='#'+first.cover;window.onpopstate();check(first);
   hash='#'+(packs[1].route||packs[1].cover)+'/bank';window.onhashchange();
   assert(document.title.includes(packs[1].title));assert(root.innerHTML.includes('Check answer'));
   if(packs[1].variant)assert(document.title.includes(packs[1].variant));
  }
 }
 console.log('Passed view switches, grids, disabled storage, drafts and bookmarks for',file)
}
