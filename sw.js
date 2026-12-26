const CACHE='nova-ai-pwa-v21';
const ASSETS=['./','./index.html','./styles.css?v=13','./app.js?v=21','./manifest.webmanifest','./icons/nova.svg'];
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(ASSETS);await self.skipWaiting();})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)));await self.clients.claim();})()));
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET'||new URL(request.url).origin!==self.location.origin)return;
 event.respondWith((async()=>{
  try{
   const response=await fetch(request,{cache:'no-store'});
   if(response.ok){const cache=await caches.open(CACHE);cache.put(request,response.clone()).catch(()=>{});}
   return response;
  }catch(error){
   const cached=await caches.match(request);
   if(cached)return cached;
   if(request.mode==='navigate')return caches.match('./index.html');
   throw error;
  }
 })());
});
