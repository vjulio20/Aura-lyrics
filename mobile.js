(() => {
  const button=document.querySelector('#auraInstall');
  const status=document.querySelector('#auraInstallStatus');
  const offline=document.querySelector('#auraOffline');
  const installed=matchMedia('(display-mode: standalone)');
  let prompt=null,ready=false;
  function update(){
    const standalone=installed.matches||navigator.standalone===true;
    button.hidden=standalone||!prompt;
    status.textContent=standalone?'Aura está abierta como aplicación.':
      !isSecureContext||location.protocol==='file:'?'Para instalar Aura, abrí el sitio por HTTPS.':
      'Si el navegador no muestra el botón, buscá Instalar o Agregar a pantalla de inicio en su menú. En Safari para iPhone está en Compartir.';
    offline.textContent=!navigator.onLine?'Sin conexión. Podés usar la demo y tus ajustes locales.':
      ready?'Demo lista para abrir sin conexión.':'Spotify y las letras requieren conexión.';
  }
  addEventListener('beforeinstallprompt',event=>{
    event.preventDefault();prompt=event;update();
  });
  button.onclick=async()=>{
    const pending=prompt;
    if(!pending)return;
    prompt=null;update();
    try{await pending.prompt()}catch{update()}
  };
  addEventListener('appinstalled',()=>{prompt=null;update()});
  addEventListener('online',update);
  addEventListener('offline',update);
  installed.addEventListener?.('change',update);
  if(location.protocol!=='file:'&&'serviceWorker' in navigator){
    navigator.serviceWorker.register('../sw.js').then(()=>navigator.serviceWorker.ready)
      .then(()=>{ready=true;update()})
      .catch(()=>{offline.textContent='El navegador no pudo preparar el modo sin conexión.'});
  }
  update();
})();
