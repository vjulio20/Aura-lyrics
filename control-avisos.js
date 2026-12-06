(() => {
  const token = location.hash.match(/^#([a-f0-9]{32})$/)?.[1];
  const presets = document.querySelector('#presets');
  const buttons = [...presets.querySelectorAll('button')];
  const duration = document.querySelector('#duration');
  const send = document.querySelector('#send');
  const clear = document.querySelector('#clear');
  const input = document.querySelector('#text');
  const active = document.querySelector('#active');
  const returnTime = document.querySelector('#return');
  const connection = document.querySelector('#connection');
  const clock = new Intl.DateTimeFormat('es-CR',{hour:'numeric',minute:'2-digit'});
  let notice = null;
  let revision = -1;
  let connected = false;
  let sending = false;
  let receiving = false;

  function render() {
    const current = notice?.id !== 'none' && (!notice?.until || notice.until > Date.now()) ? notice : null;
    const button = buttons.find(item => item.value === current?.id);
    const title = current?.id === 'custom' ? current.custom : button?.textContent || 'Sin aviso activo';
    const eta = current?.until ? 'Vuelvo alrededor de ' + clock.format(current.until) : '';
    if (active.textContent !== title) active.textContent = title;
    if (returnTime.textContent !== eta) returnTime.textContent = eta;
    returnTime.hidden = !eta;
    presets.disabled = send.disabled = !connected || sending;
    clear.disabled = !connected || sending || !current;
    for (const item of buttons) item.setAttribute('aria-pressed',String(item === button));
  }

  async function exchange(method,payload) {
    const response = await fetch('/api/aviso',{
      method,cache:'no-store',signal:AbortSignal.timeout(5000),
      headers:{Authorization:'Bearer ' + token,'Content-Type':'application/json'},
      body:payload ? JSON.stringify(payload) : undefined
    });
    if (response.status === 401) throw Error('Este enlace venció. Abrí el nuevo enlace que imprime Aura.');
    if (!response.ok) throw Error('No se pudo actualizar el aviso.');
    const data = await response.json();
    if (data.revision >= revision) {
      revision = data.revision;
      notice = data.notice;
    }
  }

  function status(message) {
    if (connection.textContent !== message) connection.textContent = message;
  }

  async function refresh() {
    if (document.hidden || receiving || sending) return;
    receiving = true;
    try {
      await exchange('GET');
      connected = true;
      if (!sending) status('Conectado a Aura');
    } catch (error) {
      if (!sending) {
        connected = false;
        status(error instanceof TypeError || error.name === 'TimeoutError' ? 'Esperando conexión con Aura…' : error.message);
      }
    } finally {
      receiving = false;
      render();
    }
  }

  const customMinutes=document.querySelector('#custom-minutes');
  const minutesInput=customMinutes.querySelector('input');
  duration.onchange=()=>{
    customMinutes.hidden=duration.value!=='custom';
    if(!customMinutes.hidden){minutesInput.focus();minutesInput.select()}
  };
  async function select(id,custom = '') {
    if (!connected || sending) return;
    if(id!=='none'&&duration.value==='custom'&&!minutesInput.reportValidity())return;
    sending = true;
    render();
    status('Enviando aviso…');
    const since = Date.now();
    const minutes = id === 'none' || duration.value==='watch' ? 0 : duration.value==='custom'?minutesInput.valueAsNumber:Number(duration.value);
    try {
      await exchange('PUT',{id,custom,since,watch:id!=='none'&&duration.value==='watch'?{ms:0,start:since}:null,until:minutes ? since + minutes * 60000 : null});
      status('Aviso enviado a Aura');
    } catch {
      connected = false;
      status('No se confirmó el envío. Revisá la conexión y volvé a intentarlo.');
    } finally {
      sending = false;
      render();
    }
  }

  if (!token) {
    status('Abrí el enlace del mando que imprime Aura para vincular este teléfono.');
    return;
  }
  for (const button of buttons) button.addEventListener('click',() => select(button.value));
  clear.addEventListener('click',() => select('none'));
  document.querySelector('#custom').addEventListener('submit',event => {
    event.preventDefault();
    const text = input.value.trim();
    if (text) select('custom',text);
  });
  document.addEventListener('visibilitychange',() => {
    if (!document.hidden) refresh();
  });
  refresh();
  setInterval(refresh,1700);
})();
