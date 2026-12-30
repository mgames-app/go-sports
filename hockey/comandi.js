// COMANDI: levetta, tasti, tastiera, telefono in verticale, Indietro di Android, lingua. Comune agli sport visti di lato: nessuna regola di gioco qui.
// Uso:
//   const K = Comandi.crea({ radice, zona, base, pomo, tasti: { tira: { el, codici: ['KeyX', 'KeyJ'] }, ... }, attivo: () => stato === 'gioca', giu(nome) {}, su(nome, secondi) {}, misura(w, h) {} });
//   K.fascia = altezza in pixel della fascia dei tasti in fondo allo schermo: il campo deve finire sopra
//   K.etichetta('tira', 'Tackle', 'difende') cambia scritta e classe di un tasto durante la partita (terzo argomento facoltativo: classe unica al posto della precedente)
//   K.x, K.y = levetta da -1 a 1 (y positiva verso il basso); K.tenuti.tira = secondi dall'inizio della pressione, oppure undefined
//   Comandi.indietro(() => true se ha fatto un passo indietro, false se si è già nel menu)
const Comandi = (() => {
  function crea(o) {
    const K = { x: 0, y: 0, girato: false, tenuti: {}, pc: false }, giorno = performance.now.bind(performance); let id = null, cx = 0, cy = 0; const R = 46, frecce = new Set(), da = {};
    const locale = e => K.girato ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY];
    function misura() { const w = innerWidth, h = innerHeight; K.girato = h > w && matchMedia('(pointer:coarse)').matches; const a = K.girato ? h : w, b = K.girato ? w : h; K.w = a; K.h = b; K.fascia = o.fascia || 92; o.radice.style.cssText = `width:${a}px;height:${b}px;transform-origin:0 0;transform:${K.girato ? `translateX(${w}px) rotate(90deg)` : 'none'}`; riposo(); o.misura?.(a, b); }
    function riposo() { cx = Math.min(104, K.w * .13); cy = K.h - 66; segna(0, 0); }
    function segna(dx, dy) { o.base.style.left = cx + 'px'; o.base.style.top = cy + 'px'; o.pomo.style.left = cx + dx + 'px'; o.pomo.style.top = cy + dy + 'px'; }
    function muovi(e) { const [x, y] = locale(e); let dx = x - cx, dy = y - cy; const d = Math.hypot(dx, dy); if (d > R * 1.5) { cx += dx * (1 - R * 1.5 / d); cy += dy * (1 - R * 1.5 / d); dx = x - cx; dy = y - cy; } const e2 = Math.hypot(dx, dy) || 1, m = Math.min(1, e2 / R), z = m < .2 ? 0 : (m - .2) / .8; K.x = dx / e2 * z; K.y = dy / e2 * z; segna(dx / e2 * Math.min(R, e2), dy / e2 * Math.min(R, e2)); }
    o.zona.addEventListener('pointerdown', e => { if (id !== null || !o.attivo()) return; id = e.pointerId; try { o.zona.setPointerCapture(id); } catch {} [cx, cy] = locale(e); cy = Math.min(cy, K.h - 26); cx = Math.max(cx, 40); muovi(e); });
    o.zona.addEventListener('pointermove', e => { if (e.pointerId === id) muovi(e); });
    const lascia = e => { if (e.pointerId !== id) return; id = null; K.x = K.y = 0; riposo(); }; for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) o.zona.addEventListener(t, lascia);
    function giu(n) { if (da[n] || !o.attivo()) return; da[n] = giorno(); o.tasti[n].el.classList.add('giu'); o.giu?.(n); }
    function su(n, annulla) { if (!da[n]) return; const t = (giorno() - da[n]) / 1000; delete da[n]; o.tasti[n].el.classList.remove('giu'); if (!annulla) o.su?.(n, t); }
    for (const [n, t] of Object.entries(o.tasti)) { t.el.addEventListener('pointerdown', e => { e.preventDefault(); t.id = e.pointerId; try { t.el.setPointerCapture(e.pointerId); } catch {} giu(n); }); t.el.addEventListener('pointerup', e => { if (e.pointerId === t.id) su(n); }); t.el.addEventListener('pointercancel', () => su(n, true)); }
    K.tenuti = new Proxy({}, { get: (_, n) => da[n] ? (giorno() - da[n]) / 1000 : undefined });
    const DIR = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' }, frecc = () => { let x = frecce.has('r') - frecce.has('l'), y = frecce.has('d') - frecce.has('u'); const m = Math.hypot(x, y) || 1; K.x = x / m; K.y = y / m; };
    addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; const d = DIR[e.code]; if (d || Object.values(o.tasti).some(t => t.codici.includes(e.code))) { if (!K.pc) { K.pc = true; o.radice.classList.add('pc'); } if (o.attivo()) e.preventDefault(); } if (d) { frecce.add(d); frecc(); return; } if (e.repeat) return; for (const [n, t] of Object.entries(o.tasti)) if (t.codici.includes(e.code)) giu(n); if (e.code === 'Escape' || e.code === 'KeyP') o.pausa?.(); });
    addEventListener('keyup', e => { const d = DIR[e.code]; if (d) { frecce.delete(d); frecc(); return; } for (const [n, t] of Object.entries(o.tasti)) if (t.codici.includes(e.code)) su(n); });
    addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && K.pc) { K.pc = false; o.radice.classList.remove('pc'); } }, true);
    K.etichetta = (n, testo, classe) => { const e = o.tasti[n].el; if (e._t !== testo) { e._t = testo; (e.querySelector('span') || e).textContent = testo; } if (classe !== undefined && e._c !== classe) { if (e._c) e.classList.remove(e._c); if (classe) e.classList.add(classe); e._c = classe; } };
    K.lascia = () => { id = null; frecce.clear(); K.x = K.y = 0; for (const n in da) su(n, true); riposo(); }; addEventListener('blur', K.lascia); addEventListener('resize', misura); o.radice.addEventListener('contextmenu', e => e.preventDefault()); K.misura = misura; misura(); return K;
  }
  // Indietro di Android: una voce in più nella cronologia finché c'è un passo da fare. Nel sito di Go Sports ci pensa online.js: impostare window.GO_INDIETRO = true.
  function indietro(fai) { window.sportIndietro = fai; if (window.GO_INDIETRO) return { arma() {} }; let armato = false; addEventListener('popstate', () => { armato = false; if (fai()) arma(); }); function arma() { if (!armato) try { history.pushState({ gioco: 1 }, ''); armato = true; } catch {} } return { arma }; }
  return { crea, indietro };
})();
// LINGUA: nel codice i testi sono in inglese, IT li traduce. Chiave go-lingua comune a Go Sports: en se manca.
const Lingua = (() => { let l = 'en', IT = {}; try { if (localStorage.getItem('go-lingua') === 'it') l = 'it'; } catch {} const senza = new Set(); return { dizionario(d) { IT = d; }, tr(s, ...v) { if (!(s in IT)) senza.add(s); return (l === 'it' ? IT[s] ?? s : s).replace(/\{(\d)\}/g, (_, i) => v[i]); }, cambia(n) { l = n; document.documentElement.lang = l; try { localStorage.setItem('go-lingua', l); } catch {} }, get ora() { return l; }, senza }; })();
