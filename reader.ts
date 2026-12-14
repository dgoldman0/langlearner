type Picture = {image:string; alt:string}
type WordForm = {word:string; focus:string; meaning:string}
type Character = {name:string; portrait:string; bio:string; examples?:{text:string;focus:string;translation?:string}[]}
type Entry = {
 id:string; word?:string; meaning?:string; kind:string; level?:number; phrase:string; translation:string;
 image?:string; exampleImage?:Picture; actor?:string; parts?:string[]; focus:string; alt:string; note:string; extra:string[]; alternatives?:string[]; context?:boolean; forms?:WordForm[]
}
type Track='words'|'sentences'
type Chapter={title:string,tip:string,a:string,enA:string,b:string,enB:string}
type View='study'|'match'|'bank'
type Side='target'|'base'|'image'
type Pick={side:number,id:string}
type Round={left:string[],right:string[],done:string[],wrong:string[],pick:Pick|null,miss:Pick|null}
type MatchGame={rounds:Round[],index:number,summary:boolean}
type BankTurn={id:string,tiles:string[],chosen:number[],solved:boolean,wrong:boolean,hint:boolean,error:boolean}
type BankGame={turns:BankTurn[],index:number,summary:boolean}
type Lesson={id:string;title:string;titleTranslation:string;language:string;target:string;base:string;baseLanguage:string;ordinal:number;cover:string;route?:string;variant?:string;properNames?:string[];levels:string[];words:Entry[];sentences:Entry[];chapters?:Chapter[];pictureGroups?:string[][];wordPictureGroups?:string[][];cast?:Character[];castIntro?:string;formTip?:string}
type Status={part:number,revision:number,seen:string[],match:string[],bank:string[],saved:string[],lang:boolean,mode:string,reverse:boolean,extras:boolean,topic:Track,history:Record<string,MatchGame>,drafts:Record<string,BankGame>}
declare const packs:Lesson[], images:Record<string,string>, headLogo:string;
const routeOf=(p:Lesson)=>p.route||p.cover;
function selectedLesson(){
 const route=location.hash.slice(1).split('/')[0]||document.documentElement.dataset.start;
 return packs.find(p=>routeOf(p)===route)||packs[0]
}
function indexLesson(p:Lesson){
 const all=p.words.concat(p.sentences);
 return {all,byId:Object.fromEntries(all.map(e=>[e.id,e]))}
}
let pack=selectedLesson();
let {all,byId}=indexLesson(pack);
function initial(p=pack):Status{return {revision:3,part:0,seen:[],match:[],bank:[],saved:[],lang:true,mode:'text',reverse:false,extras:!!p.chapters,topic:'words',history:{},drafts:{}}}
function add(list:string[],id:string){if(!list.includes(id))list.push(id)}
function shuffle<T>(list:T[]):T[]{
 const a=list.slice();
 for(let i=a.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[a[k],a[i]]=[a[i],a[k]]}
 return a
}
function chunks(ids:string[],n=4){
 const sets:string[][]=[];
 while(ids.length){const size=ids.length===n+1?n-1:n;sets.push(ids.splice(0,size))}
 return sets
}
function groups(topic:Track,mode:string,part=0){
 if(pack.chapters){
  const parts=part?[part]:pack.chapters.map((_,i)=>i+1);
  return parts.flatMap(n=>{
   const ids=pack[topic].filter(e=>e.level===n).map(e=>e.id);
   return chunks(ids,ids.length===6?3:4)
  })
 }
 if(topic==='words'&&mode==='picture'&&pack.wordPictureGroups)return pack.wordPictureGroups;
 if(topic==='words')return chunks(pack.words.map(e=>e.id));
 if(mode==='picture'&&pack.pictureGroups)return pack.pictureGroups;
 return pack.levels.map((_,i)=>pack.sentences.filter(e=>e.level===i+1).map(e=>e.id))
}
function round(ids:string[]):Round{
 const left=shuffle(ids),right=shuffle(ids);
 if(left.every((id,i)=>id===right[i]))right.push(right.shift()!);
 return {left,right,done:[],wrong:[],pick:null,miss:null}
}
function newMatch(topic:Track,mode:string,part=0):MatchGame{return {rounds:groups(topic,mode,part).map(round),index:0,summary:false}}
function sides(mode:string,reverse:boolean):Side[]{
 const labels:Side[]=mode==='picture'?['target','image']:['base','target'];
 return reverse?labels.reverse():labels
}
function term(entry:Entry,side:Side,mode:string){
 if(side==='base')return entry.meaning||entry.translation;
 if(side==='image')return entry.image||entry.id;
 return mode==='picture'&&entry.context?entry.phrase:entry.word||entry.phrase
}
function match(r:Round,choice:Pick){
 if(r.done.includes(choice.id))return 'ignore';
 r.miss=null;
 if(!r.pick||r.pick.side===choice.side){r.pick=r.pick?.id===choice.id?null:choice;return r.pick?'select':'clear'}
 if(r.pick.id===choice.id){add(r.done,choice.id);r.pick=null;return 'correct'}
 add(r.wrong,r.pick.id);r.miss=choice;return 'miss'
}
function tokens(s:string,language=pack.language){return s.normalize('NFC').toLocaleLowerCase(language).trim().replace(/[.!?,。？！„“”]/gu,'').split(/\s+/u)}
function needed(e:Entry,language=pack.language){return e.parts||tokens(e.phrase,language)}
function newTurn(e:Entry,extras:boolean,language=pack.language):BankTurn{
 const answer=needed(e,language);
 const options=answer.concat(extras?e.extra:[]);const tiles=shuffle(options);
 if(answer.length>=2&&tiles.slice(0,answer.length).join(' ')===answer.join(' '))tiles.push(tiles.shift()!);
 return {id:e.id,tiles,chosen:[],wrong:false,hint:false,solved:false,error:false}
}
function newBank(topic:Track,extras:boolean,part=0):BankGame{
 const cards=pack[topic].filter(e=>!part||e.level===part);
 return {turns:cards.map(e=>newTurn(e,extras)),index:0,summary:false}
}
function rightAnswer(turn:BankTurn){
 const e=byId[turn.id],text=turn.chosen.map(i=>turn.tiles[i]).join(' ');
 if(e.parts)return text===e.parts.join(' ');
 return [e.phrase,...(e.alternatives||[])].some(a=>text===tokens(a).join(' '))
}
function submit(turn:BankTurn){
 if(turn.solved||turn.chosen.length!==needed(byId[turn.id]).length)return false;
 turn.solved=rightAnswer(turn);turn.error=!turn.solved;
 if(turn.error)turn.wrong=true;
 return turn.solved
}
function hint(turn:BankTurn){
 const answer=needed(byId[turn.id]);
 let n=0;while(n<turn.chosen.length&&turn.tiles[turn.chosen[n]]===answer[n])n++;
 if(n===answer.length)return;
 turn.chosen.splice(n);
 turn.chosen.push(turn.tiles.findIndex((v,k)=>v===answer[n]&&!turn.chosen.includes(k)));
 turn.hint=true;turn.error=false
}
// An older draft can still refer to a valid card ID after its phrase changes.
// Keep the learner's place and replace only turns with incompatible tiles.
function refreshDrafts(p:Lesson,state:Status){
 const {byId}=indexLesson(p);
 for(const [name,game] of Object.entries(state.drafts)){
  const extras=name.split('-')[1]==='extra';
  if(game.turns.some(t=>!byId[t.id])){delete state.drafts[name];continue}
  game.turns.forEach((turn,i)=>{
   const e=byId[turn.id];
   const required=needed(e,p.language).concat(extras?e.extra:[]).sort();
   const stored=turn.tiles.slice().sort();
   if(required.length!==stored.length||required.some((v,k)=>v!==stored[k])){
    game.turns[i]=newTurn(e,extras,p.language);
   }
  });
 }
}
// Browser interface
const root=document.querySelector('#root')!,dialog=document.querySelector('dialog')!,ann=document.querySelector('#announce')!;
const iconPaths:Record<string,string>={
 layers:'<path d="m12 3 10 5-10 5L2 8Z M2 12l10 5 10-5M2 16l10 5 10-5"/>',
 friends:'<circle cx="9" cy="8" r="3"/><path d="M2 20v-1a6 5 0 0 1 6-5h2a6 5 0 0 1 6 5v1M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 4 5v1"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 study:'<path d="M12 6.5C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1.5ZM12 7v13"/>',
 match:'<rect x="3" y="4" width="7" height="16" rx="2" transform="rotate(-10 6.5 12)"/><rect x="14" y="4" width="7" height="16" rx="2" transform="rotate(10 17.5 12)"/>',
 bank:'<rect x="2" y="5" width="12" height="6" rx="2"/><rect x="17" y="5" width="5" height="6" rx="2"/><rect x="2" y="14" width="6" height="6" rx="2"/><rect x="11" y="14" width="11" height="6" rx="2"/>',
 progress:'<path d="M4 20V12M12 20V4M20 20V8" stroke-width="3.5"/>',
 more:'<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.8"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 save:'<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4Z"/>',
 saved:'<path fill="currentColor" d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4Z"/>',
 check:'<path d="m5 12 4 4L19 6"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
 swap:'<path d="M4 8h15l-4-4M20 16H5l4 4"/>',
 pic:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.3"/><path d="m4 18 5-6 3 3 4-5 5 7"/>',
 bulb:'<path d="M9 17h6m-5 4h4M9 17c0-3-4-4-4-8a7 7 0 0 1 14 0c0 4-4 5-4 8"/>',
 reset:'<path d="M4 11a8 8 0 1 1 2 7M4 4v7h7"/>',
 globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M2.5 12h19"/>',
 eye:'<path d="M2 12Q12-3 22 12 12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>',
 settings:'<path d="M4 7h7m4 0h5M4 17h4m4 0h8"/><circle cx="13" cy="7" r="2.4"/><circle cx="10" cy="17" r="2.4"/>'
}
const esc=(s:unknown)=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const ico=(key:string)=>'<svg viewBox="0 0 24 24" class="icon" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" aria-hidden="true">'+iconPaths[key]+'</svg>'
const press=(val:boolean)=>' aria-pressed="'+val+'"'
const b=(act:string,body:string,cls='',attrs='')=>'<button type="button" data-act="'+act+'" class="'+cls+'" '+attrs+'>'+body+'</button>'
const iconBtn=(act:string,key:string,title:string,cls='')=>b(act,ico(key),'icon-btn '+cls,'aria-label="'+esc(title)+'" title="'+esc(title)+'"')
const photo=(e:Entry|Picture)=>'<img data-pic="'+('id' in e ? e.image||e.id : e.image)+'" class="art" alt="'+esc(e.alt)+'" draggable="false">'
const bar=(n:number,total:number)=>'<div class="bar"><span style="width:'+n/total*100+'%"></span></div>'
function mark(text:string,f:string){
 const i=text.toLowerCase().indexOf(f.toLowerCase());if(i===-1)return esc(text);
 return esc(text.slice(0,i))+'<em>'+esc(text.slice(i,i+f.length))+'</em>'+esc(text.slice(i+f.length))
}
const views={study:'Study',match:'Matching',bank:'Word bank'};
const originalKey=(p:Lesson)=>'baybay-v1-'+p.id;
// Only the park story migrated from a separate verb track. The beach
// story uses the same storage key and drafts as its standalone reader.
const migratedPark=(p:Lesson)=>p.id==='ceb-park-story-3';
const progressKey=(p:Lesson)=>originalKey(p)+(migratedPark(p)?'-mixed':'');
const sessions=new Map<string,Status>();
let st=initial(),view:View='study',filterSaved=false,current='',curList:string[]=[],db:IDBDatabase|undefined,storageOK=true;
// Only a top-level hosted page needs navigable URLs. Files and embedded readers
// stay entirely inside their current document, even when browser storage is denied.
const hosted=window.self===window.top && ['https:','http:'].includes(location.protocol) && !document.documentElement.dataset.start;
let expiry:number;
function say(msg:string){ann.textContent=msg}
function toast(msg:string){
 const t=document.querySelector('#toast')! as HTMLElement;t.hidden=false;t.textContent=msg;say(msg);
 clearTimeout(expiry);expiry=window.setTimeout(()=>{t.hidden=true},2200)
}
type RecordData={time:number,state:Status}
async function readStore(){
 const cached=new Map<string,RecordData>();
 const keys=[...new Set(packs.flatMap(p=>[progressKey(p),originalKey(p)]))];
 for(const key of keys){
  try{const row=JSON.parse(localStorage.getItem(key)||'null');if(row?.state)cached.set(key,row)}catch{}
 }
 try{
  const connection=await new Promise<IDBDatabase>((ok,fail)=>{
   const req=indexedDB.open('baybay-progress',1);
   req.onupgradeneeded=()=>req.result.createObjectStore('lessons');
   req.onsuccess=()=>ok(req.result);req.onerror=fail;req.onblocked=fail
  });
  const store=connection.transaction('lessons').objectStore('lessons');
  await Promise.all(keys.map(key=>new Promise<void>((ok,fail)=>{
   const req=store.get(key);
   req.onsuccess=()=>{
    const row=req.result;
    if(row?.state&&(!cached.has(key)||row.time>cached.get(key)!.time))cached.set(key,row);
    ok()
   };
   req.onerror=fail
  })));
  db=connection;
 }catch{}
 return cached
}
function persist(){
 const key=progressKey(pack),record={time:Date.now(),state:st};
 sessions.set(key,st);
 let local=false;
 try{localStorage.setItem(key,JSON.stringify(record));local=true}catch{}
 storageOK=local;
 try{if(db){
  const q=db.transaction('lessons','readwrite').objectStore('lessons').put(record,key);
  storageOK=true;
  q.onerror=()=>{if(progressKey(pack)===key)storageOK=local}
 }}catch{}
}
function parseRoute():View{const v=location.hash.slice(1).split('/').at(-1)||'';return (['match','bank'].includes(v)?v:'study') as View}
function showLesson(next:Lesson,v:View,writeHistory:boolean){
 if(dialog.open)dialog.close();
 current='';curList=[];filterSaved=false;
 if(pack!==next){
  lastLesson.set(pack.language,pack);
  sessions.set(progressKey(pack),st);
  pack=next;
  ({all,byId}=indexLesson(pack));
  st=sessions.get(progressKey(pack))||initial(pack);
  const t=document.querySelector<HTMLElement>('#toast');if(t)t.hidden=true;
  say([pack.title,pack.variant].filter(Boolean).join(', '));
 }
 view=v;
 document.title='Baybay · '+pack.title+(pack.variant?' · '+pack.variant:'')+' | '+pack.target;
 if(hosted&&writeHistory){
  const route='#'+routeOf(pack)+(v==='study'?'':'/'+v);
  if(location.hash!==route){try{history.pushState(null,'',route)}catch{}}
 }
 render();window.scrollTo(0,0)
}
function go(v:View){showLesson(pack,v,true)}
function readLocation(){
 const next=selectedLesson(),v=parseRoute();
 if(next!==pack||v!==view)showLesson(next,v,false)
}
async function init(){
 const cached=await readStore();
 for(const p of packs){
  const key=progressKey(p);
  const savedRow=cached.get(key)||cached.get(originalKey(p));
  const state={...initial(p),...savedRow?.state};
  // Keep bookmarks, completed items and the unchanged story sessions.
  // Earlier word banks used different prompts and had a separate track.
  if(migratedPark(p)&&(savedRow?.state?.revision??0)<2){
   state.drafts=Object.fromEntries(Object.entries(state.drafts).filter(([name])=>name.startsWith('sentences-')));
   state.history=Object.fromEntries(Object.entries(state.history).filter(([name])=>name.startsWith('sentences-')));
  }
  if(migratedPark(p)&&state.revision<3){
   // Color and object cards now occupy distinct picture rounds.
   for(const name of Object.keys(state.history))if(name.startsWith('words-picture'))delete state.history[name];
  }
  state.revision=3;
  if(!['words','sentences'].includes(state.topic))state.topic='words';
  if(!p.chapters||!Number.isInteger(state.part)||state.part<0||state.part>p.levels.length)state.part=0;
  refreshDrafts(p,state);
  sessions.set(key,state)
 }
 pack=selectedLesson();
 ({all,byId}=indexLesson(pack));
 st=sessions.get(progressKey(pack))!;
 if(hosted){window.onhashchange=readLocation;window.onpopstate=readLocation}
 showLesson(pack,parseRoute(),false)
}
function fill(parent:Element){
 for(const img of parent.querySelectorAll<HTMLImageElement>('img[data-pic]'))img.src=images[img.dataset.pic!]
}
function headings(){
 const active=Object.keys(views).map((v)=>b('nav:'+v,ico(v)+views[v as View],'nav-item',v===view?'aria-current="page"':'')).join('');
 return '<header><div class="wrap head">'+b('nav:study',headLogo+'Baybay','brand','aria-label="Baybay home"')+
 '<nav aria-label="Activities">'+active+'</nav><div class="utilities">'+(packs.length>1?b('lessons',ico('layers')+'Lessons'+ico('down'),'lesson-menu','aria-haspopup="dialog"'):'')+b('progress',ico('progress')+'<span>Progress</span>','progress-btn','aria-label="Progress"')+iconBtn('menu','more','More options')+'</div></div></header>'
}
function topicButtons(){
 const topics={words:'Words',sentences:pack.chapters?'Story':'Sentences'};
 return '<div class="topics" role="group" aria-label="Lesson content">'+Object.entries(topics).map(([id,name])=>b('topic:'+id,name+' <span>'+pack[id as Track]!.length+'</span>','topic',press(st.topic===id))).join('')+'</div>'
}
function card(e:Entry){
 const saved=st.saved.includes(e.id),s=e.word||e.phrase;
 return '<article class="card '+(e.word?'':'sentence')+'">'+b('card:'+e.id,photo(e)+'<span class="cap"><span class="term" lang="'+pack.language+'">'+(e.word?esc(s):mark(s,e.focus))+'</span>'+
  (st.lang?'<span class="translation">'+esc(e.meaning||e.translation)+'</span>':'')+'</span>','card-main')+
  iconBtn('pin:'+e.id,saved?'saved':'save',(saved?'Unsave ':'Save ')+s,'bookmark'+(saved?' on':''))+'</article>'
}
function visible(){
 return pack[st.topic]!.filter(e=>filterSaved?st.saved.includes(e.id):!st.part||st.part===e.level)
}
function partPicker(){
 if(!pack.chapters||(view==='study'&&filterSaved))return '';
 const choice=(label:string,n:number)=>'<option value="'+n+'" '+(st.part===n?'selected':'')+'>'+esc(label)+'</option>';
 return '<label class="part-picker"><select aria-label="Choose part">'+choice('All '+pack.chapters.length+' parts',0)+pack.chapters.map((c,i)=>choice((i+1)+' · '+c.title,i+1)).join('')+'</select>'+ico('down')+'</label>'
}
// A course has its own lesson numbering. The first format of each lesson opens by default.
const courses=new Map<string,Lesson[]>();
const lastLesson=new Map<string,Lesson>();
for(const p of packs){
 if(!courses.has(p.language))courses.set(p.language,[]);
 courses.get(p.language)!.push(p)
}
function languagePicker(){
 if(courses.size<2)return '';
 const options=Array.from(courses,([code,[first]])=>'<option value="'+esc(code)+'"'+(code===pack.language?' selected':'')+'>'+esc(first.target)+'</option>');
 return '<label class="language-picker">'+ico('globe')+'<select aria-label="Learning language">'+options.join('')+'</select>'+ico('down')+'</label>'
}
function lessonDefaults(){
 const course=courses.get(pack.language)!;
 return course.filter((p,i)=>course.findIndex(q=>q.ordinal===p.ordinal)===i)
}
function bookNav(){
 if(packs.length<2)return '';
 const variants=courses.get(pack.language)!.filter(p=>p.ordinal===pack.ordinal);
 const buttons=lessonDefaults().map(p=>b('lesson:'+routeOf(p),'<span>Lesson '+p.ordinal+'</span><strong lang="'+p.language+'">'+esc(p.title)+'</strong>','book-tab',pack.ordinal===p.ordinal?'aria-current="true"':'')).join('');
 const styles=variants.length>1?'<div class="version-switch" role="group" aria-label="Lesson format">'+variants.map(p=>b('lesson:'+routeOf(p),esc(p.variant!),'version',press(pack===p))).join('')+'</div>':'';
 return '<div class="book-nav" role="group" aria-label="Choose lesson">'+languagePicker()+'<div class="lesson-tabs">'+buttons+'</div>'+styles+'</div>'
}
function chapters(entries:Entry[]){
 const isStory=st.topic==='sentences';
 const sections=pack.chapters!.map((c,i)=>{
  const group=entries.filter(e=>e.level===i+1);if(!group.length)return '';
  const n=i+1;
  const shown=group.filter(e=>st.seen.includes(e.id)).length;
  const head='<div class="chapter-title"><h2><span>Part '+n+'</span>'+esc(c.title)+'</h2>'+
   (filterSaved?'':b('compare:'+n,ico('bulb')+'Compare','plain','aria-label="Compare part '+n+'" title="Compare examples"'))+'</div>';
  const tools=filterSaved?'':'<div class="chapter-controls"><span>'+shown+' of '+group.length+' opened</span>'+b('read:'+n,ico('study')+'Read story','plain')+b('practice:match:'+n,ico('match')+'Match','plain')+b('practice:bank:'+n,ico('bank')+'Word bank','plain')+'</div>';
  return '<section class="chapter">'+head+(st.lang&&!filterSaved?'<p class="lead">'+esc(c.tip)+'</p>':'')+'<div class="grid '+(isStory?'sentences':'vocabulary')+'">'+group.map(card).join('')+'</div>'+tools+'</section>'
 }).join('');
 const next=st.part&&!filterSaved?(st.part<pack.levels.length?b('part:'+(st.part+1),'Next part · '+esc(pack.levels[st.part]),'secondary small'):b('part:0','Show all parts','secondary small')):'';
 return sections+(next?'<div class="endlinks">'+next+'</div>':'')
}
function compare(n:number){
 const c=pack.chapters![n-1];
 const pair=(a:string,en:string)=>'<div class="example"><strong lang="'+pack.language+'">'+esc(a)+'</strong>'+(st.lang?'<p>'+esc(en)+'</p>':'')+'</div>';
 openDlg('<div class="pad"><div class="kicker">Part '+n+'</div><h2 id="dialog-title">'+esc(c.title)+'</h2>'+pair(c.a,c.enA)+pair(c.b,c.enB)+(st.lang?'<p>'+esc(c.tip)+'</p>':'')+b('read:'+n,'Read this part','primary')+'</div>')
}
function study(){
 const entries=visible(),isWords=st.topic==='words';
 let grid='';
 if(!entries.length)grid='<div class="empty">'+ico('save')+'<h2>No saved '+st.topic+' yet</h2><p>Use the bookmark on a card to save it here.</p>'+b('saved','Show all '+st.topic,'primary')+'</div>';
 else if(pack.chapters)grid=chapters(entries);
 else if(isWords)grid='<div class="grid">'+entries.map(card).join('')+'</div>';
 else pack.levels.forEach((t,i)=>{
  const group=entries.filter(e=>e.level===i+1);if(!group.length)return;
  grid+='<section class="level"><h2><span>Level '+(i+1)+'</span>'+esc(t)+'</h2><div class="grid sentences">'+group.map(card).join('')+'</div></section>'
 });
 return '<main class="wrap lesson'+(pack.chapters?' morphology':pack.cover==='park'?' simple-park':'')+'">'+bookNav()+'<section class="hero"><img data-pic="'+pack.cover+'" alt=""><div><div class="kicker">'+esc(pack.target)+' <i></i> Lesson '+pack.ordinal+'</div><h1 lang="'+pack.language+'">'+esc(pack.title)+'</h1><p>'+(st.lang?esc(pack.titleTranslation):'')+'</p></div>'+(pack.cast?b('cast',ico('friends')+'Meet the friends','meet'):'')+'</section>'+
  '<div class="tools">'+topicButtons()+partPicker()+'<div class="filters">'+b('translate','<span class="hide-small">Show </span>'+esc(pack.base)+'<span class="switch"></span>','show-lang','role="switch" aria-label="Show '+esc(pack.base)+'" aria-checked="'+st.lang+'"')+'<i></i>'+b('saved',ico(filterSaved?'saved':'save')+'<span>Saved</span>','only-saved',press(filterSaved)+' aria-label="Show saved cards"')+'</div></div>'+
  grid+(pack.chapters&&st.part?'':'<div class="endlinks">'+b('nav:match',ico('match')+'Practice matching','secondary')+b('nav:bank',ico('bank')+'Try word bank','primary')+'</div>')+'</main>'
}
function formHelp(e:Entry){
 const forms:WordForm[]=[];
 const words=tokens(e.phrase);
 for(const entry of pack.words){
  const used=entry.forms?.filter(f=>entry===e||words.includes(f.word));
  if(used?.length)forms.push({word:entry.word!,meaning:entry.meaning!,focus:''},...used);
  if(pack.formTip&&e.word&&entry.parts?.[1]===(e.parts?.[1]||e.word)){
   forms.push({word:entry.word!,focus:entry.focus,meaning:entry.meaning!})
  }
 }
 if(!forms.length)return '';
 return '<details class="form-help"><summary>Compare word forms</summary>'+forms.map(f=>
  '<div><strong lang="'+pack.language+'">'+(f.focus?mark(f.word,f.focus):esc(f.word))+'</strong> '+esc(f.meaning)+'</div>'
 ).join('')+(pack.formTip?'<p>'+esc(pack.formTip)+'</p>':'')+'</details>'
}
function focusCard(id:string){
 current=id;const e=byId[id],i=curList.indexOf(id);add(st.seen,id);persist();
 const pinned=st.saved.includes(id);
 const more=st.lang?formHelp(e):'';
 const title=e.word&&!e.parts?esc(e.word):mark(e.word||e.phrase,e.focus);
 const explain=e.word?'<div class="usage">'+(e.exampleImage?photo(e.exampleImage):'')+'<div lang="'+pack.language+'">'+mark(e.phrase,e.focus)+'</div>'+(st.lang?'<span>'+esc(e.translation)+'</span>':'')+'</div>':'';
 openDlg('<div class="card-layout">'+photo(e)+'<div class="detail"><div class="kicker">'+(e.level?(pack.chapters?'Part ':'Level ')+e.level+' · ':'')+esc(e.kind)+(e.actor?' · '+esc(e.actor):'')+'</div><h2 id="dialog-title" lang="'+pack.language+'">'+title+'</h2>'+(st.lang?'<p class="meaning">'+esc(e.meaning||e.translation)+'</p>':'')+(e.parts?'<div class="split" lang="'+pack.language+'"><em>'+esc(e.parts[0])+'</em> + '+esc(e.parts[1])+'</div>':'')+explain+(st.lang?'<p class="note">'+esc(e.note)+'</p>':b('reveal','Show translation','secondary small'))+more+'</div></div>'+
 '<div class="detail-footer">'+iconBtn('pin:'+id,pinned?'saved':'save',pinned?'Unsave card':'Save card',pinned?'on':'')+'<span>'+(i+1)+' of '+curList.length+'</span><div>'+b('previous','Previous','secondary small',i===0?'disabled':'')+
 b('nextcard',i===curList.length-1?'Done':'Next','primary small')+'</div></div>','viewer')
}
function practiceFrame(title:string,blurb:string,options:string,content:string){
 return '<main class="practice"><div class="practice-head"><div><div class="kicker">'+esc(pack.target)+' <i></i> '+esc(pack.title)+'</div><h1>'+title+'</h1></div>'+topicButtons()+'</div><div class="config">'+partPicker()+options+'</div>'+
 '<p class="directions">'+blurb+'</p>'+content+'</main>'
}
function segment(values:string[][],active:string,action:string,label:string){
 return '<div class="segment" role="group" aria-label="'+label+'">'+values.map(([val,txt])=>b(action+':'+val,txt,'',press(active===val))).join('')+'</div>'
}
function sectionKey(){return pack.chapters&&st.part?'-'+st.part:''}
function matchKey(){return st.topic+'-'+st.mode+sectionKey()}
function gameM(){return st.history[matchKey()]??=newMatch(st.topic,st.mode,st.part)}
function bankKey(){return st.topic+(st.extras?'-extra':'-exact')+sectionKey()}
function gameB(){return st.drafts[bankKey()]??=newBank(st.topic,st.extras,st.part)}
function tracker(label:string,n:number,total:number,side:string,when:string){
 return '<div class="tracker"><div><strong>'+esc(label)+'</strong><span>'+esc(side)+'</span>'+iconBtn('restart','reset','Restart '+when)+'</div>'+bar(n,total)+'</div>'
}
function matchTile(r:Round,id:string,side:Side,idx:number){
 const picked=r.pick?.id===id&&r.pick.side===idx,failed=r.miss?.id===id&&r.miss.side===idx;
 const done=r.done.includes(id),e=byId[id],img=side==='image';
 const label=term(e,side,st.mode);
 const txt=img?photo(e):'<span lang="'+(side==='target'?pack.language:pack.baseLanguage)+'">'+(side==='target'&&e.actor?mark(label,e.focus):esc(label))+(side==='base'&&e.parts?'<small class="match-cue">'+esc(e.kind)+'</small>':'')+'</span>';
 return b('pair:'+idx+':'+id,txt+(done?ico('check'):failed?ico('close'):''),'pair '+(img?'visual ':'')+(picked?'selected':failed?'miss':done?'correct':''),(done?'disabled ':'')+press(picked))
}
function matching(){
 const g=gameM();if(g.summary)return summaryM(g);
 const r=g.rounds[g.index],complete=r.done.length===r.left.length,last=g.index===g.rounds.length-1;
 const opts=segment([['text','Translation'],['picture','Pictures']],st.mode,'mode','Match type');
 const labels={target:pack.target,base:pack.base,image:'Picture'};
 const cols=sides(st.mode,st.reverse);
 const grid='<div class="matching '+(st.mode==='picture'?'with-pics':'')+'"><div class="pair-labels"><span>'+esc(labels[cols[0]])+'</span>'+iconBtn('swap','swap','Swap sides')+'<span>'+esc(labels[cols[1]])+'</span></div>'+
 r.left.map((id,i)=>matchTile(r,id,cols[0],0)+matchTile(r,r.right[i],cols[1],1)).join('')+'</div>';
 const outcome=complete?'<div class="success">'+ico('check')+' All pairs matched</div>'+b('continueM',last?'See results':'Next round','primary'):
 r.miss?'<span class="warn">Try another match. Your first pick is still selected.</span>':r.pick?'Choose its partner in the other column.':r.done.length?'Correct! Choose another pair.':'Start on either side.';
 const n=g.rounds.reduce((sum,x)=>sum+x.done.length,0),total=g.rounds.reduce((sum,x)=>sum+x.left.length,0)
 const instructions='Choose one item from each side to make a pair.';
 return practiceFrame('Matching',instructions,opts,
  '<section class="board">'+tracker('Round '+(g.index+1)+' of '+g.rounds.length,n,total,n+' of '+total+' pairs','matching')+grid+'<div class="feed">'+outcome+'</div></section>')
}
function tileLabel(value:string){
 return pack.properNames?.find(name=>name.toLowerCase()===value)||pack.cast?.find(p=>p.name.toLowerCase()===value)?.name||value
}
function bankOptions(){
 const label=st.topic==='words'&&pack.chapters?'choices':'words';
 return segment([['exact','Exact '+label],['extra','Extra '+label]],st.extras?'extra':'exact','amount','Word bank size')
}
function bank(){
 const g=gameB();if(g.summary)return summaryB(g);
 const t=g.turns[g.index],e=byId[t.id],goal=needed(e),len=goal.length,full=t.chosen.length===len;
 const opts=bankOptions();
 const answer=t.chosen.map((n,j)=>{
  const part=t.tiles[n],prefix=e.parts&&part.endsWith('-');
  return b('take:'+j,esc(prefix?part.slice(0,-1):tileLabel(part)),'chip picked'+(prefix?' prefix':''),'aria-label="Remove '+esc(part)+'"')
 }).join('');
 const blanks=Array.from({length:len-t.chosen.length},()=>'<span class="blank"></span>').join('');
 const bankTiles=t.tiles.map((v,i)=>b('put:'+i,esc(tileLabel(v)),'chip'+(t.chosen.includes(i)?' spent':''),(t.chosen.includes(i)||full?'disabled':'')+(t.chosen.includes(i)?' aria-hidden="true"':''))).join('');
 const example=e.parts?'<p><b lang="'+pack.language+'">'+mark(e.phrase,e.focus)+'</b><br>'+esc(e.translation)+'</p>':'';
 const reply=t.solved?'<div class="solution"><div lang="'+pack.language+'">'+mark(e.parts?e.word!:e.phrase,e.focus)+'</div>'+example+'<p>'+esc(e.note)+'</p></div>':
  '<div class="arrange"><div class="mini"><span>Your answer</span>'+b('clear','Clear','plain',t.chosen.length?'':'disabled')+'</div><div class="slots'+(e.parts?' assembled':'')+'" lang="'+pack.language+'">'+answer+blanks+'</div></div><div class="pool" lang="'+pack.language+'">'+bankTiles+'</div>';
 const action=t.solved?'<div class="success">'+ico('check')+' '+(t.hint?'Solved with a hint':'Correct!')+'</div>'+b('continueB',g.index===g.turns.length-1?'See results':'Next','primary'):
 b('hint',ico('bulb')+'Hint','plain')+b('check','Check answer','primary',full?'':'disabled');
 const directions=e.parts?'Choose a prefix, then a root. Tap either part to remove it.':'Build the '+esc(pack.target)+' '+(st.topic==='words'?'phrase':'sentence')+'. Tap words in order. Tap a chosen word to undo.';
 return practiceFrame('Word bank',directions,opts,
 '<section class="board bank">'+tracker((e.parts?'Word ':st.topic==='words'?'Phrase ':'Sentence ')+(g.index+1)+' of '+g.turns.length,g.index+Number(t.solved),g.turns.length,e.actor?e.kind:e.level?(pack.chapters?'Part ':'Level ')+e.level:'','word bank')+
 '<div class="workspace">'+photo(e.exampleImage||e)+'<div><h2 class="prompt">'+esc(e.parts?e.meaning:e.translation)+'</h2>'+reply+'</div></div>'+
 (t.error?'<p class="warn">'+(e.parts?'Check the prefix and the action root. Tap a part to change it.':'Try another word or order, or tap Hint.')+'</p>':'')+'<div class="feed">'+action+'</div></section>')
}
function result(score:number,total:number,missed:string[]){
 const links=missed.map(id=>{
  const e=byId[id];
  const usePhrase=view==='bank'?!e.parts:st.mode==='picture'&&e.context;
  const target=usePhrase?e.phrase:e.word||e.phrase;
  const meaning=usePhrase?e.translation:e.meaning||e.translation;
  const picture=usePhrase?e.exampleImage||e:e;
  return b('review:'+id,photo(picture)+'<span><strong lang="'+pack.language+'">'+esc(target)+'</strong>'+esc(meaning)+'</span>','review');
 }).join('');
 const options=view==='match'?segment([['text','Translation'],['picture','Pictures']],st.mode,'mode','Match type'):bankOptions();
 return practiceFrame(views[view],'',options,'<div class="result board"><h2>'+(score===total?'Perfect round!':'Practice complete')+'</h2><p>'+score+' of '+total+' correct on the first try without hints.</p>'+bar(score,total)+
 '<div class="endlinks">'+(missed.length?b('retry','Practice missed items','primary'):'')+b('again','Play again','secondary')+b('nav:study','Back to study','secondary')+'</div>'+(links?'<h2>Review</h2>'+links:'')+'</div>')
}
function missedM(g:MatchGame){return g.rounds.flatMap(r=>r.wrong)}
function missedB(g:BankGame){return g.turns.filter(t=>t.hint||t.wrong).map(t=>t.id)}
function summaryM(g:MatchGame){const n=g.rounds.reduce((a,r)=>a+r.left.length,0);const ids=missedM(g);return result(n-ids.length,n,ids)}
function summaryB(g:BankGame){const ids=missedB(g);return result(g.turns.length-ids.length,g.turns.length,ids)}
function render(restore=''){
 root.innerHTML=headings()+(view==='study'?study():view==='match'?matching():bank());
 fill(root);persist();
 if(restore&&keyboard)document.querySelector<HTMLButtonElement>('[data-act="'+restore+'"]')?.focus({preventScroll:true})
}
function openDlg(body:string,cls=''){
 dialog.className=cls;
 dialog.innerHTML='<div class="dialog-inner">'+iconBtn('close','close','Close','close')+body+'</div>';fill(dialog);
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0
}
function lessons(){
 const rows=lessonDefaults().map(p=>{
  const selected=pack.ordinal===p.ordinal;
  const label='<small>Lesson '+p.ordinal+'</small><strong lang="'+p.language+'">'+esc(p.title)+'</strong>';
  const body='<img data-pic="'+p.cover+'" alt=""><span>'+label+(st.lang?esc(p.titleTranslation):'')+'</span>';
  return b('lesson:'+routeOf(selected?pack:p),body+(selected?ico('check'):''),'lesson-row',selected?'aria-current="true"':'');
 }).join('');
 openDlg('<div class="pad"><h2 id="dialog-title">Lessons</h2>'+languagePicker()+rows+'</div>')
}
function cast(){
 const people=pack.cast!.map(p=>{
  const examples=(p.examples||[]).map(x=>'<strong lang="'+pack.language+'">'+mark(x.text,x.focus)+'</strong>'+
   (st.lang&&x.translation?'<span>'+esc(x.translation)+'</span>':'')).join('<br>');
  return '<div class="person"><img data-pic="'+p.portrait+'" alt=""><div><h3>'+esc(p.name)+'</h3>'+(st.lang?'<p>'+esc(p.bio)+'</p>':'')+examples+'</div></div>'
 }).join('');
 const intro=st.lang&&pack.castIntro?'<p>'+esc(pack.castIntro)+'</p>':'';
 openDlg('<div class="pad"><h2 id="dialog-title">Meet the friends</h2>'+intro+people+'</div>','friends')
}
function stats(){
 const part=(label:string,ids:string[])=>'<div class="stat"><strong>'+label+'</strong><span>'+ids.length+' / '+all.length+'</span>'+bar(ids.length,all.length)+'</div>';
 openDlg('<div class="pad"><div class="kicker">'+esc(pack.title)+'</div><h2 id="dialog-title">Your progress</h2>'+part('Cards opened',st.seen)+part('Pairs matched',st.match)+part('Word banks solved',st.bank)+
 '<p>Each item counts once per activity, including answers completed with help. '+(storageOK?'Progress stays in this browser.':'Progress lasts while this page stays open.')+'</p>'+b('confirmreset','Reset progress','plain danger')+'</div>')
}
function menu(){
 openDlg('<div class="pad"><h2 id="dialog-title">Study offline</h2><p>Download all available lessons and languages, including illustrations and practice. Open it in your browser even without a connection.</p>'+
 b('download',ico('download')+'Download offline copy','primary')+(installEvent?b('install','Install Baybay','secondary'):'')+'<p class="fine">Progress stays in this browser. Each language, lesson and format keeps its own progress.</p></div>')
}
function confirmReset(total:boolean){
 openDlg('<div class="pad"><h2 id="dialog-title">'+(total?'Reset progress?':'Restart this activity?')+'</h2><p>'+(total?'This clears study and practice progress for this lesson in this browser. Your bookmarks will stay.':'This starts the current set again. Your overall progress will stay.')+'</p><div class="btns">'+b('close','Cancel','secondary')+b(total?'reset':'again',total?'Reset progress':'Restart','primary')+'</div></div>')
}
function download(){
 const headParts=['meta[charset]','meta[name="viewport"]','title','link[rel="icon"]','#style'];
 const scripts=['content','program','ofl'].map(id=>document.getElementById(id)!.outerHTML).join('');
 const html='<!doctype html><html lang="en" data-start="'+routeOf(pack)+'"><head>'+headParts.map(q=>document.querySelector(q)!.outerHTML).join('')+'</head><body><div id="root"></div><dialog aria-labelledby="dialog-title"></dialog><div role="status" id="announce" class="sr"></div><div id="toast" hidden></div>'+scripts+'</body></html>';
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));a.download=courses.size>1?'Baybay.html':'Baybay-'+pack.target+'.html';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function retry(){
 if(view==='match'){
  const g=gameM();
  g.rounds=g.rounds.filter(r=>r.wrong.length).map(r=>round(r.wrong.concat(shuffle(r.left.filter(id=>!r.wrong.includes(id))).slice(0,Math.max(0,3-r.wrong.length)))));
  g.index=0;g.summary=false
 }else{
  const g=gameB();g.turns=missedB(g).map(id=>newTurn(byId[id],st.extras));g.index=0;g.summary=false
 }
}
function progressCard(step:number){
 const n=curList.indexOf(current)+step;
 if(n<0)return;
 if(n===curList.length)dialog.close();else focusCard(curList[n])
}
function act(val:string){
 const [action,arg,id]=val.split(':');let restore=val;
 switch(action){
 case 'nav':go(arg as View);return;
 case 'lessons':lessons();return;
 case 'lesson':{
  const next=packs.find(p=>routeOf(p)===arg);if(next)showLesson(next,'study',true);return
 }
 case 'compare':compare(+arg);return;
 case 'read':{
  const start=pack.sentences.find(e=>e.level===+arg)!;
  curList=pack.sentences.filter(e=>!st.part||e.level===+arg).map(e=>e.id);
  focusCard(start.id);return
 }
 case 'practice':st.part=+id;go(arg as View);return;
 case 'part':st.part=+arg;filterSaved=false;window.scrollTo(0,0);break;
 case 'cast':cast();return;
 case 'topic':st.topic=arg as Track;filterSaved=false;break;
 case 'translate':st.lang=!st.lang;break;
 case 'saved':filterSaved=!filterSaved;break;
 case 'pin':{
  const was=st.saved.includes(arg);st.saved=was?st.saved.filter(v=>v!==arg):[...st.saved,arg];persist();
  if(dialog.open){if(view==='study')render();focusCard(arg);say(was?'Bookmark removed':'Card saved')}
  else {render(val);toast(was?'Bookmark removed':'Card saved')}return
 }
 case 'card':curList=visible().map(e=>e.id);focusCard(arg);return;
 case 'review':curList=view==='bank'?missedB(gameB()):missedM(gameM());focusCard(arg);return;
 case 'nextcard':progressCard(1);return;
 case 'previous':progressCard(-1);return;
 case 'reveal':{
  const keep=st.lang;st.lang=true;focusCard(current);st.lang=keep;persist();return
 }
 case 'progress':stats();return;
 case 'menu':menu();return;
 case 'close':dialog.close();return;
 case 'download':download();dialog.close();return;
 case 'install':installEvent?.prompt();dialog.close();return;
 case 'confirmreset':confirmReset(true);return;
 case 'reset':st={...initial(),saved:st.saved};filterSaved=false;dialog.close();toast('Progress reset');break;
 case 'mode':st.mode=arg;break;
 case 'amount':st.extras=arg==='extra';break;
 case 'restart':confirmReset(false);return;
 case 'again':if(dialog.open)dialog.close();if(view==='bank')delete st.drafts[bankKey()];else delete st.history[matchKey()];window.scrollTo(0,0);break;
 case 'retry':retry();window.scrollTo(0,0);break;
 case 'swap':{
  st.reverse=!st.reverse;
  for(const board of Object.values(st.history))for(const state of board.rounds){
   [state.left,state.right]=[state.right,state.left];state.pick=null;state.miss=null
  }
  break
 }
 case 'pair':{
  const g=gameM(),r=g.rounds[g.index];const status=match(r,{side:+arg,id});
  if(status==='correct'){
   add(st.match,id);say('Matched. '+r.done.length+' of '+r.left.length);
   restore=r.done.length===r.left.length?'continueM':'pair:0:'+r.left.find(i=>!r.done.includes(i))
  }else if(status==='miss')say('Try a different partner.');
  else if(status==='select')say('Choose the matching item in the other column.');
  break
 }
 case 'continueM':{
  const g=gameM(),r=g.rounds[g.index];if(r.done.length!==r.left.length)return;
  if(g.index+1===g.rounds.length)g.summary=true;else g.index++;
  window.scrollTo(0,0);restore='mode:'+st.mode;break
 }
 case 'continueB':{
  const g=gameB();if(!g.turns[g.index].solved)return;
  if(g.index+1===g.turns.length)g.summary=true;else g.index++;
  window.scrollTo(0,0);restore='put:0';break
 }
 case 'clear':case 'put':case 'take':case 'check':case 'hint':{
  const g=gameB(),t=g.turns[g.index],size=needed(byId[t.id]).length;
  if(t.solved)return;t.error=false;
  if(action==='put'&&!t.chosen.includes(+arg)&&t.chosen.length<size)t.chosen.push(+arg);
  if(action==='take')t.chosen.splice(+arg,1);
  if(action==='clear')t.chosen=[];
  if(action==='hint')hint(t);
  if(action==='check'){
   if(submit(t)){add(st.bank,t.id);say('Correct! '+(byId[t.id].parts?byId[t.id].word:byId[t.id].phrase));restore='continueB'}
   else{say('Try again. Tap a word to remove it.');restore='take:0'}
  }else{
   say(t.chosen.map(i=>t.tiles[i]).join(' ')||'Answer cleared');
   restore=t.chosen.length===size?'check':'put:'+t.tiles.findIndex((v,k)=>!t.chosen.includes(k))
  }
  break
 }
 default:return
 }
 render(restore)
}
let keyboard=false,installEvent:any;
dialog.addEventListener('close',()=>{if(pack.chapters&&view==='study'&&current){current='';render()}});
window.addEventListener('beforeinstallprompt',(e)=>{e.preventDefault();installEvent=e});
window.addEventListener('appinstalled',()=>{installEvent=null;toast('Baybay installed')});
document.addEventListener('change',e=>{
 const target=e.target as HTMLSelectElement;
 if(target.matches('.language-picker select')){
  const next=lastLesson.get(target.value)||courses.get(target.value)?.[0];
  if(next&&next!==pack){
   showLesson(next,'study',true);
   document.querySelector<HTMLSelectElement>('.book-nav select')?.focus?.({preventScroll:true})
  }
  return
 }
 if(target.matches('.part-picker select')){st.part=Number(target.value);filterSaved=false;render();document.querySelector<HTMLSelectElement>('.part-picker select')?.focus({preventScroll:true})}
});
document.addEventListener('click',e=>{
 const btn=(e.target as Element).closest<HTMLButtonElement>('[data-act]');
 if(btn&&!btn.disabled)act(btn.dataset.act!);
 else if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)dialog.close()}
});
document.addEventListener('pointerdown',()=>keyboard=false);
document.addEventListener('keydown',e=>{
 keyboard=true;
 if(dialog.open&&dialog.classList.contains('viewer')&&['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();progressCard(e.key==='ArrowLeft'?-1:1)
 }
});
if(hosted&&'serviceWorker' in navigator)
 navigator.serviceWorker.register('./sw.js').catch(()=>{});
init();
