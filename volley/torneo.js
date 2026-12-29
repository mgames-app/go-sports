// Torneo delle isole: mappa con bivi, vite, poteri. Solo dati e regole, nessun disegno.
const ISOLE = [
  { x: 86, y: 300, va: [1], t: 0, nome: 'Isola della Riva' },
  { x: 196, y: 214, va: [2, 3], t: .25, nome: 'Isola del Bivio' },
  { x: 322, y: 296, va: [4], t: .5, nome: 'Isola Rossa', premio: 'potere' },
  { x: 318, y: 128, va: [4, 5], t: .75, nome: 'Isola dei Ciliegi', premio: 'vita' },
  { x: 440, y: 214, va: [6], t: .75, nome: 'Isola del Tempio', premio: 'potere' },
  { x: 450, y: 60, va: [6], t: 1, nome: 'Isola del Ghiaccio', premio: 'doppio' },
  { x: 560, y: 140, va: [7], t: 1, nome: 'Isola del Vento' },
  { capo: true, va: [], t: 1.05, nome: 'Isola del capo' },
];
const PREMI = { potere: 'Un potere', vita: 'Un potere e una vita', doppio: 'Due poteri' };
const Torneo = {
  VITE: 3, SET: 7, SETCAPO: 9, CAPO: ['gorilla', 'panda'], POTERICAPO: ['roccia', 'furia'],
  nuovo(coppia) {
    const caso = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const altri = EROI.filter(k => !coppia.includes(k)), viste = [], nemici = ISOLE.map(i => { if (i.capo) return this.CAPO; let c; do c = caso(altri).slice(0, 2).sort(); while (viste.includes(c.join())); viste.push(c.join()); return c; });
    return { v: 1, coppia, vite: this.VITE, vinte: [], nemici, poteri: [], offerte: null, daPrendere: 0 };
  },
  valido: t => !!t && t.v === 1 && Array.isArray(t.coppia) && t.coppia.every(k => EROI.includes(k)) && Array.isArray(t.nemici) && t.nemici.length === ISOLE.length && Array.isArray(t.vinte) && Array.isArray(t.poteri) && t.poteri.every(k => POTERI[k]) && t.vite > 0,
  possibili: t => t.vinte.length ? ISOLE[t.vinte[t.vinte.length - 1]].va : [0],
  gara(t, i) { const s = ISOLE[i]; return { livello: difficolta(s.t), tipi: [t.coppia, t.nemici[i]], poteri: [t.poteri, s.capo ? this.POTERICAPO : []], set: s.capo ? this.SETCAPO : this.SET }; },
  vinta(t, i) {
    const s = ISOLE[i]; t.vinte.push(i); if (s.capo) return;
    if (s.premio === 'vita') t.vite = Math.min(this.VITE, t.vite + 1);
    t.daPrendere = s.premio === 'doppio' ? 2 : 1; this.offri(t);
  },
  offri(t) { const l = Object.keys(POTERI).filter(k => !t.poteri.includes(k)); t.offerte = []; while (t.offerte.length < 3 && l.length) t.offerte.push(l.splice(Math.random() * l.length | 0, 1)[0]); },
  prendi(t, k) { t.poteri.push(k); if (--t.daPrendere > 0) this.offri(t); else t.offerte = null; },
};
if (typeof module !== 'undefined') module.exports = { ISOLE, PREMI, Torneo };
