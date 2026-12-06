import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { networkInterfaces } from 'node:os';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = new URL('./',import.meta.url);
const token = randomBytes(16).toString('hex');
const port = Number(process.argv[2] || 4173);
const types = {html:'text/html',js:'text/javascript',css:'text/css',jpg:'image/jpeg',png:'image/png',wav:'audio/wav',json:'application/json',webmanifest:'application/manifest+json'};
const allowed = new Set([
  ...["galeria/cute-burger-cat.jpg","galeria/cute-dino-chef-cooking-ramen-noodle.jpg","galeria/cute-dino-gaming.jpg","galeria/cute-dino-moon.jpg","galeria/cute-dino-tyrannosaur.jpg","galeria/cute-dino-working-laptop.jpg","galeria/dino-playing-skateboard.jpg","galeria/ilustracion-icono-vectorial-pollo.jpg","galeria/lindo-chef-dinosaurio-cocinando-fideos-ramen.jpg","galeria/lindo-dino-t-rex-tocando-guitarra.jpg","galeria/mascara-demonio-roja-ilustracion-mascara-kabuki_43623-1814.jpg"],
  'index.html','avisos.html','control-avisos.html','control-avisos.js','aura-pets.js','avisos.js','avisos.css','sw.js','manifest.webmanifest',
  ...['index.html','mobile.js','gallery.js','galeria-config.json','demo.wav','icon-192.png','icon-512.png']
]);
const ids = new Set(['cocina','super','vuelvo','ocupado','custom','none']);
let revision = 0;
let notice = null;

function json(res,status,data) {
  res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});
  res.end(JSON.stringify(data));
}
async function update(req,res) {
  if (req.headers.authorization !== 'Bearer ' + token) return json(res,401,{error:'Código de acceso inválido'});
  if (req.method === 'GET') return json(res,200,{revision,notice});
  if (req.method !== 'PUT') return json(res,405,{error:'Método no permitido'});
  let data = '';
  try {
    for await (const chunk of req) {
      data += chunk;
      if (data.length > 1024) {
        json(res,413,{error:'Aviso demasiado largo'});
        return;
      }
    }
    const value = JSON.parse(data);
    const now = Date.now();
    if (!ids.has(value?.id) || typeof value.custom !== 'string' || value.custom.length > 64 ||
        (value.id === 'custom' && !value.custom.trim()) ||
        !Number.isFinite(value.since) || value.since < 0 || value.since > now + 86400000 ||
        (value.until !== null && (!Number.isFinite(value.until) || Math.abs(now - value.until) > 86400000))) {
      return json(res,400,{error:'Aviso inválido'});
    }
    const watch=value.watch;
    if(watch!=null&&(!Number.isSafeInteger(watch.ms)||watch.ms<0||
      (watch.start!==null&&(!Number.isSafeInteger(watch.start)||watch.start<0||watch.start>now+86400000)))){
      return json(res,400,{error:'Cronómetro inválido'});
    }
    notice = {id:value.id,custom:value.custom,since:value.since,until:value.until,
      watch:watch&&value.id!=='none'&&!value.until?{ms:watch.ms,start:watch.start}:null};
    revision++;
    return json(res,200,{revision,notice});
  } catch {
    return json(res,400,{error:'Aviso inválido'});
  }
}

const server = createServer((req,res) => {
  const pathname = new URL(req.url,'http://localhost').pathname;
  if (pathname === '/api/aviso') {
    void update(req,res);
    return;
  }
  const name = pathname === '/' ? 'index.html' : pathname.slice(1);
  if (!allowed.has(name) || !['GET','HEAD'].includes(req.method)) {
    res.writeHead(404).end();
    return;
  }
  const file = fileURLToPath(new URL(name,root));
  try {
    const size = statSync(file).size;
    const type = types[name.split('.').pop()];
    res.writeHead(200,{'Content-Type':type,'Content-Length':size,'Cache-Control':'no-cache','Referrer-Policy':'no-referrer'});
    if (req.method === 'HEAD') res.end();
    else createReadStream(file).on('error',() => res.destroy()).pipe(res);
  } catch {
    res.writeHead(404).end();
  }
});
server.listen(port,'0.0.0.0',() => {
  const actualPort = server.address().port;
  const addresses = Object.values(networkInterfaces()).flat().filter(item => item?.family === 'IPv4' && !item.internal);
  function printLinks(host) {
    const base = 'http://' + host + ':' + actualPort;
    console.log('Pantalla: ' + base + '/index.html#avisos/' + token);
    console.log('Mando:    ' + base + '/control-avisos.html#' + token);
  }
  console.log('Conectá la pantalla y el teléfono a la misma red Wi-Fi.');
  for (const {address} of addresses) printLinks(address);
  if (!addresses.length) console.log('Sin dirección de red local detectada.');
  console.log('Prueba en esta computadora:');
  printLinks('localhost');
});
