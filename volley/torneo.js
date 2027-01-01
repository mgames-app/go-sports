// Torneo delle isole: mappa con bivi e vite. Solo dati e regole, nessun disegno.
const ISOLE = [
  { x: 86, y: 300, va: [1], t: 0, nome: 'Isola della Riva', luogo: 'baia' },
  { x: 196, y: 214, va: [2, 3], t: .25, nome: 'Isola del Bivio', luogo: 'pescatori' },
  { x: 322, y: 296, va: [4], t: .6, nome: 'Isola Rossa', luogo: 'canyon' },
  { x: 318, y: 128, va: [4, 5], t: .88, nome: 'Isola dei Ciliegi', luogo: 'ciliegi', premio: 'vita' },
  { x: 440, y: 214, va: [6], t: .88, nome: 'Isola del Tempio', luogo: 'tempio' },
  { x: 450, y: 60, va: [6], t: 1, nome: 'Isola del Ghiaccio', luogo: 'ghiaccio', premio: 'vita' },
  { x: 560, y: 140, va: [7], t: 1, nome: 'Isola del Vento', luogo: 'vento' },
  { capo: true, va: [], t: 1, nome: 'Isola del capo', luogo: 'vulcano' },
];
const Torneo = {
  VITE: 3, MASSIMO: 5, SET: 7, SETCAPO: 9, CAPO: ['capo'],
  nuovo(coppia) {
    const caso = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
    // con 18 personaggi nessun avversario torna due volte; mai due dello stesso ruolo insieme
    const altri = EROI.filter(k => !coppia.includes(k)); let l, c; do { l = caso(altri); c = ISOLE.map((_, i) => l.slice(i * 2, i * 2 + 2)); } while (c.slice(0, -1).some(([a, b]) => TIPI[a].ruolo === TIPI[b].ruolo));
    const nemici = ISOLE.map((s, i) => s.capo ? this.CAPO : c[i]);
    return { v: 1, coppia, vite: this.VITE, vinte: [], nemici };
  },
  valido: t => !!t && t.v === 1 && Array.isArray(t.coppia) && t.coppia.every(k => EROI.includes(k)) && Array.isArray(t.nemici) && t.nemici.length === ISOLE.length && t.nemici.every(c => c.every(k => TIPI[k])) && Array.isArray(t.vinte) && t.vite > 0,
  possibili: t => t.vinte.length ? ISOLE[t.vinte[t.vinte.length - 1]].va : [0],
  gara(t, i) { const s = ISOLE[i]; return { livello: difficolta(s.t), tipi: [t.coppia, s.capo ? this.CAPO : t.nemici[i]], set: s.capo ? this.SETCAPO : this.SET, luogo: s.luogo }; },
  vinta(t, i) {
    const s = ISOLE[i]; t.vinte.push(i); if (s.capo) return;
    if (s.premio === 'vita') t.vite = Math.min(this.MASSIMO, t.vite + 1);
  },
};
if (typeof module !== 'undefined') module.exports = { ISOLE, Torneo };
