(() => {
  const panel = document.querySelector('#notice-view');
  const music = document.querySelector('main.app');
  const link = document.querySelector('.aura-space-link');
  const editor = document.querySelector('#notice-editor');
  const input = document.querySelector('#notice-text');
  const message = document.querySelector('#notice-message');
  const time = document.querySelector('#notice-since');
  const icon = document.querySelector('#notice-icon');
  const cards = document.querySelector('.notice-cards');
  const favorite = panel.querySelector('[data-favorite]');
  const duration = panel.querySelector('[data-duration]');
  const remoteStatus = panel.querySelector('[data-remote]');
  const options = new Map([
    ['cocina',{label:'Estoy en la cocina',icon:'🍳'}],
    ['super',{label:'Salí al súper',icon:'🛒'}],
    ['vuelvo',{label:'Vuelvo pronto',icon:'⏳'}],
    ['ocupado',{label:'Estoy ocupado',icon:'🎧'}],
    ['custom',{label:'Personalizado',icon:'✦'}],
    ['none',{label:'Sin aviso activo',icon:'✦'}]
  ]);
  const key = 'aura-aviso-v1';
  const favoriteKey = 'aura-aviso-favoritas-v1';
  const format = new Intl.DateTimeFormat('es-CR',{hour:'numeric',minute:'2-digit'});
  const blank = () => ({id:'none',since:Date.now(),custom:'',until:null});
  const token = location.hash.match(/^#avisos\/([a-f0-9]{32})$/)?.[1];
  const route = token ? '#avisos/' + token : '#avisos';
  const endpoint = new URL('/api/aviso',location.href);
  let state = blank();
  let favorites = [];
  let active = false;
  let expiryTimer, counterTimer;
  const counter=panel.querySelector('.notice-counter');
  const counterLabel=counter.querySelector('[data-counter-label]');
  const counterValue=counter.querySelector('[data-counter-value]');
  const toggleWatch=panel.querySelector('[data-watch-toggle]');
  const resetWatch=panel.querySelector('[data-watch-reset]');
  function elapsed(watch,now){return watch.ms+(watch.start===null?0:Math.max(0,now-watch.start))}
  function updateCounter(){
    clearTimeout(counterTimer);
    const watch=state.watch;
    counter.hidden=state.id==='none'||(!watch&&!state.until);
    toggleWatch.hidden=resetWatch.hidden=!watch;
    if(counter.hidden||!active||document.hidden)return;
    const now=Date.now();
    const seconds=watch?Math.floor(elapsed(watch,now)/1000):Math.max(0,Math.ceil((state.until-now)/1000));
    const pad=n=>String(n).padStart(2,'0');
    const hours=Math.floor(seconds/3600);
    counterValue.textContent=(hours?hours+':':'')+pad(Math.floor(seconds/60)%60)+':'+pad(seconds%60);
    counterLabel.textContent=watch?(watch.start===null?'En pausa':'Transcurrido'):'Tiempo restante';
    toggleWatch.textContent=watch?.start===null?'Continuar cronómetro':'Pausar cronómetro';
    if(!watch||watch.start!==null)counterTimer=setTimeout(updateCounter,1000);
  }
  toggleWatch.onclick=()=>{
    if(!state.watch)return;
    const now=Date.now(), w=state.watch;
    apply({...state,watch:w.start===null?{ms:w.ms,start:now}:{ms:elapsed(w,now),start:null}});
  };
  resetWatch.onclick=()=>{if(state.watch)apply({...state,watch:{ms:0,start:state.watch.start===null?null:Date.now()}})};

  let reaction;
  let revision = 0;
  let pending = 0;
  let queue = Promise.resolve();

  function read(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  }
  function write(key,value) {
    try { localStorage.setItem(key,JSON.stringify(value)); } catch {}
  }
  function normalize(value) {
    if (!options.has(value?.id) || !Number.isFinite(value.since) ||
        !Number.isFinite(new Date(value.since).getTime()) || typeof value.custom !== 'string' ||
        (value.id === 'custom' && !value.custom.trim())) return blank();
    const w=value.watch;
    const watch=value.id!=='none'&&!value.until&&w&&Number.isSafeInteger(w.ms)&&w.ms>=0&&(w.start===null||Number.isSafeInteger(w.start))?{ms:w.ms,start:w.start}:null;
    return {id:value.id,since:value.since,custom:value.custom.slice(0,64),watch,
      until:Number.isFinite(value.until) && Number.isFinite(new Date(value.until).getTime()) ? value.until : null};
  }
  function restore() {
    state = normalize(read(key));
    const saved = read(favoriteKey);
    favorites = Array.isArray(saved) ? saved.filter(text => typeof text === 'string' && text.trim() && text.length <= 64).slice(0,8) : [];
  }
  function react() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.body.matches('.amb.aura-oled')) return;
    const pet = document.querySelector('#mas');
    if (pet.hidden || state.id === 'none') return;
    const poses = {
      cocina:[{translate:'0 0'},{translate:'0 -15px'},{translate:'0 0'}],
      super:[{rotate:'0deg'},{rotate:'-10deg'},{rotate:'8deg'},{rotate:'0deg'}],
      ocupado:[{scale:'1'},{scale:'.92'},{scale:'1'}],
      vuelvo:[{translate:'0 0'},{translate:'12px -8px'},{translate:'0 0'}]
    };
    reaction?.cancel();
    reaction = pet.animate?.(poses[state.id] ?? poses.cocina,{duration:650,easing:'ease-in-out'});
  }
  function render(animate = false) {
    clearTimeout(expiryTimer);
    if (state.until && state.until <= Date.now()) state = blank();
    if (state.until) expiryTimer = setTimeout(() => render(),Math.min(state.until - Date.now(),2147483647));
    const option = options.get(state.id);
    const text = state.id === 'custom' ? state.custom : option.label;
    const currentFavorite = state.id === 'custom' && favorites.includes(state.custom);
    icon.textContent = option.icon;
    message.textContent = text;
    message.classList.toggle('notice-long',text.length > 30);
    time.hidden = state.id === 'none';
    time.dateTime = new Date(state.until || state.since).toISOString();
    time.textContent = state.until ? 'Vuelvo alrededor de ' + format.format(state.until) : 'Desde las ' + format.format(state.since);
    duration.hidden = time.hidden;
    closeMinutes();
    updateCounter();
    favorite.hidden = state.id !== 'custom';
    favorite.textContent = currentFavorite ? 'Quitar de favoritas' : 'Guardar como favorita';
    favorite.disabled = !currentFavorite && favorites.length >= 8;
    for (const card of cards.children) {
      const selected = card.dataset.favorite ? state.id === 'custom' && state.custom === card.dataset.favorite : state.id === card.value;
      card.setAttribute('aria-pressed',String(selected));
    }
    if (animate && active) {
      message.classList.remove('notice-change');
      void message.offsetWidth;
      message.classList.add('notice-change');
      react();
    }
  }
  function remoteNote(text) { if(remoteStatus.textContent!==text)remoteStatus.textContent=text; }
  async function sync(method,notice) {
    const response = await fetch(endpoint,{
      method,cache:'no-store',signal:AbortSignal.timeout(5000),
      headers:{Authorization:'Bearer ' + token,'Content-Type':'application/json'},
      body:notice ? JSON.stringify(notice) : undefined
    });
    if (!response.ok) throw Error('Red local');
    return response.json();
  }
  function apply(next) {
    state = next;
    write(key,state);
    render(true);
    if (!token) return;
    pending++;
    queue = queue.then(async () => {
      try {
        const result = await sync('PUT',next);
        revision = result.revision;
        remoteNote('Pantalla vinculada en la red local');
      } catch { remoteNote('Sin conexión. Volvé a elegir el aviso para enviarlo.'); }
      finally { pending--; }
    });
  }
  let polling=false;
  async function poll() {
    if (pending || polling || document.hidden) return;
    polling=true;
    const previous = revision;
    try {
      const result = await sync('GET');
      if (pending || previous !== revision) return;
      remoteNote('Pantalla vinculada en la red local');
      if (result.revision === revision) return;
      revision = result.revision;
      if (!result.notice) return;
      state = normalize(result.notice);
      write(key,state);
      render(true);
    } catch { if (!pending) remoteNote('Esperando conexión con la pantalla'); }
    finally { polling=false; }
  }
  function select(id,custom = '') {
    apply({id,custom,since:Date.now(),until:null});
  }
  function makeCard(id,label,symbol,action,custom) {
    const button = document.createElement('button');
    const mark = document.createElement('span');
    mark.setAttribute('aria-hidden','true');
    mark.textContent = symbol;
    button.type = 'button';
    button.value = id;
    if (custom) button.dataset.favorite = custom;
    button.append(mark,document.createTextNode(label));
    button.addEventListener('click',action);
    return button;
  }
  function buildCards() {
    cards.replaceChildren();
    for (const [id,option] of options) {
      if (id === 'none' || id === 'custom') continue;
      cards.append(makeCard(id,option.label,option.icon,() => select(id)));
    }
    for (const text of favorites) {
      cards.append(makeCard('custom',text,'★',() => select('custom',text),text));
    }
    cards.append(makeCard('custom','Personalizado','✦',() => {
      input.setCustomValidity('');
      input.value = state.custom;
      editor.showModal();
    }));
  }
  editor.querySelector('[data-close]').addEventListener('click',() => editor.close());
  input.addEventListener('input',() => input.setCustomValidity(''));
  editor.querySelector('form').addEventListener('submit',event => {
    event.preventDefault();
    const custom = input.value.trim();
    if (!custom) {
      input.setCustomValidity('Escribí un aviso.');
      input.reportValidity();
      return;
    }
    select('custom',custom);
    editor.close();
  });
  favorite.addEventListener('click',() => {
    if (state.id !== 'custom') return;
    if (favorites.includes(state.custom)) favorites = favorites.filter(text => text !== state.custom);
    else if (favorites.length < 8) favorites.push(state.custom);
    write(favoriteKey,favorites);
    buildCards();
    render();
  });
  const minutesForm=panel.querySelector('[data-minutes-form]');
  const minutesInput=minutesForm.querySelector('input');
  function closeMinutes(){
    minutesForm.hidden=true;
    duration.value='';
  }
  minutesForm.querySelector('[data-cancel]').onclick=()=>{closeMinutes();duration.focus()};
  minutesForm.onsubmit=event=>{
    event.preventDefault();
    if(state.id==='none'||minutesForm.hidden||!minutesInput.reportValidity())return;
    const until=Date.now()+minutesInput.valueAsNumber*60000;
    closeMinutes();
    apply({...state,watch:null,until});
    duration.focus();
  };
  duration.addEventListener('change',() => {
    if(duration.value==='custom'&&state.id!=='none'){
      minutesForm.hidden=false;
      minutesInput.focus();minutesInput.select();return;
    }
    minutesForm.hidden=true;
    if (!duration.value || state.id === 'none') return;
    const mode=duration.value;
    const minutes=mode==='watch'?0:Number(mode);
    duration.value = '';
    apply({...state,watch:mode==='watch'?{ms:0,start:Date.now()}:null,until:minutes ? Date.now() + minutes * 60000 : null});
  });
  panel.querySelector('[data-clear]').addEventListener('click',() => apply(blank()));
  const pause = panel.querySelector('[data-notice-play]');
  pause.addEventListener('click',() => document.querySelector('#pp').click());
  const playState = document.querySelector('#routePause');
  const updatePlayLabel = () => { pause.textContent = playState.getAttribute('aria-label') || 'Reproducir'; };
  new MutationObserver(updatePlayLabel).observe(playState,{attributes:true,attributeFilter:['aria-label']});
  updatePlayLabel();

  function showRoute(focus = false) {
    const next = location.hash === route || location.hash === '#avisos';
    if (active !== next && document.body.classList.contains('amb')) amb(false);
    active = next;
    document.body.classList.toggle('aura-notices',active);
    music.inert = active;
    panel.hidden = !active;
    link.textContent = active ? 'Música' : 'Avisos';
    link.setAttribute('href',active ? '#musica' : route);
    if (active) {
      restore();
      buildCards();
      render();
      if (focus) message.focus({preventScroll:true});
    } else {
      clearTimeout(counterTimer);
      if (editor.open) editor.close();
      if (focus) link.focus({preventScroll:true});
    }
  }
  addEventListener('hashchange',() => showRoute(true));
  addEventListener('storage',event => {
    if (active && (event.key === key || event.key === favoriteKey || event.key === null)) {
      restore();
      buildCards();
      render();
    }
  });
  document.addEventListener('visibilitychange',() => {
    if(document.hidden)clearTimeout(counterTimer);
    if (!document.hidden && active) render();
    if (!document.hidden && token) poll();
  });
  showRoute();
  if (token) {
    remoteStatus.hidden = false;
    poll();
    setInterval(poll,1700);
  }
})();
