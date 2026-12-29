/* 讓網頁沒有網路也打得開。V 每次更新都會換，換了就會重新下載。 */
const V='4003961531',APP='app-'+V,FONT='font-1',FILES=['./','index.html','art.js','app.js','store.js','fb.js','manifest.webmanifest','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png'];
addEventListener('install',e=>{e.waitUntil(caches.open(APP).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting()))});
addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('app-')&&x!==APP).map(x=>caches.delete(x)))).then(()=>clients.claim()))});
addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 if(u.origin===location.origin)return e.respondWith(caches.open(APP).then(async c=>(await c.match(r.mode==='navigate'?'index.html':r,{ignoreSearch:true}))||fetch(r)));
 if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(caches.open(FONT).then(async c=>{const h=await c.match(r);if(h)return h;const f=await fetch(r);if(f.ok||f.type==='opaque')c.put(r,f.clone());return f}))});
