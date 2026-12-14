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
  click('pin:'+first.words[0].id);
  click('nav:bank');click('put:0');
  for(const p of packs.slice(1)){
   click('lessons');assert(dialog.open);click('lesson:'+(p.route||p.cover));check(p);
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
   hash='#'+packs[1].cover+'/bank';window.onhashchange();
   assert(document.title.includes(packs[1].title));assert(root.innerHTML.includes('Check answer'));
  }
 }
 console.log('Passed view switches, grids, disabled storage, drafts and bookmarks for',file)
}
