const CACHE_PREFIX = 'aura-mobile:' + self.registration.scope + ':';
const CACHE = CACHE_PREFIX + '4.0.0';
const SHELL = ['./index.html','./mobile.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
const scope = self.registration.scope;
const shellURLs = new Set(SHELL.map(path => new URL(path,scope).href));

self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)));
});

self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(key=>key.startsWith(CACHE_PREFIX)&&key!==CACHE)
      .map(key=>caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch',event=>{
  const {request}=event;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin||!url.href.startsWith(scope))return;
  const indexURL=new URL('./index.html',scope).href;
  if(request.mode==='navigate'&&(url.pathname===new URL(scope).pathname||url.pathname===new URL(indexURL).pathname)){
    // Never cache a navigation response carrying OAuth or other query parameters.
    event.respondWith(fetch(request).catch(async()=>{
      const cache=await caches.open(CACHE);
      return (await cache.match(indexURL))||Response.error();
    }));
  }else if(shellURLs.has(url.href)){
    event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match(request))||fetch(request)));
  }
});

