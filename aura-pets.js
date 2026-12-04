(() => {
const FC='<ellipse class="mo" cx="60" cy="92" rx="9" ry="4"/>',
EY='<g class="ey"><circle cx="46" cy="62" r="11" fill="#fff"/><circle cx="74" cy="62" r="11" fill="#fff"/><circle class="pp" cx="46" cy="64" r="5"/><circle class="pp" cx="74" cy="64" r="5"/></g>',
AR='<path class="ar al" d="M20 80Q4 72 6 50"/><path class="ar arr" d="M100 80Q116 72 114 50"/>',
FT='<ellipse class="ft" cx="42" cy="122" rx="13" ry="7"/><ellipse class="ft" cx="78" cy="122" rx="13" ry="7"/>',
RB='<rect class="bo" x="14" y="20" width="92" height="100" rx="46"/>';
const CH={
  blob:FT+AR+RB+EY+FC,
  cat:FT+AR+'<path class="bo" d="M22 40 26 6l26 20zM98 40 94 6 68 26z"/>'+RB+EY+'<path d="M55 78h10l-5 6z" fill="#ff8fb3"/><path d="M20 84H4M20 92 6 98M100 84h16M100 92l14 6" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>'+FC,
  robot:FT+AR+'<path d="M60 20V6" stroke-width="4" fill="none" style="stroke:var(--a)"/><circle cx="60" cy="5" r="5" fill="#ffd45e"/><rect class="bo" x="14" y="20" width="92" height="100" rx="24"/>'+EY+'<rect class="mo" x="46" y="88" width="28" height="8" rx="3"/><circle cx="60" cy="110" r="4" fill="#ffd45e"/>',
  ghost:AR+'<path class="bo" d="M14 120V64a46 46 0 0 1 92 0v56l-18-9-18 9-18-9-18 9-20-9z"/>'+EY+FC
};

const key = 'aura-mascota-activa-v1';
const figure = id => Object.hasOwn(CH,id) ? CH[id] : CH.blob;
function remember(character, slot) {
  try {
    localStorage.setItem(key,JSON.stringify({character,slot,updatedAt:Date.now()}));
  } catch {}
}
function read() {
  try {
    const active = JSON.parse(localStorage.getItem(key));
    const prefs = JSON.parse(localStorage.getItem('aura')) || {};
    const slot = active?.slot ?? (prefs.petMode === 'image' ? 'mascot' : null);
    return {
      hidden:prefs.mas === false,
      character:active?.character || prefs.ch || 'blob',
      slot:prefs.petMode !== 'character' && typeof slot === 'string' &&
        (slot === 'mascot' || slot.startsWith('ms:')) ? slot : null
    };
  } catch {
    return {hidden:false,character:'blob',slot:null};
  }
}
function readImage(slot) {
  return new Promise(resolve => {
    try {
      const request = indexedDB.open('aura',1);
      request.onupgradeneeded = () => request.result.createObjectStore('k');
      request.onerror = () => resolve(null);
      request.onsuccess = () => {
        const db = request.result;
        try {
          const transaction = db.transaction('k','readonly');
          const image = transaction.objectStore('k').get(slot);
          image.onsuccess = () => resolve(image.result instanceof Blob ? image.result : null);
          image.onerror = transaction.onabort = () => resolve(null);
          transaction.oncomplete = () => db.close();
          transaction.addEventListener('abort',() => db.close());
        } catch {
          db.close();
          resolve(null);
        }
      };
    } catch {
      resolve(null);
    }
  });
}
globalThis.AuraPets = {key,figure,remember,read,readImage};
})();
