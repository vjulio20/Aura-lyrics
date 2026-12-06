(()=>{
  const dialog=$('#sharedGallery'), grid=$('#galleryItems'), note=$('#galleryNotice');
  const refresh=$('#galleryRefresh'), contribute=$('#galleryContribute');
  const configUrl=new URL('./galeria-config.json',document.baseURI);
  let repo,branch,folder,items=[],mode='mascot',opening=0;
  const bundled={
  "cute-burger-cat.jpg": "624be46bb64b26a645318e8154d08f1cc03ffe23",
  "cute-dino-chef-cooking-ramen-noodle.jpg": "1e964dd3f0384cf6534316eb80a1f8f3b7595762",
  "cute-dino-gaming.jpg": "0e6cf2ed0872a7a84722cdfb7b192488406119ba",
  "cute-dino-moon.jpg": "eea292e79fa7309ceefc223f7b6a236001973813",
  "cute-dino-tyrannosaur.jpg": "f8fff9be426798969a053f4bd4e838c54ae07a5e",
  "cute-dino-working-laptop.jpg": "6a75fdbae52d731bce637dcba0aeacaabb780cd8",
  "dino-playing-skateboard.jpg": "e5ba2d4ddf68e73701107bcf90567cfbd178e08d",
  "ilustracion-icono-vectorial-pollo.jpg": "93b21ec2a703a5a682293febd564e0db4861bd81",
  "lindo-chef-dinosaurio-cocinando-fideos-ramen.jpg": "ec49e5f7031e3704e5e0d719372b16192de2a02f",
  "lindo-dino-t-rex-tocando-guitarra.jpg": "5f385f7bf4b98e327162deb14483798749f38e8a",
  "mascara-demonio-roja-ilustracion-mascara-kabuki_43623-1814.jpg": "cbd41da708cb547ba894d663bd5b5a20ce0ff96c"
};
  const localUrl=name=>location.protocol==='file:'?
    'https://raw.githubusercontent.com/vjulio20/Aura-lyrics/main/galeria/'+encodeURIComponent(name):
    new URL('./galeria/'+encodeURIComponent(name),document.baseURI).href;
  function bundledItems(){return Object.keys(bundled).map(name=>({name,url:localUrl(name)}))}
  let applying=false;
  function pagesRepo(url){
    if(!url.hostname.endsWith('.github.io'))return '';
    const owner=url.hostname.slice(0,-10);
    const first=url.pathname.split('/').filter(Boolean)[0];
    return owner+'/'+(first&&!first.includes('.')?first:url.hostname);
  }
  function urlParts(text){return text.split('/').map(encodeURIComponent).join('/')}
  async function github(path){
    const response=await fetch('https://api.github.com/repos/'+repo+path,{cache:'no-store',credentials:'omit'});
    if(!response.ok)throw Error(response.status===403||response.status===429?
      'GitHub limitó las consultas. Volvé a intentar más tarde.':
      'No se pudo leer la galería. Revisá el repositorio público, la rama y la carpeta.');
    return response.json();
  }
  function render(){
    grid.replaceChildren();
    for(const file of items){
      const button=document.createElement('button'),image=new Image(),label=document.createElement('span');
      button.type='button';button.className='gallery-tile';
      image.alt='';image.loading='lazy';image.decoding='async';image.referrerPolicy='no-referrer';
      if(file.remote)image.onerror=()=>{image.onerror=null;image.src=file.remote};
      image.src=file.url;label.textContent=file.name.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ');
      button.append(image,label);
      button.onclick=async()=>{
        const generation=opening,kind=mode;
        if(applying)return;
        applying=true;button.disabled=true;note.textContent='Aplicando imagen…';
        try{
          let response;
          try{response=await fetch(file.url,{credentials:'omit'})}catch(error){if(!file.remote)throw error}
          if(!response?.ok&&file.remote)response=await fetch(file.remote,{credentials:'omit'});
          if(!response.ok)throw Error();
          const blob=await response.blob();
          if(!blob.type.startsWith('image/')||blob.size>12*1024*1024)throw Error();
          if(generation!==opening||!dialog.open)return;
          await (kind==='mascot'?applyPetFile(blob):applyBackgroundFile(blob));
          if(generation===opening&&dialog.open)dialog.close();
        }catch(error){if(generation===opening)note.textContent=location.protocol==='file:'?'Abrí Aura desde su enlace web o el servidor local para cargar imágenes.':error.message?.startsWith('Aura ')?error.message:'No se pudo cargar la imagen. Revisá la conexión y reintentá.'}
        finally{applying=false;button.disabled=false}
      };
      grid.append(button);
    }
  }
  async function load(){
    const generation=++opening;
    items=bundledItems();render();
    refresh.disabled=true;note.textContent='Elegí una imagen. Buscando novedades…';
    contribute.hidden=true;
    try{
      const res=await fetch(configUrl,{cache:'no-store'});
      if(!res.ok)throw Error('Falta galeria-config.json en la publicación.');
      const conf=await res.json();
      const repository=(conf.repositorio||pagesRepo(location)).trim();
      if(!/^[\w.-]+\/[\w.-]+$/.test(repository))throw Error('Configurá el repositorio público en galeria-config.json para activar la galería.');
      if(generation!==opening)return;
      repo=repository;folder=(conf.carpeta||'galeria').replace(/^\/+|\/+$/g,'');
      if(folder.split('/').some(s=>!s||s==='.'||s==='..'))throw Error('La carpeta configurada no es válida.');
      const chosen=conf.rama||(await github('')).default_branch;
      if(generation!==opening)return;
      branch=chosen;
      contribute.href='https://github.com/'+repo+'/upload/'+urlParts(branch)+'/'+urlParts(folder);
      contribute.hidden=false;
      const entries=await github('/contents/'+urlParts(folder)+'?ref='+encodeURIComponent(branch));
      if(generation!==opening)return;
      if(!Array.isArray(entries))throw Error('La ruta de galería debe ser una carpeta.');
      items=entries.filter(f=>f.type==='file'&&/\.(png|jpe?g|webp|gif)$/i.test(f.name)&&f.size<=12*1024*1024&&
        typeof f.download_url==='string'&&new URL(f.download_url).origin==='https://raw.githubusercontent.com')
        .map(f=>({name:f.name,url:bundled[f.name]===f.sha?localUrl(f.name):f.download_url,remote:bundled[f.name]===f.sha?f.download_url:null})).sort((a,b)=>a.name.localeCompare(b.name,'es'));
      render();note.textContent=items.length?'Elegí una imagen para aplicarla.':'La galería está lista para recibir su primera imagen.';
    }catch(error){if(generation===opening)note.textContent='Mostrando las mascotas incluidas. '+(error.message||'Revisá tu conexión.')}
    finally{if(generation===opening)refresh.disabled=false}
  }
  function open(kind){mode=kind;$('#galleryTitle').textContent=kind==='mascot'?'Galería de mascotas':'Galería de fondos';dialog.showModal();load()}
  $('#galleryPets').onclick=()=>open('mascot');
  $('#galleryScenes').onclick=()=>open('scene');
  dialog.addEventListener('close',()=>{if(!dialog.open)opening++});
  refresh.onclick=load;
})();
