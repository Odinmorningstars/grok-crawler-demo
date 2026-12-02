const C='gc-v11',F=['links.html','tempo-real.html','manifest.json','icon.svg','icon-180.png','crawler.js','procura.html','gc-common.js','index.html','tudo.html'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
const n=u.pathname.split('/').filter(Boolean).pop()||'index.html';
if(e.request.mode==='navigate'&&!F.includes(n)){e.respondWith(fetch(e.request).catch(()=>caches.match('index.html',{ignoreSearch:true})));return}
if(!F.includes(n))return;
e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(c=>c||caches.match('index.html',{ignoreSearch:true}))))});
