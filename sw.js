const cacheName='wayline-shell-v12';
const shell=['./','index.html','portal.html','map.html','wayline-ui/auth-config.js','wayline-ui/auth-sdk.js','wayline-ui/jsQR.js','wayline-ui/demo-qr.js','wayline-ui/theme.css','wayline-ui/shared.js','wayline-ui/planner.js','wayline-ui/type.woff2','wayline-ui/tamil.woff2','wayline-ui/devanagari.woff2','shuttle-ui/leaflet.js','shuttle-ui/leaflet.css','shuttle-ui/shuttle.css','shuttle-ui/outlined.css','shuttle-ui/material-symbols-outlined.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(shell)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const key of await caches.keys())if(/^wayline-shell-v([0-9]|1[01])$/.test(key))await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(u.origin!==location.origin||e.request.method!=='GET'||u.pathname.includes('/api/'))return
 const key=shell.find(x=>new URL(x,registration.scope).pathname===u.pathname)
 if(!key&&!['/map','/portal'].includes(u.pathname))return
 e.respondWith(fetch(e.request).catch(()=>caches.match(key||u.pathname.slice(1)+'.html')))
})
self.addEventListener('push',e=>{
 const message=e.data?.json()
 if(message?.body)e.waitUntil(self.registration.showNotification('Wayline',{body:message.body,tag:'wayline-ride'}))
})
self.addEventListener('notificationclick',e=>{
 e.notification.close()
 e.waitUntil(clients.matchAll({type:'window'}).then(list=>list.length?list[0].focus():clients.openWindow('./')))
})
