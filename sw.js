const CACHE='rtc-shell-3.11-4f6353bac3ec';
const MAP_CACHE='rtc-map-v1',MAP_HOST='tiles.openfreemap.org';
// Mapa offline: blocos e glifos do cache primeiro (imutáveis por versão); estilo, TileJSON e sprites pela rede, com cache se cair ou demorar.
const fromMap=url=>caches.open(MAP_CACHE).then(c=>c.match(url));
const PHOTO_CACHE='rtc-photos-v1',PHOTO_HOST=/^(upload|thumb)\.wikimedia\.org$/;
// foto do destino: guardada na primeira vez que aparece; depois abre sem internet
const photo=async req=>{const c=await caches.open(PHOTO_CACHE),hit=await c.match(req.url);if(hit)return hit;const r=await fetch(req);if(r.ok||r.type==='opaque'){const keys=await c.keys();if(keys.length>=40)await c.delete(keys[0]);await c.put(req.url,r.clone())}return r};
const slow=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(Error('timeout')),ms))]);
const FILES=["./","./assets/Account-BNhcm0nf.css","./assets/Account-DZ_mSG-X.js","./assets/Cockpit-sTt_ezx1.js","./assets/CockpitMap-C7H-y39t.js","./assets/HeroScene-D39Roe4U.js","./assets/JourneyAtlas-pdGRs4D6.js","./assets/MapCanvas-DwFvt2-i.js","./assets/Memorial-DZPykpUg.js","./assets/Memorial-DmKtPfPg.css","./assets/Memories-D7FdaIWp.js","./assets/PlanStory-CcrBFsqu.js","./assets/Planner-Dqxaeb_0.js","./assets/PlannerMap-DjTBnaJ7.js","./assets/Story-D7Fs2HLc.js","./assets/backup-Dj5jJIbk.js","./assets/client-BdKmkSDQ.js","./assets/dist-N-wO03gy.js","./assets/engine-Ch4_5aS9.js","./assets/index-DBZtNUuD.js","./assets/index-DiiKF6Si.css","./assets/jsx-runtime-C3cWAN_r.js","./assets/maplibre-gl-Bjz4VXhZ.js","./assets/maplibre-gl-C_xo-iQb.js","./assets/maplibre-gl-qvkd0SPb.css","./assets/maplibre-gl-worker-DTh23QKw.js","./assets/mission-7lNSN20U.js","./assets/model-DS-v8l1Q.js","./assets/motionFeatures-DvaSOz9A.js","./assets/registry-D5bfG1nD.js","./assets/remote-DJSlmF1I.js","./assets/repository-B2SdRPFB.js","./assets/rolldown-runtime-XKyaHtl9.js","./assets/runtime-CKFbZUQT.js","./icons/icon-192.png","./icons/icon-512.png","./icons/maskable-512.png","./index.html","./manifest.webmanifest"];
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
