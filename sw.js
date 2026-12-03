const V='bkk-html-v1',IMG='bkk-img-v1';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.add('./index.html')).catch(()=>{}))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('bkk-')&&k!==V&&k!==IMG).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url),same=u.origin===self.location.origin;
  if(r.mode==='navigate'||(same&&/\/(index\.html)?$/.test(u.pathname))){e.respondWith(page(r));return}
  if(same){e.respondWith(swr(r));return}
  if(/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)||/(^|\.)wikimedia\.org$/.test(u.hostname)){e.respondWith(cf(r));return}
});
async function page(r){
  const c=await caches.open(V),f=fetch(r).then(res=>{if(res&&res.ok)c.put('./index.html',res.clone());return res});
  const hit=await c.match('./index.html');
  if(!hit)return f;
  return Promise.race([f.catch(()=>hit),new Promise(ok=>setTimeout(()=>ok(hit),3000))]);
}
async function swr(r){
  const c=await caches.open(IMG),hit=await c.match(r,{ignoreSearch:true});
  const f=fetch(r).then(res=>{if(res&&res.ok)c.put(r,res.clone());return res}).catch(()=>hit);
  return hit||f;
}
async function cf(r){
  const c=await caches.open(IMG),hit=await c.match(r);if(hit)return hit;
  const res=await fetch(r);if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res;
}
