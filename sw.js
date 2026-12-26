// keeps the app working offline. Only touches its own cache.
const NAME='savings-challenge-1',FILES=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','poppins-400.woff','poppins-500.woff','poppins-600.woff'];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('savings-challenge-')&&n!==NAME).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{
  const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
  if(q.mode==='navigate'){ // the newest page when online, the stored one after 4 seconds or offline
    const net=fetch(q.url,{cache:'no-cache'}).then(async r=>{if(r.ok)await(await caches.open(NAME)).put('./',r.clone());return r});
    const old=()=>caches.open(NAME).then(c=>c.match('./'));
    e.waitUntil(net.catch(()=>{}));
    e.respondWith(Promise.race([net.then(async r=>r.ok?r:(await old())||r),new Promise(z=>setTimeout(z,4000)).then(async()=>(await old())||net)]).catch(async()=>(await old())||Response.error()));
  }else e.respondWith(caches.open(NAME).then(c=>c.match(q)).then(r=>r||fetch(q)));
});
