const CACHE='mind4money-shell-v12';
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE),url=new URL('./',self.registration.scope);
 const response=await fetch(url,{cache:'reload'});if(!response.ok)throw Error('Shell unavailable');
 const html=await response.clone().text();await cache.put(url,response);
 const assets=[...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)].map(m=>new URL(m[1],url).href).filter(x=>x.startsWith(self.registration.scope));
 await cache.addAll([...assets,new URL('manifest.webmanifest',url),new URL('app-icon.svg',url),new URL('favicon.png',url)]);
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('mind4money-shell-')&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 const url=new URL(req.url);
 if(req.mode==='navigate'){event.respondWith(fetch(req).catch(()=>caches.match(new URL('./',self.registration.scope))));return;}
 if(!url.pathname.includes('/assets/')&&!/\/(?:manifest\.webmanifest|app-icon\.svg|favicon\.png)$/.test(url.pathname))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE);const cached=await cache.match(req);if(cached)return cached;const res=await fetch(req);if(res.ok)await cache.put(req,res.clone());return res;})());
});
