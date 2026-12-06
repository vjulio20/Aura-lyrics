const CACHE_PREFIX = 'aura-screenpos:' + self.registration.scope + ':';
const CACHE = CACHE_PREFIX + '4-ahorro1-galeria1';
const SHELL = ['./index.html','./aura-pets.js','./avisos.js','./avisos.css','./karaoke/index.html','./karaoke/mobile.js','./karaoke/gallery.js','./manifest.webmanifest','./karaoke/icon-192.png','./karaoke/icon-512.png','./karaoke/demo.wav'];
SHELL.push("./karaoke/galeria-config.json", ...["./karaoke/galeria/cute-burger-cat.jpg","./karaoke/galeria/cute-dino-chef-cooking-ramen-noodle.jpg","./karaoke/galeria/cute-dino-gaming.jpg","./karaoke/galeria/cute-dino-moon.jpg","./karaoke/galeria/cute-dino-tyrannosaur.jpg","./karaoke/galeria/cute-dino-working-laptop.jpg","./karaoke/galeria/dino-playing-skateboard.jpg","./karaoke/galeria/ilustracion-icono-vectorial-pollo.jpg","./karaoke/galeria/lindo-chef-dinosaurio-cocinando-fideos-ramen.jpg","./karaoke/galeria/lindo-dino-t-rex-tocando-guitarra.jpg","./karaoke/galeria/mascara-demonio-roja-ilustracion-mascara-kabuki_43623-1814.jpg"]);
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
  const indexURL = new URL(url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname, scope).href;
  const navigationPages = [new URL('./index.html',scope).href,new URL('./karaoke/index.html',scope).href];
  if(request.mode==='navigate'&&navigationPages.includes(indexURL)){
    // Never cache a navigation response carrying OAuth or other query parameters.
    event.respondWith(fetch(request).catch(async()=>{
      const cache=await caches.open(CACHE);
      return (await cache.match(indexURL))||Response.error();
    }));
  }else if(url.href===new URL('./karaoke/demo.wav',scope).href){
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
