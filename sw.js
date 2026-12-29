// Online: fetch the newest file and keep a copy. Offline: use the saved copy.
const CACHE='club-app-v2';
const keyOf=u=>{const x=new URL(u);x.search='';x.hash='';if(x.pathname.endsWith('/'))x.pathname+='index.html';return x.href};
async function fresh(url){
  const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),6000);
  try{const r=await fetch(url,{cache:'no-store',signal:stop.signal});if(!r.ok)throw r.status;
    const c=await caches.open(CACHE);await c.put(keyOf(url),r.clone());return r}
  finally{clearTimeout(timer)}
}
self.addEventListener('install',e=>{self.skipWaiting();
  e.waitUntil(Promise.allSettled(['index.html','members.json','manifest.json','icon-192.png','icon-512.png'].map(f=>fresh(new URL(f,self.location).href))))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==self.location.origin)return;
  e.respondWith(fresh(e.request.url).catch(async()=>(await caches.match(keyOf(e.request.url)))||Response.error()))});
