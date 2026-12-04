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
  const options = new Map([
    ['cocina',{label:'Estoy en la cocina',icon:'🍳'}],
    ['super',{label:'Salí al súper',icon:'🛒'}],
    ['vuelvo',{label:'Vuelvo pronto',icon:'⏳'}],
    ['ocupado',{label:'Estoy ocupado',icon:'🎧'}],
    ['custom',{label:'Personalizado',icon:'✦'}]
  ]);
  const key = 'aura-aviso-v1';
  const timeFormat = new Intl.DateTimeFormat('es-CR',{hour:'numeric',minute:'2-digit'});
  let state = {id:'cocina',since:Date.now(),custom:''};
  let active = false;

  function restore() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (!options.has(saved?.id) || typeof saved.custom !== 'string' ||
          !Number.isFinite(new Date(saved.since).getTime()) ||
          (saved.id === 'custom' && !saved.custom.trim())) return;
      state = {...saved,custom:saved.custom.slice(0,64)};
    } catch {}
  }

  function render(animate = false) {
    const option = options.get(state.id);
    const text = state.id === 'custom' ? state.custom : option.label;
    icon.textContent = option.icon;
    message.textContent = text;
    message.classList.toggle('notice-long',text.length > 30);
    time.dateTime = new Date(state.since).toISOString();
    time.textContent = 'Desde las ' + timeFormat.format(state.since);
    for (const card of cards.children) card.setAttribute('aria-pressed',String(card.value === state.id));
    if (animate) {
      message.classList.remove('notice-change');
      void message.offsetWidth;
      message.classList.add('notice-change');
    }
  }

  function select(id, custom = state.custom) {
    if (state.id === id && state.custom === custom) return;
    state = {id,custom,since:Date.now()};
    try { localStorage.setItem(key,JSON.stringify(state)); } catch {}
    render(true);
  }

  for (const [id,option] of options) {
    const button = document.createElement('button');
    const symbol = document.createElement('span');
    symbol.setAttribute('aria-hidden','true');
    symbol.textContent = option.icon;
    button.type = 'button';
    button.value = id;
    button.append(symbol,document.createTextNode(option.label));
    button.addEventListener('click',() => {
      if (id !== 'custom') {
        select(id);
        return;
      }
      input.setCustomValidity('');
      input.value = state.custom;
      editor.showModal();
    });
    cards.append(button);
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

  function showRoute(focus = false) {
    const next = location.hash === '#avisos';
    if (active !== next && document.body.classList.contains('amb')) amb(false);
    active = next;
    document.body.classList.toggle('aura-notices',active);
    music.inert = active;
    panel.hidden = !active;
    link.textContent = active ? 'Música' : 'Avisos';
    link.setAttribute('href',active ? '#musica' : '#avisos');
    if (active) {
      restore();
      render();
      if (focus) message.focus({preventScroll:true});
    } else {
      if (editor.open) editor.close();
      if (focus) link.focus({preventScroll:true});
    }
  }

  addEventListener('hashchange',() => showRoute(true));
  addEventListener('storage',event => {
    if (active && (event.key === key || event.key === null)) {
      restore();
      render();
    }
  });
  showRoute();
})();
