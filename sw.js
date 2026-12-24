const V='mz-v4-1';
const A=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./icon-maskable-192.png','./icon-maskable-512.png','./apple-touch-icon.png'];
const FONT=/^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(V);await Promise.all(A.map(u=>c.add(u).catch(()=>{})));self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==V)await caches.delete(k);await self.clients.claim()})())});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 if(FONT.test(r.url)){e.respondWith((async()=>{const m=await caches.match(r);if(m)return m;try{const res=await fetch(r);const c=await caches.open(V);if(res&&res.ok)c.put(r,res.clone());return res}catch(err){return new Response('',{status:504})}})());return}
 const u=new URL(r.url);if(u.origin!==location.origin)return;
 if(r.mode==='navigate'){
  e.respondWith((async()=>{try{const res=await fetch(r);const c=await caches.open(V);if(res&&res.ok)c.put(r,res.clone());return res}catch(err){return (await caches.match(r))||(await caches.match('./index.html'))||(await caches.match('./'))||new Response('غير متصل',{status:503})}})());return}
 e.respondWith((async()=>{const m=await caches.match(r);if(m)return m;try{const res=await fetch(r);if(res&&res.ok){const c=await caches.open(V);c.put(r,res.clone())}return res}catch(err){return new Response('',{status:504})}})());
});
