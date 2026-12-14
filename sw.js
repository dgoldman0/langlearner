// A second reader can be installed at a different path on the same origin.
const prefix='baybay-'+self.registration.scope+'|';
const VERSION=prefix+'RELEASE_ID';
const home=new URL('./',self.location).href;
const resources=['./','./icon-192.png','./icon-512.png','./manifest.webmanifest'].map(path=>new URL(path,home).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const bucket=await caches.open(VERSION);
 for(const url of resources){
  const r=await fetch(url,{cache:'reload',credentials:'same-origin'});
  if(!r.ok || r.redirected || (url===home && !(await r.clone().text()).includes('id="program"')))throw Error('Unexpected lesson response');
  await bucket.put(url,r);
 }
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const id of await caches.keys())if(id.startsWith(prefix)&&id!==VERSION)await caches.delete(id);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 if(e.request.method!=='GET'||url.origin!==location.origin)return;
 const target=url.href===home+'index.html'?home:url.href;
 if(!resources.includes(target))return;
 e.respondWith((async()=>{
  try{return await fetch(e.request)}catch{
   const saved=await (await caches.open(VERSION)).match(target);return saved||Response.error();
  }
 })());
});
