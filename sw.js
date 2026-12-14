const CACHE_PREFIX = 'aura-mobile:' + self.registration.scope + ':';
const CACHE = CACHE_PREFIX + '4.15.1-raiz-1-reloj1-minutos1-tico1-eco2';
const SHELL = ['./index.html','./avisos.html','./control-avisos.html','./control-avisos.js','./aura-pets.js','./avisos.js','./avisos.css','./mobile.js','./gallery.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./demo.wav'];
SHELL.push("./galeria-config.json", ...["./galeria/cute-burger-cat.jpg","./galeria/cute-dino-chef-cooking-ramen-noodle.jpg","./galeria/cute-dino-gaming.jpg","./galeria/cute-dino-moon.jpg","./galeria/cute-dino-tyrannosaur.jpg","./galeria/cute-dino-working-laptop.jpg","./galeria/dino-playing-skateboard.jpg","./galeria/ilustracion-icono-vectorial-pollo.jpg","./galeria/lindo-chef-dinosaurio-cocinando-fideos-ramen.jpg","./galeria/lindo-dino-t-rex-tocando-guitarra.jpg","./galeria/mascara-demonio-roja-ilustracion-mascara-kabuki_43623-1814.jpg"]);
const scope = self.registration.scope;
const shellURLs = new Set(SHELL.map(path => new URL(path,scope).href));

self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting()));
});

self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(key=>(key.startsWith(CACHE_PREFIX)||key.startsWith('aura-screenpos:'+scope+':'))&&key!==CACHE)
      .map(key=>caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch',event=>{
  const {request}=event;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin||!url.href.startsWith(scope))return;
  const page=url.pathname===new URL('./avisos.html',scope).pathname?'./avisos.html':'./index.html';
  const indexURL=new URL(page,scope).href;
  if(request.mode==='navigate'&&(url.pathname===new URL(scope).pathname||url.pathname===new URL(indexURL).pathname)){
    // Never cache a navigation response carrying OAuth or other query parameters.
    event.respondWith(fetch(request).catch(async()=>{
      const cache=await caches.open(CACHE);
      return (await cache.match(indexURL))||Response.error();
    }));
  }else if(url.href===new URL('./demo.wav',scope).href){
    event.respondWith(demoResponse(request,url.href));
  }else if(shellURLs.has(url.href)){
    event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match(request))||fetch(request)));
  }
});


async function demoResponse(request,url){
  const cached=await (await caches.open(CACHE)).match(url);
  if(!cached)return fetch(request);
  const range=request.headers.get('range');
  if(!range)return cached;
  const match=/^bytes=(\d*)-(\d*)$/i.exec(range);
  if(!match||(!match[1]&&!match[2]))return fetch(request);
  const data=await cached.arrayBuffer();
  const start=match[1]?Number(match[1]):Math.max(0,data.byteLength-Number(match[2]));
  const end=match[1]&&match[2]?Math.min(data.byteLength-1,Number(match[2])):data.byteLength-1;
  if(start>end||start>=data.byteLength){
    return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+data.byteLength}});
  }
  return new Response(data.slice(start,end+1),{status:206,headers:{
    'Content-Type':'audio/wav','Accept-Ranges':'bytes','Content-Length':String(end-start+1),
    'Content-Range':'bytes '+start+'-'+end+'/'+data.byteLength
  }});
}
