// Coppa dei ghiacci: cinque partite in fila (l'ultima contro Oni), tre vite, un potere a scelta dopo ogni vittoria. Solo dati e regole.
const Coppa = {
  VITE: 3, TAPPE: [0, .3, .55, .75, 1],
  nuova(coppia) {
    const mescola = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }, chi = mescola(Object.keys(TIPI).filter(k => k !== 'oni' && !coppia.includes(k)));
    // otto avversari diversi nelle prime quattro partite, poi Oni con un compagno
    const nemici = [0, 1, 2, 3].map(i => chi.slice(i * 2, i * 2 + 2)); nemici.push(['oni', chi[8] || chi[0]]);
    return { v: 2, coppia: [...coppia], vite: this.VITE, tappa: 0, nemici, poteri: [], offerte: null };
  },
  valida: c => !!c && c.v === 2 && Array.isArray(c.coppia) && c.coppia.length === 2 && c.coppia.every(k => TIPI[k]) && Array.isArray(c.nemici) && c.nemici.length === 5 && c.nemici.every(n => Array.isArray(n) && n.length === 2 && n.every(k => TIPI[k])) && Array.isArray(c.poteri) && c.poteri.every(k => POTERI[k]) && (c.offerte === null || Array.isArray(c.offerte) && c.offerte.every(k => POTERI[k])) && c.vite > 0 && c.tappa >= 0 && c.tappa < 5,
  gara: c => ({ tipi: [c.coppia, c.nemici[c.tappa]], livello: difficolta(Coppa.TAPPE[c.tappa]), poteri: c.poteri, capo: c.tappa === 4 }),
  // restituisce 'coppa' se era la finale
  vinta(c) { if (c.tappa === 4) return 'coppa'; c.tappa++; const l = Object.keys(POTERI).filter(k => !c.poteri.includes(k)); c.offerte = []; while (c.offerte.length < 3) c.offerte.push(l.splice(Math.random() * l.length | 0, 1)[0]); return 'avanti'; },
  prendi(c, k) { if (c.offerte?.includes(k)) { c.poteri.push(k); c.offerte = null; } },
  persa: c => --c.vite > 0,
};
if (typeof module !== 'undefined') module.exports = Coppa;
