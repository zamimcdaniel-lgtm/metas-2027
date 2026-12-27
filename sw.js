// Abre la app sin internet. La página se pide siempre a la red y solo usa la copia si no hay señal.
const C='metas-2027',PAG=new URL('./',location).href,FIJOS=/^https:\/\/(www\.gstatic\.com\/firebasejs|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;
const limpia=u=>u.split('#')[0];
// La copia de la página se cambia solo cuando ya están todos sus archivos: nunca quedan versiones mezcladas.
async function guarda(r){
  const t=await r.clone().text(),js=[...t.matchAll(/<script src="(\w+\.js(?:\?v=\d+)?)"/g)].map(m=>new URL(m[1],PAG).href);
  if(!js.some(u=>u.includes('app.js')))return;
  const c=await caches.open(C),rs=await Promise.all(js.map(u=>fetch(u,{cache:'no-cache'})));
  if(rs.some(x=>!x.ok))return;
  await Promise.all(rs.map((x,i)=>c.put(js[i],x)));
  await c.put(PAG,r);
  for(const k of await c.keys())if(/\.js(\?|$)/.test(k.url)&&k.url.startsWith(PAG)&&!js.includes(k.url))await c.delete(k);
}
const trae=()=>fetch(PAG,{cache:'no-cache'});
async function pagina(red){
  const vieja=await (await caches.open(C)).match(PAG);
  if(!vieja)return red;
  return Promise.race([red.then(r=>r.ok?r:vieja),new Promise(s=>setTimeout(s,3500,vieja))]).catch(()=>vieja);
}
async function archivo(url,fijo){
  const c=await caches.open(C),hay=await c.match(url);
  if(hay)return hay;
  const r=await fetch(url,fijo?{mode:'cors',credentials:'omit'}:{});
  if(r.ok)await c.put(url,r.clone()).catch(()=>{});
  return r;
}
addEventListener('install',e=>{skipWaiting();e.waitUntil(trae().then(guarda))});
addEventListener('activate',e=>e.waitUntil(clients.claim()));
addEventListener('fetch',e=>{
  const q=e.request,url=limpia(q.url);
  if(q.method!=='GET')return;
  if(q.mode==='navigate'){
    const p=url.split('?')[0];
    if(p!==PAG&&p!==PAG+'index.html')return;
    const red=trae();
    e.waitUntil(red.then(r=>r.ok&&guarda(r.clone())).catch(()=>{}));
    e.respondWith(pagina(red));
  }else if(FIJOS.test(url))e.respondWith(archivo(url,true));
  else if(url.startsWith(PAG)&&/\.(js|png|webmanifest)(\?|$)/.test(url))e.respondWith(archivo(url));
});
