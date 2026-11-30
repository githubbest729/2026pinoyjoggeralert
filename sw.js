const V='pja-v3',API='pja-api-v2';
const A=['./','./index.html','./offline.html','./manifest.webmanifest','./css/styles.css','./js/app.js','./favicon.svg','./favicon.ico','./apple-touch-icon.png','./assets/runner-badge.svg','./icons/icon-72.png','./icons/icon-96.png','./icons/icon-128.png','./icons/icon-144.png','./icons/icon-152.png','./icons/icon-192.png','./icons/icon-384.png','./icons/icon-512.png','./icons/icon-maskable-192.png','./icons/icon-maskable-512.png','./icons/favicon-16x16.png','./icons/favicon-32x32.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(A))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!==API).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data&&(e.data==='SKIP_WAITING'||e.data.type==='SKIP_WAITING'))self.skipWaiting()});
const timeout=(p,ms)=>new Promise((res,rej)=>{const t=setTimeout(()=>rej(new Error('timeout')),ms);p.then(v=>{clearTimeout(t);res(v)},e=>{clearTimeout(t);rej(e)})});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
if(u.hostname.endsWith('open-meteo.com')){e.respondWith(timeout(fetch(r),4000).then(n=>{const cp=n.clone();caches.open(API).then(c=>c.put(r,cp));return n}).catch(()=>caches.open(API).then(c=>c.match(r)).then(x=>x||new Response('{"offline":true}',{status:200,headers:{'Content-Type':'application/json','X-Offline-Fallback':'1'}}))));return}
if(u.origin!==location.origin)return;
if(r.mode==='navigate'){e.respondWith(fetch(r).catch(()=>caches.match(r,{ignoreSearch:true}).then(x=>x||caches.match('./offline.html'))));return}
e.respondWith(caches.match(r).then(c=>c||fetch(r).then(n=>{if(n.ok){const cp=n.clone();caches.open(V).then(ch=>ch.put(r,cp))}return n})))});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=new URL('./index.html#alert',self.registration.scope).href;e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l[0];if(c){c.postMessage({type:'GOTO',hash:'#alert'});return c.focus()}return clients.openWindow(url)}))});