// COPPA DEGLI STADI: tappe con un bivio e tre vite. Stessa logica del torneo del volley, senza carte bonus (tolte da Marco il 31/12). Solo dati e regole, nessun disegno: gira anche in node.
// t = difficoltà (0 facile, 1 medio, 2 difficile, in mezzo si sfuma); va = tappe che si aprono dopo; col, riga = posto sulla mappa
const TAPPE = [
  { stadio: 'antico', t: 0, va: [1, 2], col: 0, riga: .5 },
  { stadio: 'borgo', t: .5, va: [3], col: 1, riga: 0 },
  { stadio: 'mare', t: .85, va: [3], col: 1, riga: 1, premio: 'vita' },
  { stadio: 'bosco', t: 1.15, va: [4], col: 2, riga: .5 },
  { stadio: 'notte', t: 1.4, va: [5], col: 3, riga: .5 },
  { stadio: 'monti', t: 1.65, va: [], col: 4, riga: .5, finale: true },
];
const Coppa = {
  VITE: 3, TEMPO: 90, FINALE: 120,
  // una formazione per tappa, a sorte fra tutti: i personaggi tornano, la stessa squadra no, e fra una tappa e quelle subito dopo ne cambiano almeno due. Mai la tua identica
  nuova(noi, tutti, rnd = Math.random) {
    const nemici = [], uguali = (a, b) => a.filter(n => b.includes(n)).length, prima = i => TAPPE.map((q, j) => q.va.includes(i) ? j : -1).filter(j => j >= 0);
    TAPPE.forEach((_, i) => { let l; do { const p = tutti.slice(); l = Array.from({ length: 4 }, () => p.splice(rnd() * p.length | 0, 1)[0]); } while (uguali(l, noi) > 2 || nemici.some(n => uguali(l, n) > 3) || prima(i).some(j => uguali(l, nemici[j]) > 2)); nemici.push(l); });
    return { v: 1, vite: this.VITE, vinte: [], nemici };
  },
  valida: (t, tutti) => !!t && t.v === 1 && t.vite > 0 && (Array.isArray(t.nemici) ? t.nemici : [0]).every(l => Array.isArray(l) && l.length === 4 && l.every(n => tutti.includes(n))) && t.nemici.length === TAPPE.length && Array.isArray(t.vinte) && t.vinte.every(i => TAPPE[i] && !TAPPE[i].finale),
  aperte: t => t.vinte.length ? TAPPE[t.vinte[t.vinte.length - 1]].va : [0],
  tempo: i => TAPPE[i].finale ? Coppa.FINALE : Coppa.TEMPO,
  vinta(t, i) { t.vinte.push(i); if (TAPPE[i].premio === 'vita') t.vite = Math.min(this.VITE + 1, t.vite + 1); },
  // livello sfumato fra facile, normale e difficile, in tutte le tabelle delle regole (e in quelle passate in più)
  livello(t, G, altre = []) {
    const N = ['facile', 'normale', 'difficile'], i = t < 1 ? 0 : 1, u = t - i, nome = 'tappa' + t, misto = (a, b) => typeof a === 'number' ? a + (b - a) * u : Object.fromEntries(Object.keys(a).map(k => [k, misto(a[k], b[k])]));
    const cerca = o => { if (!o || typeof o !== 'object') return; if (o.facile !== undefined && o.normale !== undefined) { o[nome] = misto(o[N[i]], o[N[i + 1]]); return; } for (const k in o) cerca(o[k]); }; cerca(G); altre.forEach(cerca); return nome;
  },
};
if (typeof module !== 'undefined') module.exports = { TAPPE, Coppa };
