(()=>{
  const dialog=$('#sharedGallery'), grid=$('#galleryItems'), note=$('#galleryNotice');
  const refresh=$('#galleryRefresh'), contribute=$('#galleryContribute');
  const configUrl=new URL('./galeria-config.json',document.baseURI);
  let repo,branch,folder,items=[],mode='mascot',opening=0;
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
      image.src=file.url;label.textContent=file.name.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ');
      button.append(image,label);
      button.onclick=async()=>{
        const generation=opening,kind=mode;
        button.disabled=true;note.textContent='Aplicando imagen…';
        try{
          const response=await fetch(file.url,{credentials:'omit'});
          if(!response.ok)throw Error();
          const blob=await response.blob();
          if(!blob.type.startsWith('image/')||blob.size>12*1024*1024)throw Error();
          if(generation!==opening||!dialog.open)return;
          await (kind==='mascot'?applyPetFile(blob):applyBackgroundFile(blob));
          if(generation===opening&&dialog.open)dialog.close();
        }catch{if(generation===opening)note.textContent='No se pudo aplicar la imagen. Podés reintentar.'}
        finally{button.disabled=false}
      };
      grid.append(button);
    }
  }
  async function load(){
    const generation=++opening;
    refresh.disabled=true;note.textContent='Buscando imágenes compartidas…';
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
        .map(f=>({name:f.name,url:f.download_url})).sort((a,b)=>a.name.localeCompare(b.name,'es'));
      render();note.textContent=items.length?'Elegí una imagen para aplicarla.':'La galería está lista para recibir su primera imagen.';
    }catch(error){if(generation===opening)note.textContent=error.message||'Revisá tu conexión.'}
    finally{if(generation===opening)refresh.disabled=false}
  }
  function open(kind){mode=kind;$('#galleryTitle').textContent=kind==='mascot'?'Galería de mascotas':'Galería de fondos';dialog.showModal();load()}
  $('#galleryPets').onclick=()=>open('mascot');
  $('#galleryScenes').onclick=()=>open('scene');
  dialog.addEventListener('close',()=>{opening++});
  refresh.onclick=load;
})();
