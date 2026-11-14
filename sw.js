const CACHE='rtc-shell-3.12-94c06bffdbd4';
const MAP_CACHE='rtc-map-v1',MAP_HOST='tiles.openfreemap.org';
// Mapa offline: blocos e glifos do cache primeiro (imutáveis por versão); estilo, TileJSON e sprites pela rede, com cache se cair ou demorar.
const fromMap=url=>caches.open(MAP_CACHE).then(c=>c.match(url));
const PHOTO_CACHE='rtc-photos-v1',PHOTO_HOST=/^(upload|thumb)\.wikimedia\.org$/;
// foto do destino: guardada na primeira vez que aparece; depois abre sem internet
const photo=async req=>{const c=await caches.open(PHOTO_CACHE),hit=await c.match(req.url);if(hit)return hit;const r=await fetch(req);if(r.ok||r.type==='opaque'){const keys=await c.keys();if(keys.length>=40)await c.delete(keys[0]);await c.put(req.url,r.clone())}return r};
const slow=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(Error('timeout')),ms))]);
const FILES=["./","./assets/Account-BNhcm0nf.css","./assets/Account-BqNqLWER.js","./assets/Cockpit-DQPg_aHl.js","./assets/CockpitMap-HSnmbnC6.js","./assets/HeroScene-XmNsLg4t.js","./assets/JourneyAtlas-BhUt7rDC.js","./assets/MapCanvas-BERFL5MI.js","./assets/Memorial-DMEuQPXi.js","./assets/Memorial-DmKtPfPg.css","./assets/Memories-DBO4MCFw.js","./assets/PlanStory-BeN3a_kd.js","./assets/Planner-C1U-V-9R.js","./assets/PlannerMap-gtB2yIpP.js","./assets/Story-CUBfx7h3.js","./assets/backup-Dj5jJIbk.js","./assets/client-CQ395JJx.js","./assets/dist-N-wO03gy.js","./assets/engine-CN31vIwt.js","./assets/index-BIuhVNDE.js","./assets/index-gI7nlz5F.css","./assets/jsx-runtime-C3cWAN_r.js","./assets/mapLayers-DQjUCVl5.js","./assets/maplibre-gl-Bjz4VXhZ.js","./assets/maplibre-gl-C_xo-iQb.js","./assets/maplibre-gl-qvkd0SPb.css","./assets/maplibre-gl-worker-DTh23QKw.js","./assets/mission-BczASh4N.js","./assets/model-DS-v8l1Q.js","./assets/motionFeatures-D1Nwxi4j.js","./assets/registry-NTdsCLER.js","./assets/remote-ELDn9Tsk.js","./assets/repository-B2SdRPFB.js","./assets/rolldown-runtime-XKyaHtl9.js","./assets/runtime-CKFbZUQT.js","./icons/icon-192.png","./icons/icon-512.png","./icons/maskable-512.png","./index.html","./manifest.webmanifest"];
const urls=new Set(FILES.map(p=>new URL(p,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES))));
self.addEventListener('message',event=>{if(event.data?.type==='ACTIVATE')self.skipWaiting()});
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('rtc-shell-')&&key!==CACHE)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('fetch',event=>{const req=event.request;if(req.method!=='GET')return;const u=new URL(req.url);
if(PHOTO_HOST.test(u.hostname)){event.respondWith(photo(req));return;}
if(u.hostname===MAP_HOST){if(/\.(pbf|png)$/.test(u.pathname)&&!u.pathname.startsWith('/sprites/'))event.respondWith(fromMap(req.url).then(hit=>hit||fetch(req)));else event.respondWith((async()=>{const net=fetch(req);try{return await slow(net,4000)}catch{return await fromMap(req.url)||net}})());return;}
if(u.origin!==self.location.origin)return;
if(req.mode==='navigate'){event.respondWith(fetch(req).catch(async()=>{const cache=await caches.open(CACHE);return await cache.match('./index.html')||Response.error()}));return;}
if(urls.has(req.url))event.respondWith(caches.open(CACHE).then(async cache=>await cache.match(req)||fetch(req)));
});
