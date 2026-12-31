// Coppa dei ghiacci: cinque partite in fila (l'ultima contro Oni), tre vite. Solo dati e regole.
const Coppa = {
  VITE: 3, TAPPE: [0, .24, .44, .6, .8],
  nuova(coppia) {
    const mescola = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }, chi = mescola(Object.keys(TIPI).filter(k => k !== 'oni' && !coppia.includes(k)));
    // otto avversari diversi nelle prime quattro partite, poi Oni con un compagno
    const nemici = [0, 1, 2, 3].map(i => chi.slice(i * 2, i * 2 + 2)); nemici.push(['oni', chi[8] || chi[0]]);
    return { v: 3, coppia: [...coppia], vite: this.VITE, tappa: 0, nemici };
  },
  valida: c => !!c && c.v === 3 && Array.isArray(c.coppia) && c.coppia.length === 2 && c.coppia.every(k => TIPI[k]) && Array.isArray(c.nemici) && c.nemici.length === 5 && c.nemici.every(n => Array.isArray(n) && n.length === 2 && n.every(k => TIPI[k])) && c.vite > 0 && c.tappa >= 0 && c.tappa < 5,
  // le coppe salvate quando c'erano i poteri continuano dalla stessa tappa, senza poteri
  aggiorna(c) { if (c && c.v === 2) { c.v = 3; delete c.poteri; delete c.offerte; } return c; },
  gara: c => ({ tipi: [c.coppia, c.nemici[c.tappa]], livello: difficolta(Coppa.TAPPE[c.tappa]), capo: c.tappa === 4, stadio: c.tappa }),
  // restituisce 'coppa' se era la finale
  vinta(c) { if (c.tappa === 4) return 'coppa'; c.tappa++; return 'avanti'; },
  persa: c => --c.vite > 0,
};
if (typeof module !== 'undefined') module.exports = Coppa;
