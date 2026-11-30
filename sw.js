const V='pja-v1',A=['./','./index.html','./offline.html','./css/styles.css','./js/app.js','./manifest.webmanifest','./favicon.svg','./icons/icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(A))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
if(u.origin!==location.origin){return}
if(r.mode==='navigate'){e.respondWith(fetch(r).catch(()=>caches.match('./index.html').then(x=>x||caches.match('./offline.html'))));return}
e.respondWith(caches.match(r).then(c=>c||fetch(r).then(n=>{const cp=n.clone();caches.open(V).then(ch=>ch.put(r,cp));return n})))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(l=>l.length?l[0].focus():clients.openWindow('./index.html#alert')))});