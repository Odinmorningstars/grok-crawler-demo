const C='gc-v22',F=['links.html','tempo-real.html','manifest.json','icon.svg','icon-180.png','crawler.js','procura.html','gc-common.js','index.html','tudo.html','gc-android.css','gc-android.js','manifest-android.json','icon-192.png','icon-512.png','icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
const n=u.pathname.split('/').filter(Boolean).pop()||'index.html';
const isNav=e.request.mode==='navigate';
if(isNav&&!F.includes(n)){e.respondWith(fetch(e.request,{cache:'no-store'}).catch(()=>caches.match('index.html',{ignoreSearch:true})));return}
if(!F.includes(n))return;
/* HTML/JS: sempre a rede primeiro (sem cache HTTP), para o iPad não ficar preso a um gc-common antigo. */
const net=fetch(e.request,{cache:'no-store'}).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp)).catch(()=>{})}return r});
e.respondWith(net.catch(()=>caches.match(e.request,{ignoreSearch:true}).then(c=>c||caches.match(n,{ignoreSearch:true}).then(c2=>c2||caches.match('index.html',{ignoreSearch:true})))))});
