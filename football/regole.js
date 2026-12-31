// REGOLE del calcio 5 contro 5: movimento, passaggi, tiri, portieri, computer. Nessun disegno: gira anche in node.
// x = lunghezza (la squadra 0, i rossi, attacca sempre verso +x), y = profondità (+ = verso chi guarda), h = altezza della palla. Metri e secondi.
const REGOLE = {
  // campo e ruoli secondo quanti si gioca: L2 e W2 = mezza lunghezza e mezza larghezza
  AREA: [7, 8], CAMPI: { 5: { L2: 34, W2: 16, ruoli: [0, 1, 2, 3, 4] }, 4: { L2: 32, W2: 15, ruoli: [0, 1, 2, 3] }, 3: { L2: 28, W2: 13, ruoli: [0, 2, 3] } }, L2: 34, W2: 16, PORTA: 2.6, ALTA: 2.5, largo: 9.5, schiaccia: .35, spinta: 5,
  // chi pressa si tiene a 'tiene' metri e affonda ogni 'ogni' secondi per 'dura' secondi: niente mischia fissa sulla palla
  PRESSA: { tiene: 2.7, dura: .6, ogni: { facile: 2, normale: 1.45, difficile: 1.1 } },
  // energia: una barra per squadra, da 0 a 1. Lo scatto la consuma al secondo, il tiro potente tutto insieme; si ricarica da sola dopo una breve attesa.
  SCATTO: { corsa: 1.32, palla: 1.27, costo: .34, minimo: .12 }, POTENTE: { costo: .45, vel: 1.3, tempo: .75 }, RICARICA: .085, ATTESA: .7, BATTI: 7,
  // falli: solo la scivolata da dietro che prende l'uomo prima della palla; mai due vicini nel tempo. Entro TIRO metri dalla porta si calcia in porta, in area è rigore.
  // uscita: con un avversario palla al piede in area il portiere gli va incontro (fino a 'fuori' metri dalla linea) e entro 'mani' metri prova a prendergliela
  USCITA: { fuori: 2.7, mani: 1.35, ogni: .75, presa: { facile: .3, normale: .42, difficile: .55 }, tuoi: .35 },
  FALLI: { pausa: 14, tiro: 17.5, scivolaCpu: { facile: .5, normale: .7, difficile: .85 } }, RIGORI: 3,
  // colpi di testa: la palla alta si colpisce a 'alta' metri; premere 'salto' secondi prima è il tempo perfetto, oltre 'largo' secondi di errore il colpo è debole
  TESTA: { alta: 2.05, salto: .28, giusto: .09, largo: .34, porta: 12.5, attacca: { facile: .4, normale: .45, difficile: .6 }, difende: { facile: .25, normale: .42, difficile: .58 }, tempo: { facile: .3, normale: .38, difficile: .55 } }, TEMPO: 120, ORO: 60, corsa: 7.7, conPalla: 7, g: 15,
  // ruoli dei personaggi, uguali in tutti gli sport. Moltiplicano i valori di tutti: vel = corsa, fiato = costo dello scatto, ruba = palle tolte, perde = palle che gli tolgono, tiro = velocità del tiro, mira = errore del tiro, angolo = quanto mira vicino al palo, inganna = errore del portiere,
  // passa = velocità del passaggio, legge = ritardo di chi lo vuole intercettare, buca = quante volte l'avversario lo manca, testa = vantaggio nel salto. In porta: braccia in più, tuffo, occhio (errore). Equilibrio misurato con prove/ruoli.js
  RUOLI: {
    forte:  { vel: .97, fiato: 1, ruba: 1.5, perde: .6, tiro: 1.12, mira: 1, angolo: 1.95, inganna: 1, passa: 1, legge: 1, buca: .2, testa: .2, braccia: .06, tuffo: 1, occhio: 1 },
    veloce: { vel: 1.045, fiato: .75, ruba: .85, perde: 1.15, tiro: 1, mira: 1, angolo: 1.95, inganna: 1, passa: 1, legge: 1, buca: .2, testa: 0, braccia: 0, tuffo: 1.1, occhio: 1 },
    furbo:  { vel: 1, fiato: 1, ruba: 1, perde: 1, tiro: 1, mira: .5, angolo: 2.1, inganna: 1.12, passa: 1, legge: 1.4, buca: .45, testa: 0, braccia: 0, tuffo: 1, occhio: .8 },
    nessuno: { vel: 1, fiato: 1, ruba: 1, perde: 1, tiro: 1, mira: 1, angolo: 1.95, inganna: 1, passa: 1, legge: 1, buca: .2, testa: 0, braccia: 0, tuffo: 1, occhio: 1 } },
  // mossa speciale: una per ruolo, la fa chi comandi. Si carica da sola e giocando bene (per = quanto vale ogni azione riuscita). Forte = scossa: chi è entro 'raggio' cade. Veloce = razzo: corre a 'vel' e non gli tolgono palla. Furbo = tutto lento: gli avversari, portiere compreso, vanno a 'freno'
  SPECIALE: { secondi: 60, per: { ricevi: .035, contrasto: .09, tiro: .06, parata: .08, intercetto: .05 }, forte: { raggio: 4.8, giu: 1.3 }, veloce: { dura: 2.6, vel: 1.38 }, furbo: { dura: 3.2, freno: .5 } },
  CHI: { argo: 'forte', kora: 'forte', dako: 'forte', tara: 'forte', otto: 'forte', rosa: 'forte', ares: 'veloce', vega: 'veloce', tiko: 'veloce', mia: 'veloce', oni: 'veloce', zuri: 'veloce', luna: 'furbo', rio: 'furbo', milo: 'furbo', lulu: 'furbo', bao: 'furbo', flora: 'furbo' },
  TUOI: { vel: 1, reaz: .3, pensa: 1.2, contrasto: .13, rumore: .25, marca: 1.7, mira: .5, gk: { ritardo: .23, v: 5, errore: .8 } },
  LIVELLI: {
    facile:    { tua: .82, vel: .88, reaz: .55, pensa: 1.8, contrasto: .34, rumore: .44, marca: 2.4, mira: .85, gk: { ritardo: .2, v: 5.1, errore: .44 } },
    normale:   { tua: .72, vel: .97, reaz: .38, pensa: 1.5, contrasto: .47, rumore: .3, marca: 2, mira: .54, gk: { ritardo: .19, v: 5.2, errore: .42 } },
    difficile: { tua: .68, vel: .97, reaz: .32, pensa: 1.2, contrasto: .56, rumore: .22, marca: 1.7, mira: .42, gk: { ritardo: .15, v: 5.5, errore: .36 } } }
};
const Calcio = (() => {
  const G = REGOLE; let { L2, W2 } = G; const lim = (v, a, b) => v < a ? a : v > b ? b : v, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), verso = q => q ? -1 : 1;
  const BASI = { 5: [[-32.8, 0], [-19, 0], [-10, -9.5], [-10, 9.5], [-1.2, 0]], 4: [[-30.8, 0], [-17, 0], [-9, -8], [-1.2, 0]], 3: [[-26.8, 0], 0, [-12, -5], [-1.2, 0]] }; let BASE = BASI[5];
  function nuova(o = {}) {
    const quanti = G.CAMPI[o.quanti] ? o.quanti : 5, C = G.CAMPI[quanti]; L2 = G.L2 = C.L2; W2 = G.W2 = C.W2; BASE = BASI[quanti]; let seme = (o.seme || 1) >>> 0; const S = { n: quanti, punta: C.ruoli[quanti - 1], livello: o.livello || 'normale', solo: !!o.solo, t: 0, orologio: o.tempo || G.TEMPO, oro: false, punti: [0, 0], fase: 'ripresa', gioc: [], ev: [], ultimo: 0, mio: quanti - 1, scelta: null, alVolo: null, energia: [1, 1], spec: [0, 0], lento: [0, 0], riposo: [0, 0], batte: null, vietato: null, conRigori: !!o.conRigori, piazzati: !!o.piazzati, pulito: 6, falli: [0, 0], stat: [0, 1].map(() => ({ tiri: 0, passaggi: 0, riusciti: 0, parate: 0 })) };
    S.rnd = () => { seme = (seme + 0x6D2B79F5) | 0; let t = Math.imul(seme ^ seme >>> 15, 1 | seme); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; S.gau = () => (S.rnd() + S.rnd() + S.rnd() - 1.5) * 1.15;
    for (let q = 0; q < 2; q++) for (const [i, r] of C.ruoli.entries()) { const s = verso(q); S.gioc.push({ id: q * quanti + i, sq: q, r, m: G.RUOLI[G.CHI[o.chi?.[q]?.[r]]] || G.RUOLI.nessuno, che: G.CHI[o.chi?.[q]?.[r]] || 'forte', turbo: 0, x: BASE[r][0] * s, y: BASE[r][1], vx: 0, vy: 0, f: s, dx: s, dy: 0, fermo: 0, cd: 0, nontocca: 0, entra: 0, scivola: 0, scatto: 0, tuffo: null, piano: null, gesto: null, cerca: 0, oy: BASE[r][1], strada: 0, sicuro: 0, pensa: 1, tieni: 0, reaz: 0 }); }
    S.palla = { x: 0, y: 0, h: 0, vx: 0, vy: 0, vh: 0, dono: null, volo: null }; ripresa(S, 'centro', o.primo || 0, 0, 0); return S;
  }
  const liv = (S, q) => q === 0 && !S.solo ? G.TUOI : G.LIVELLI[S.livello], ev = (S, n, d) => { const v = G.SPECIALE.per[n], g = v && d && S.gioc[d.g]; if (g && !(n === 'ricevi' && d.come !== 'passaggio')) S.spec[g.sq] = Math.min(1, S.spec[g.sq] + v); S.ev.push(Object.assign({ n }, d)); }, gesto = (g, n, t) => { g.gesto = { n, t, T: t }; };
  const possesso = S => S.palla.dono !== null ? S.gioc[S.palla.dono].sq : S.palla.volo ? S.palla.volo.sq : S.ultimo;

  function ripresa(S, tipo, sq, x, y) {
    const P = S.palla; Object.assign(P, { dono: null, volo: null, vx: 0, vy: 0, vh: 0, h: 0, x: lim(x, -L2, L2), y: lim(y, -W2, W2) }); S.alVolo = null; S.batte = null; S.vietato = null; const mie = S.gioc.filter(g => g.sq === sq);
    const chi = tipo === 'rinvio' ? mie[0] : tipo === 'centro' ? mie[S.n - 1] : mie.slice(1).sort((a, b) => dist(a, P) - dist(b, P))[0]; for (const g of S.gioc) { g.tuffo = g.piano = g.testa = null; g.fermo = g.entra = g.scivola = g.scatto = g.turbo = 0; g.cd = .6; } S.lento = [0, 0];
    S.fase = 'ripresa'; S.rip = { tipo, sq, chi: chi.id, x: P.x, y: P.y, t: tipo === 'centro' ? 1.6 : tipo === 'angolo' ? 1.8 : 1.2 }; if (sq === 0) S.mio = chi.id; ev(S, 'ripresa', { tipo, sq });
  }
  // energia: usarla ferma la ricarica per un attimo
  function spendi(S, q, quanto) { S.energia[q] = Math.max(0, S.energia[q] - quanto); S.riposo[q] = G.ATTESA; }
  function prendi(S, g, come) {
    const P = S.palla, v = P.volo; S.vietato = null; if (v && v.tipo === 'passa' && v.sq === g.sq && v.da !== g.id) S.stat[g.sq].riusciti++; const h = P.h;
    for (const o of S.gioc) o.testa = null; P.dono = g.id; P.volo = null; P.vx = P.vy = P.vh = 0; S.ultimo = g.sq; g.sicuro = come === 'ripresa' ? 1.3 : g.r ? .45 : 99; g.pensa = liv(S, g.sq).pensa * (.5 + S.rnd() * .6); if (v && v.cross) g.pensa = .1; g.tieni = 0; g.tuffo = g.piano = null; g.entra = g.scivola = 0; S.scelta = null;
    if (g.sq === 0) { S.mio = g.id; } ev(S, 'ricevi', { g: g.id, come });
    if (S.alVolo && g.id === S.mio && !S.solo && (come === 'passaggio' || come === 'libera')) { const a = S.alVolo; S.alVolo = null; if (Math.abs(L2 - g.x) < 15) { const alta = h > .75; tiro(S, g, a.forza, a.my, alta && a.rovescia ? 'rovesciata' : 'primo'); return; } } P.h = 0;
  }

  // ---- colpi di testa
  // dove e fra quanto la palla alta scende all'altezza della testa (null se è troppo bassa, già passata o fuori dal campo)
  function incrocio(S) {
    const P = S.palla, v = P.volo; if (!v || !v.alto || v.fatta) return null; if (v.hc === undefined) v.hc = Math.min(G.TESTA.alta, P.h + Math.max(0, P.vh) ** 2 / 2 / G.g - .06); if (v.hc < 1.55) return null;
    const t = (P.vh + Math.sqrt(Math.max(0, P.vh * P.vh + 2 * G.g * (P.h - v.hc)))) / G.g, x = P.x + P.vx * t, y = P.y + P.vy * t; return t <= 0 || Math.abs(x) > L2 || Math.abs(y) > W2 ? null : { t, x, y };
  }
  function salta(S, g, c, che, q, piu) { g.testa = Object.assign({ che, q, mx: 0, my: 0 }, piu); gesto(g, 'testa', c.t + .24); g.gesto.c = c.t; g.entra = 0; ev(S, 'salta', { g: g.id }); }
  // il giocatore: 'tira' verso la porta, 'passa' a un compagno; sulla palla alta degli altri è un rinvio. Conta quando premi.
  function cmdTesta(S, inp, che, mira) {
    if (S.fase !== 'gioco') return false; const c = incrocio(S), v = S.palla.volo; if (!c) return false; const g = v.sq === 0 ? S.gioc[v.a] : io(S); if (g.testa) return true; if (!g.r || g.fermo > 0 || g.scivola > 0 || v.sq && Math.hypot(c.x - g.x, c.y - g.y) > .8 + G.corsa * c.t) return false;
    const T = G.TESTA, e = Math.abs(c.t - T.salto), q = lim(1 - (e - T.giusto) / (T.largo - T.giusto), 0, 1); salta(S, g, c, v.sq ? 'libera' : che, q, { mx: inp.x, my: inp.y, mira, mio: true }); return true;
  }
  // il computer: decide a inizio volo se salterà, poi stacca al momento giusto o quasi
  function testaCpu(S) {
    const P = S.palla, v = P.volo, c = incrocio(S), T = G.TESTA; if (!c) return;
    for (const g of S.gioc) { if (!g.r || g.testa || g.fermo > 0 || g.id === S.vietato || g.id === v.da || !S.solo && g.id === S.mio) continue; const am = g.sq === v.sq, l = g.sq === 0 && !S.solo ? 'normale' : S.livello, s = verso(g.sq), dp = Math.hypot(s * L2 - c.x, c.y); if (am && g.id !== v.a) continue;
      if (v.teste[g.id] === undefined) v.teste[g.id] = S.rnd() < (am ? dp < 11 ? T.attacca[l] : .15 : T.difende[l]) ? T.salto + S.gau() * .1 : 0; const w = v.teste[g.id]; if (!w || c.t > w || Math.hypot(c.x - g.x, c.y - g.y) > .75 + g.tv * c.t) continue; salta(S, g, c, am ? dp < 11 ? 'tira' : 'passa' : 'libera', lim(T.tempo[l] + S.gau() * .25, 0, 1), { mx: s, my: S.rnd() < .5 ? -1 : 1 }); }
  }
  // la palla è all'altezza della testa: la prende chi è saltato meglio
  function contesa(S) {
    const P = S.palla, v = P.volo; v.fatta = true; const k = S.gioc[(1 - v.sq) * S.n]; if (v.cross && v.esce && dist(k, P) < 1.3) { ev(S, 'intercetto', { g: k.id }); prendi(S, k, 'intercetto'); return true; }
    const l = S.gioc.filter(g => g.testa && g.fermo <= 0 && dist(g, P) < 1.05).map(g => ({ g, u: g.testa.q + S.rnd() * .7 - dist(g, P) * .35 + (g.id === v.a ? .15 : 0) + g.m.testa })).sort((a, b) => b.u - a.u), te = l[0] && l[0].g.testa;
    const m = S.gioc[S.mio]; if (!S.solo && m.testa && (!l[0] || l[0].g !== m) && v.a === m.id && m.testa.che === 'tira') S.alVolo = { forza: .5, my: m.testa.my, t: .35 };      // arrivato tardi: la calcia di prima
    for (const g of S.gioc) g.testa = null; if (!te) return false; const g = l[0].g, s = verso(g.sq); if (g.sq === v.sq) S.stat[g.sq].riusciti++;
    ev(S, 'testa', { g: g.id, q: te.q, che: te.che, su: l[1] ? l[1].g.id : null, mio: te.mio }); S.vietato = null; S.alVolo = null; Object.assign(P, { dono: g.id, volo: null }); S.ultimo = g.sq; if (g.sq === 0) S.mio = g.id; const d = Math.hypot(s * L2 - P.x, P.y), z = g.gesto; let ok = false;
    if (te.che === 'tira' && d < G.TESTA.porta) ok = tiro(S, g, te.q, te.my, 'testa', false, te.mira);
    else if (te.che !== 'libera') { const er = S.gau() * (1 - te.q) * .5, mx = te.che === 'tira' ? s : te.mx, my = te.che === 'tira' ? 0 : te.my, o = bersaglio(S, g, mx - my * er, my + mx * er), h = P.h; if (o) { ok = passa(S, g, o, false); P.h = h; P.vh = 1; const f = .62 + te.q * .2; P.vx *= f; P.vy *= f; P.volo.T /= f; } }
    if (!ok) { g.nontocca = .5; libera(S, s * (6 + te.q * 6), S.gau() * 4 + Math.sign(g.y) * 1.5, 4.5); P.h = 2; } g.gesto = z; return true;
  }

  // ---- passaggi e tiri
  const forzaP = d => lim(10.5 + d * .78, 13, 28);      // velocità del rasoterra secondo la distanza
  function margine(S, a, b, sq, v, alto) { const d = dist(a, b); if (v === 14) v = forzaP(d) * .85; const n = Math.max(3, Math.ceil(d)); let m = 3; for (let i = 1; i <= n; i++) { const k = i / n; if (alto && k < .8) continue; const q = { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }, t = alto ? .55 + d * .03 : k * d / v; for (const o of S.gioc) if (o.sq !== sq && o.fermo < t) m = Math.min(m, dist(o, q) - .85 - Math.max(0, t - .35) * 4.2); } return m; }
  const libero = (S, q, sq) => Math.min(6, ...S.gioc.filter(o => o.sq !== sq).map(o => dist(o, q)));
  const dove = (o, g, alto) => { const t = alto ? .62 + dist(o, g) * .026 : dist(o, g) / (forzaP(dist(o, g)) * .85); return { x: lim(o.x + o.vx * t + verso(o.sq) * (alto ? .8 : .4), -L2 + 2.4, L2 - 2.4), y: lim(o.y + o.vy * t, -W2 + 1.2, W2 - 1.2) }; };
  // a chi andrebbe il passaggio adesso: conta soprattutto dove punti la levetta
  function bersaglio(S, g, mx, my) {
    let ax = mx, ay = my; const punta = Math.hypot(mx, my) > .25; if (!punta) { ax = g.dx * .5 + verso(g.sq) * .5; ay = g.dy * .5; } const an = Math.atan2(ay, ax); let m = null, u0 = 1e9;
    for (const o of S.gioc) { if (o.sq !== g.sq || o === g) continue; const d = dist(o, g); if (d < 1.5) continue; let e = Math.atan2(o.y - g.y, o.x - g.x) - an; e = Math.abs(Math.atan2(Math.sin(e), Math.cos(e))); if (!o.r && (!punta || e > .5)) continue; const u = e * (punta ? 1.5 : .8) + d * .013 - Math.min(1, Math.max(-.5, margine(S, g, dove(o, g), g.sq, 14))) * .28 - (S.scelta === o.id ? .16 : 0) + (o.r ? 0 : .4); if (u < u0) { u0 = u; m = o; } } return m;
  }
  function passa(S, g, o, alto) {
    const P = S.palla; if (P.dono !== g.id || S.fase !== 'gioco') return false; const b = dove(o, g, alto), d = Math.max(1, Math.hypot(b.x - P.x, b.y - P.y)), ux = (b.x - P.x) / d, uy = (b.y - P.y) / d; g.gesto = null; gesto(g, 'passa', .3); g.nontocca = .5; g.f = ux >= 0 ? 1 : -1; P.dono = null; S.ultimo = g.sq; S.stat[g.sq].passaggi++;
    if (alto) { const T = .62 + d * .032; P.vx = ux * d / T; P.vy = uy * d / T; P.vh = (G.g * T) / 2 + .9 / T; P.h = .1; P.volo = { tipo: 'passa', alto: 1, sq: g.sq, da: g.id, a: o.id, t: 0, T, x: b.x, y: b.y, visti: {}, teste: {} }; }
    else { const v = forzaP(d) * g.m.passa; P.vx = ux * v; P.vy = uy * v; P.vh = 0; P.h = 0; P.volo = { tipo: 'passa', sq: g.sq, da: g.id, a: o.id, t: 0, T: d / v * 1.2, x: b.x, y: b.y, visti: {} }; }
    g.scatto = g.r ? 1.5 : 0;      // dai e vai: chi passa riparte in avanti
    for (const e of S.gioc) if (e.sq !== g.sq) e.reaz = liv(S, e.sq).reaz * g.m.legge * (.7 + S.rnd() * .6); if (g.sq === 0) S.mio = o.id; S.scelta = null; if (S.batte) { S.vietato = g.id; if (S.batte.tipo === 'laterale') { gesto(g, 'lancia', .35); if (!alto) { P.h = 1.9; P.vh = 1; } else { P.h = 2.1; P.vh -= 2 / P.volo.T; } } if (S.batte.tipo === 'angolo' && alto) { P.volo.cross = 1; P.volo.esce = S.rnd() < .25; } S.batte = null; } ev(S, 'passa', { g: g.id, a: o.id, alto: !!alto }); return true;
  }
  function tiro(S, g, forza, my = 0, modo, potente, mira) {      // mira (facoltativa): { y, h, curva } nel piano della porta
    const P = S.palla; if (P.dono !== g.id || S.fase !== 'gioco' || S.batte) return false; const s = verso(g.sq), K = liv(S, g.sq), k = S.gioc[(1 - g.sq) * S.n], d = Math.hypot(s * L2 - P.x, P.y), lato = Math.abs(my) > .3 ? Math.sign(my) : k.y > P.y * .15 ? -1 : 1;
    if (potente) { if (S.energia[g.sq] < G.POTENTE.costo) potente = false; else { spendi(S, g.sq, G.POTENTE.costo); forza = 1; } } const press = Math.max(0, 1.6 - libero(S, g, g.sq)) * .25, er = K.mira * g.m.mira * (.25 + d * .05 + press + (modo ? .12 : 0) + (modo === 'testa' ? (1 - forza) * .45 : 0)) * (modo === 'testa' ? 1 : .8 + forza * .5), by = (mira ? mira.y : lato * g.m.angolo) + S.gau() * er, bh = Math.max(.25, (mira ? mira.h : modo === 'testa' ? .4 + S.rnd() * 1.3 : .35 + forza * 1.25) + S.gau() * er * .7), curva = mira && mira.curva || 0, v = modo === 'testa' ? 12 + forza * 7.5 : (17 + forza * 8) * g.m.tiro * (modo === 'rovesciata' ? 1.12 : potente ? G.POTENTE.vel : 1);
    g.gesto = null; gesto(g, modo === 'rovesciata' ? 'rovesciata' : 'calcia', modo === 'rovesciata' ? .5 : .34); g.f = s; g.nontocca = .6; P.dono = null; S.ultimo = g.sq; S.stat[g.sq].tiri++; const dd = Math.hypot(s * L2 - P.x, by - P.y); P.volo = { tipo: 'tiro', sq: g.sq, da: g.id, ox: P.x, oy: P.y, oh: P.h, x: s * L2, y: by, h: bh, t: 0, T: dd / v, curva, forte: !!potente || modo === 'rovesciata' || modo === 'testa' && forza > .8, visti: {} };
    const q = K === G.TUOI ? liv(S, 1).gk : S.solo ? K.gk : G.TUOI.gk; k.piano = { t: Math.max(P.volo.T - .55, q.ritardo * (S.n === 3 ? .8 : S.n === 4 ? .9 : 1) + (modo === 'rovesciata' ? .09 : modo === 'testa' ? .025 * forza : 0)), v: q.v * k.m.tuffo, y: P.y + (by - P.y) * lim((k.x - P.x) / (s * L2 - P.x || s), 0, 1) + S.gau() * q.errore * k.m.occhio * g.m.inganna * (S.n === 3 ? .8 : S.n === 4 ? .9 : 1) * (modo === 'testa' ? 1.5 : 1) - curva * .35, h: bh }; ev(S, 'tiro', { g: g.id, forte: P.volo.forte, potente: !!potente, modo, d }); return true;
  }

  // ---- comandi del giocatore
  const io = S => S.gioc[S.mio], palla0 = S => S.fase === 'gioco' && S.palla.dono === S.mio;
  // cross: vicino al fondo e largo, la palla alta cerca da sola il compagno più libero in area (con la levetta indietro no)
  function inArea(S, g, mx) { const s = verso(g.sq), P = S.palla; if (S.batte || !g.r || P.x * s < L2 - 18 || Math.abs(P.y) < 5 || mx * s < -.35) return null; let m = null, u0 = -99; for (const o of S.gioc) if (o.sq === g.sq && o !== g && o.r && o.x * s > L2 - 15 && Math.abs(o.y) < 7.5 && dist(o, g) > 5) { const u = libero(S, o, g.sq) * .3 - Math.abs(o.y) * .08 + o.x * s * .05; if (u > u0) { u0 = u; m = o; } } return m; }
  function cmdPassa(S, inp, alto) { const g = io(S); if (!palla0(S)) return false; const o = alto && inArea(S, g, inp.x) || bersaglio(S, g, inp.x, inp.y); return o ? passa(S, g, o, alto) : false; }
  function cmdTira(S, inp, forza, potente, mira) { const g = io(S); if (S.batte && palla0(S)) return false; if (palla0(S)) return g.r ? tiro(S, g, forza, inp.y, undefined, potente, mira) : cmdPassa(S, inp, true); const v = S.palla.volo; if (S.fase === 'gioco' && v && v.sq === 0 && v.tipo === 'passa') { if (v.alto && !(inp.x < -.35) && cmdTesta(S, inp, 'tira', mira)) return true; S.alVolo = { forza: Math.max(.5, forza), my: inp.y, t: .8, rovescia: inp.x < -.35 }; return true; } return false; }
  function cmdContrasta(S) { const g = io(S); if (S.fase !== 'gioco' || g.fermo > 0 || g.entra > 0 || g.scivola > 0 || !g.r) return false; g.entra = .34; g.provato = false; gesto(g, 'entra', .34); ev(S, 'entra', { g: g.id }); return true; }
  function cmdScivola(S, inp) { const g = io(S); if (S.fase !== 'gioco' || g.fermo > 0 || g.scivola > 0 || !g.r) return false; const P = S.palla; let x = inp.x, y = inp.y; const m = Math.hypot(x, y); if (m < .3 || dist(g, P) < 4) { x = P.x + P.vx * .2 - g.x; y = P.y + P.vy * .2 - g.y; } const n = Math.hypot(x, y) || 1; g.dx = x / n; g.dy = y / n; g.scivola = .5; g.entra = 0; g.f = g.dx >= 0 ? 1 : -1; gesto(g, 'scivola', .95); ev(S, 'scivola', { g: g.id }); return true; }
  // la mossa speciale di chi comandi. Risponde null se non si può, 'lontano' se la scossa non prenderebbe nessuno (e non consuma niente)
  function cmdSpeciale(S) {
    const g = io(S), q = g.sq, M = G.SPECIALE, P = S.palla; if (S.fase !== 'gioco' || S.batte || g.fermo > 0 || g.tuffo || S.spec[q] < 1) return null; const che = g.che;
    if (che === 'forte') {
      const l = S.gioc.filter(o => o.sq !== q && o.r && dist(o, g) < M.forte.raggio); if (!l.length) return 'lontano'; const c = l.find(o => o.id === P.dono);
      for (const o of l) { o.fermo = M.forte.giu; o.entra = o.scivola = o.turbo = 0; o.piano = null; o.testa = null; gesto(o, 'cade', M.forte.giu); } gesto(g, 'entra', .3);
      if (c) { P.dono = null; S.ultimo = q; const d = dist(g, c) || 1; libera(S, (g.x - c.x) / d * 5, (g.y - c.y) / d * 5, 3); c.nontocca = 1; }
    } else if (che === 'veloce') g.turbo = M.veloce.dura; else S.lento[1 - q] = M.furbo.dura;
    S.spec[q] = 0; ev(S, 'speciale', { g: g.id, che }); return che;
  }
  function cmdCambia(S) { if (S.fase !== 'gioco' || possesso(S) === 0 && S.palla.dono !== null) return false; const P = S.palla, l = S.gioc.filter(g => g.sq === 0 && g.r && g.id !== S.mio).sort((a, b) => dist(a, P) - dist(b, P)); S.prima = { id: S.mio, t: 3.5 }; S.mio = l[0].id; S.bloccato = 1.6; ev(S, 'cambia', { g: S.mio }); return true; }

  // ---- dove vanno quelli non comandati
  function obiettivi(S, dt) {
    const P = S.palla, poss = possesso(S), v = P.volo;
    for (const g of S.gioc) {
      const s = verso(g.sq), K = liv(S, g.sq); g.tv = G.corsa * K.vel; g.piano0 = 0; g.fisso = 0; g.insegue = 0;
      if (!g.r) { if (P.dono === g.id) { g.tx = g.x; g.ty = g.y; } else { const gx = -s * L2, d = Math.hypot(P.x - gx, P.y) || 1, o = P.dono !== null ? S.gioc[P.dono] : null, U = G.USCITA, sotto = o && o.sq !== g.sq && !S.batte && L2 + P.x * s < G.AREA[0] + 1.5 && Math.abs(P.y) < G.AREA[1] + .5; if (sotto) { const out = lim(d - .7, .8, U.fuori); g.tx = gx + (P.x - gx) / d * out; g.ty = P.y / d * out; g.tv = G.corsa * K.vel * (d < 5.5 ? .8 : .55); } else { const out = lim(d * .1, .6, 2.6); g.tx = gx + s * out; g.ty = lim(P.y / d * out * 1.5, -1.9, 1.9); } } continue; }
    }
    const an = S.fase === 'ripresa' ? S.rip : S.batte; if (an && an.tipo === 'angolo') { const s = verso(an.sq), l = Math.sign(P.y) || 1, posti = [[17.6, 1.9], [16.6, -3.4], [12.8, .4], [16.2, 6]]; let i = 0; for (const g of S.gioc) if (g.sq === an.sq && g.r && g.id !== an.chi) { const p = g.r === 1 ? posti[2] : posti[[0, 1, 3][i++]]; g.tx = (p[0] - 21 + L2) * s; g.ty = p[1] * l; g.fisso = 1; } }
    attacco(S, dt, poss); difesa(S, dt, 1 - poss);
    // spazio: chi non ha la palla si tiene largo dagli altri, e la sua meta scorre invece di saltare
    for (const g of S.gioc) { if (!g.r || g.fisso || g.insegue || g.id === P.dono || g.id === S.preme && g.sq !== poss) { g.lx = undefined; continue; } let px = 0, py = 0; for (const o of S.gioc) { if (o === g) continue; const dx = g.x - o.x, dy = (g.y - o.y) * G.schiaccia, d = Math.hypot(dx, dy) || .1, R = o.sq === g.sq ? G.largo : G.largo * .72; if (d < R) { const f = (R - d) / R * G.spinta * (g.idea && g.idea.che === 'marca' ? .5 : 1); px += (Math.abs(dx) < .3 ? (g.id < o.id ? .5 : -.5) : dx / d) * f; py += (Math.abs(dy) < .15 ? (g.id & 1 ? .4 : -.4) : dy / d) * f; } }
      const X = g.tx + px, Y = lim(g.ty + py, -W2 + .5, W2 - .5); if (g.lx === undefined) { g.lx = X; g.ly = Y; } const e = Math.min(1, dt * 5); g.lx += (X - g.lx) * e; g.ly += (Y - g.ly) * e; g.tx = g.lx; g.ty = g.ly; g.piano0 = 1; }
    if (S.batte) for (const g of S.gioc) if (g.sq !== S.batte.sq && g.r) { const dx = g.tx - P.x, dy = g.ty - P.y, d = Math.hypot(dx, dy) || 1; if (d < 3.6) { const gx = -verso(g.sq) * L2, e = Math.hypot(P.x - gx, P.y) || 1; g.tx = lim(P.x + (gx - P.x) / e * 4, -L2 + 1, L2 - 1); g.ty = P.y - P.y / e * 4; } }
    if (v && v.tipo === 'passa') for (const g of S.gioc) { if (g.id === S.vietato) continue; const pieno = G.corsa * liv(S, g.sq).vel, lento = g.tv; if (g.r) g.tv = pieno; if (!g.r && g.id !== v.a) { if (v.cross && v.esce && g.sq !== v.sq && Math.hypot(v.x - g.x, v.y - g.y) < 4.5) { g.tx = v.x; g.ty = v.y; } continue; } if (g.id === v.a) incontro(S, g, true); else if (g.sq !== v.sq && (g.reaz -= dt) <= 0 && (v.alto || g === primo(S, g.sq))) incontro(S, g, false); if (g.piano0) g.tv = lento; }
    else if (P.dono === null && !v) for (let q = 0; q < 2; q++) { const f = { x: P.x + P.vx * .3, y: P.y + P.vy * .3 }, a = S.gioc.filter(g => g.sq === q && g.fermo <= 0 && g.id !== S.vietato && (g.r || Math.abs(f.x) > L2 - 4.5 && Math.abs(f.y) < 5)).sort((a, b) => dist(a, f) - dist(b, f))[0]; if (a) { a.tx = f.x; a.ty = f.y; a.piano0 = 0; a.tv = G.corsa * liv(S, q).vel; } }
  }
  // ---- idee: chi non ha la palla sceglie un posto fisso sul campo, ci va col suo passo, si ferma, guarda e ne sceglie un altro.
  // Ognuno decide in un momento diverso; il compito dice cosa cerca. idea = { che, x, y, passo, t, rx, ry }
  function posto(S, g, che, c, R, a, passo, durata) {      // a: [x in avanti, y, quanto può variare x, quanto y]
    const s = verso(g.sq); let m = null, u0 = -99;
    for (let i = 0; i < 12; i++) { const q = { x: lim((a[0] + (i ? (S.rnd() - .5) * 2 * a[2] : 0)) * s, -L2 + 3, L2 - 3), y: lim(a[1] + (i ? (S.rnd() - .5) * 2 * a[3] : 0), -W2 + 1.4, W2 - 1.4) }; let u = Math.min(margine(S, R, q, g.sq, 14), 1.2) * .9 + Math.min(5, libero(S, q, g.sq)) * .2 - dist(q, g) * .015 - Math.abs(q.x * s - a[0]) / (a[2] + 1) * .3 - Math.abs(q.y - a[1]) / (a[3] + 1) * .3;
      for (const o of S.gioc) if (o.sq === g.sq && o !== g && o.r) { const d = o === c ? dist(q, R) : o.idea ? Math.hypot(q.x - o.idea.x, q.y - o.idea.y) : dist(q, o); const D = o === c ? 10 : 9; if (d < D) u -= (D - d) * .18; } if (u > u0) { u0 = u; m = q; } }
    g.idea = { che, x: m.x, y: m.y, passo, t: durata * (.75 + S.rnd() * .6), rx: R.x, ry: R.y, lim: 4 + S.rnd() * 3.5 };
  }
  function primo(S, q) { const v = S.palla.volo, t = { x: (S.palla.x + v.x) / 2, y: (S.palla.y + v.y) / 2 }; let m = null, d0 = 99; for (const g of S.gioc) if (g.sq === q && g.r && g.fermo <= 0) { const d = Math.min(dist(g, t), dist(g, v)); if (d < d0) { d0 = d; m = g; } } return m; }
  function buono(S, g, R, da, a) { const d = (g.x - R.x) * verso(g.sq), D = dist(g, R); return d > da && d < a && D > 6 && D < 22 && libero(S, g, g.sq) > 3 && margine(S, R, g, g.sq, 14) > .4; }
  function resta(S, g, che, R) { g.idea = { che, x: g.x + (S.rnd() - .5) * 2.4, y: g.y + (S.rnd() - .5) * 2.4, passo: .22, t: .7 + S.rnd() * .7, rx: R.x, ry: R.y, lim: 5 + S.rnd() * 4 }; }      // già libero e raggiungibile: aspetta, non corre per correre
  function segui(S, g, dt) { const e = g.idea, K = liv(S, g.sq); e.t -= dt; g.tx = e.x; g.ty = e.y; g.tv = G.corsa * K.vel * e.passo; }
  // attacco: uno resta dietro la palla per lo scarico, uno taglia nello spazio e poi viene incontro, il terzo sta largo
  function attacco(S, dt, q) {
    const P = S.palla, v = P.volo, s = verso(q), c = P.dono !== null ? S.gioc[P.dono] : v && v.tipo === 'passa' ? S.gioc[v.a] : null, R = P.dono === null && v && v.tipo === 'passa' ? { x: v.x, y: v.y } : P, b = R.x * s, l = S.gioc.filter(g => g.sq === q && g.r && g !== c), chi = c ? c.id : -1;
    if (S.comp?.q !== q || S.comp.chi !== chi) { S.comp = { q, chi }; for (const g of l) if (g.idea) g.idea.t = Math.min(g.idea.t, .1 + S.rnd() * .55); }      // cambia chi ha la palla: ognuno se ne accorge con i suoi tempi
    const nuovi = l.filter(g => !g.idea || g.idea.dif || g.idea.t <= 0 || Math.hypot(R.x - g.idea.rx, R.y - g.idea.ry) > g.idea.lim); for (const g of nuovi) if (g.idea && g.idea.dif) { if ((g.idea.dif -= dt) > 0) nuovi.splice(nuovi.indexOf(g), 1); }
    if (nuovi.length) { const o = l.slice().sort((x, y) => x.x * s - y.x * s + ((x.r === S.punta) - (y.r === S.punta)) * 4 - ((x.r === 1) - (y.r === 1)) * 4), linea = Math.max(-L2, ...S.gioc.filter(g => g.sq !== q && g.r).map(g => g.x * s)), mani = c && !c.r, vicino = b > L2 - 17, stretto = c && c.r && libero(S, c, q) < 2.4;
      for (const g of nuovi) { const i = o.indexOf(g), n = o.length, lato = Math.abs(R.y) > 2.5 ? -Math.sign(R.y) : Math.sign(g.y) || 1, prima = g.idea && g.idea.che;
        if (mani) { const y = i === n - 1 && n > 2 ? 0 : Math.sign(i ? -Math.sign(o[0].y) || 1 : g.y || -1) * (W2 - 4.5); posto(S, g, 'uscita', c, R, i === n - 1 && n > 2 ? [2, 0, 5, 7] : [-L2 + 12 + i * 5, y, 3, 3], .75, 1.6); }
        else if (i === 0 && n > 1 && !stretto && buono(S, g, R, -17, -4)) resta(S, g, 'scarico', R);
        else if (n > 2 && i > 0 && i < n - 1 && Math.abs(g.y) > W2 - 7 && Math.abs(g.y - R.y) > 7 && buono(S, g, R, -3, 13)) resta(S, g, 'ampiezza', R);
        else if (i === 0 && n > 1) posto(S, g, 'scarico', c, R, stretto ? [b - 4, R.y + lato * 6, 1.5, 2] : [Math.min(b - 7, L2 - 17), R.y * .4 + lato * 3, 2.5, 4], stretto ? .95 : b - g.x * s > 17 ? .82 : g.x * s > b - 2 ? .3 : .6, 1.5);
        else if (n > 2 && i < n - 1) posto(S, g, 'ampiezza', c, R, [Math.min(b + 4, L2 - 6), lato * (W2 - 3.2), 4, 2], Math.abs(g.y - lato * W2) > 12 ? 1 : .65, 1.6);
        else if (vicino) posto(S, g, prima === 'primo palo' ? 'secondo palo' : 'primo palo', c, R, prima === 'primo palo' ? [L2 - 7.5, lato * 4, 2, 2] : [L2 - 5, -lato * 1.6, 1.2, 1.5], 1.02, .95);
        else if (prima === 'taglio' && g.x * s > b + 7) posto(S, g, 'incontro', c, R, [b + 7, lato * 5, 2, 3], .62, 1.1);
        else posto(S, g, 'taglio', c, R, [lim(Math.max(b + 10, linea + 2.5), b + 8, Math.min(b + 18, L2 - 5)), lato * 5.5, 2.5, 4.5], prima === 'taglio' ? .7 : 1.06, 1.5); } }
    for (const g of l) { segui(S, g, dt); if (g.scatto > 0 && g.idea.che !== 'scarico') g.tv = Math.max(g.tv, G.corsa * liv(S, q).vel); }
  }
  // difesa: uno pressa, uno copre sulla linea fra palla e porta, gli altri marcano chi è pericoloso; la punta chiude lo scarico invece di rientrare
  function difesa(S, dt, q) {
    const P = S.palla, s = verso(q), K = liv(S, q), gx = -s * L2, c = P.dono !== null ? S.gioc[P.dono] : P, tu = q === 0 && !S.solo ? S.gioc[S.mio] : null, verP = o => { const d = Math.hypot(o.x - gx, o.y) || 1; return [(gx - o.x) / d, -o.y / d]; }; let l = S.gioc.filter(g => g.sq === q && g.r && g.fermo <= 0 && g !== tu);
    const cor = g => dist(g, c) + (g.x * s > c.x * s ? 2 : 0) - (g.id === S.preme ? 1.2 : 0), A = G.PRESSA; let pr = null;
    // chi stavi usando prima del cambio non molla: insegue chi ha la palla e contrasta, poi torna al suo compito
    if (tu && S.prima) { const g = S.gioc[S.prima.id]; if ((S.prima.t -= dt) <= 0 || g === tu || c.r === 0 || dist(g, c) > 16) S.prima = null; else if (l.includes(g)) { l = l.filter(o => o !== g); const [a, b] = verP(c), d = dist(g, P), t = Math.min(.6, d / 9); g.idea = null; g.insegue = 1; g.tx = P.x + (c.vx || 0) * t + a * .5; g.ty = P.y + (c.vy || 0) * t + b * .4; g.tv = G.corsa * 1.06; } }
    if (c.r !== 0) { pr = l.slice().sort((a, b) => cor(a) - cor(b))[0]; if (pr && tu && (S.prima || tu.r) && cor(tu) < Math.max(7, cor(pr))) pr = null; if (pr) { l = l.filter(g => g !== pr); pr.idea = null; S.preme = pr.id; const [a, b] = verP(c); pr.giro = ((pr.giro || 0) + dt) % A.ogni[tu ? 'normale' : S.livello]; const D = tu ? A.tiene + 1.3 : dist(pr, P) > 5 || pr.giro > A.dura ? A.tiene : .3; pr.tx = P.x + a * D; pr.ty = P.y + b * D * .6; } else S.preme = tu ? tu.id : null; }      // se il giocatore è lontano, un compagno tiene a bada chi ha la palla senza affondare
    const dp = Math.hypot(P.x - gx, P.y), e = verP(P), corto = dp < 17, punta = S.n > 3 && l.length > 1 ? l.slice().sort((a, b) => b.x * s - a.x * s + ((b.r === S.punta) - (a.r === S.punta)) * 6)[0] : null, dietro = l.filter(g => g !== punta), Q = lim(dp * .38, 2.5, 17), cop = { x: P.x + e[0] * Q, y: P.y + e[1] * Q }, cp = dietro.slice().sort((a, b) => dist(a, cop) - (a.idea?.che === 'copre' ? 2.5 : 0) - dist(b, cop) + (b.idea?.che === 'copre' ? 2.5 : 0))[0];
    const altri = S.gioc.filter(o => o.sq !== q && o.r && o !== c), peri = o => Math.hypot(o.x - gx, o.y * 1.2) - (o.vx * -s > 2 ? 2 : 0), av = altri.filter(o => o.x * s < P.x * s + 4).sort((a, b) => peri(a) - peri(b)), presi = [];
    const vai = (g, che, x, y) => { let d = Math.hypot(x - g.x, y - g.y); if (d < (dp < 16 ? .8 : 2.2)) { x = g.x; y = g.y; d = 0; } const sc = (g.x - P.x) * s > 1; g.idea = { che, x: lim(x, -L2 + 2, L2 - 2), y: lim(y, -W2 + 1, W2 - 1), passo: d > 7 || sc && d > 3 && che !== 'chiude' ? 1.04 : d > 3 ? .78 : .45, t: (dp < 24 ? .16 : .3) + S.rnd() * (dp < 24 ? .22 : .45), dif: .1 + S.rnd() * .5, rx: P.x, ry: P.y }; };
    for (const g of l) { const I = g.idea; if (I && !I.dif) { if (!(g.ritardo > 0)) g.ritardo = .1 + S.rnd() * .4; if ((g.ritardo -= dt) > 0) { segui(S, g, dt); I.t = 1; continue; } }
      if (!I || !I.dif || I.t <= 0) { if (g === punta) { const o = altri.slice().sort((a, b) => b.x * s - a.x * s)[0]; if (o) { const D = dist(o, P) || 1; vai(g, 'chiude', lim((o.x + (P.x - o.x) / D * 3.5) * s, Math.max(-11, P.x * s - 2), Math.max(-5, P.x * s + 9)) * s, o.y + (P.y - o.y) / D * 3.5); } else vai(g, 'chiude', P.x + s * 5, P.y * .3); if (g.idea.passo > 1) g.idea.passo = 1; if (g.x * s < P.x * s - 6) g.idea.passo = .4; else if (g.idea.passo > .7) g.idea.passo = .74; }
        else if (g === cp && (pr || tu) && !(av.length && corto && dietro.length === 1 && peri(av[0]) < 9)) { const o = av[0]; vai(g, 'copre', cop.x, cop.y + (o ? lim(o.y - cop.y, -3.5, 3.5) * .45 : 0)); }
        else { const o = av.filter(o => !presi.includes(o)).sort((a, b) => peri(a) - peri(b) + (dist(a, g) - dist(b, g)) * .5)[0]; if (o) { const [a, b] = verP(o), D = dist(o, P) || 1, M = K.marca + lim((D - 6) * .22, .6, 5); vai(g, 'marca', o.x + o.vx * .3 + a * M * .85 + (P.x - o.x) / D * M * .45, o.y + o.vy * .3 + b * M * .85 + (P.y - o.y) / D * M * .45); g.idea.uomo = o.id; } else vai(g, 'zona', (P.x * .45 + gx * .55), P.y * .3 - Math.sign(P.y || 1) * 2); } }
      if (g.idea.uomo !== undefined) presi.push(S.gioc[g.idea.uomo]); segui(S, g, dt); }
  }
  function incontro(S, g, amico) { const P = S.palla, v = P.volo; if (amico) g.piano0 = 0; if (v.alto) { const c = (amico || v.teste[g.id]) && incrocio(S) || v, d = Math.hypot(c.x - g.x, c.y - g.y); if (amico || d / g.tv / g.m.vel < v.T - v.t + .15) { g.piano0 = 0; g.tx = c.x; g.ty = c.y; g.tv *= amico ? 1.12 : 1; } return; } const R = Math.max(.15, v.T * 1.5 - v.t); for (let t = 0; t <= R; t += .06) { const k = (1 - Math.exp(-.5 * t)) / .5, x = P.x + P.vx * k, y = P.y + P.vy * k; if (Math.max(0, Math.hypot(x - g.x, y - g.y) - .6) <= g.tv * g.m.vel * t) { g.piano0 = 0; g.tx = x; g.ty = y; g.tv *= 1.1; return; } } if (amico) { g.tx = v.x; g.ty = v.y; } }

  // ---- il computer con la palla
  // chi batte sceglie fra i compagni; dal corner quasi sempre un cross, ogni tanto corto
  function batti(S, g) {
    const P = S.palla, s = verso(g.sq), t = S.batte.tipo, l = S.gioc.filter(o => o.sq === g.sq && o !== g && o.r); let m = null, u0 = -99, alto = false;
    for (const o of l) for (const a of [0, 1]) { const b = dove(o, g, a), d = dist(b, P); if (a && d < 5) continue; const u = t === 'angolo' ? (a ? 1 : d < 7 ? 1.15 : -1) + libero(S, o, g.sq) * .12 + S.rnd() * 1.1 : Math.min(margine(S, P, b, g.sq, 14, a), 1.2) + (b.x - P.x) * s * .012 + libero(S, b, g.sq) * .12 - (a ? .3 : 0) + S.rnd() * .5; if (u > u0) { u0 = u; m = o; alto = !!a; } }
    return m && passa(S, g, m, alto);
  }
  function pensa(S, g, K) {
    const s = verso(g.sq), P = S.palla, d = Math.hypot(s * L2 - P.x, P.y), N = () => S.gau() * K.rumore, op = [];
    if (g.r && d < 19 && Math.abs(P.y) < 9) op.push({ u: 1.95 - d * .075 - Math.abs(P.y) * .045 + Math.min(.6, margine(S, P, { x: s * L2, y: 0 }, g.sq, 22) * .3) + N(), f: () => tiro(S, g, .35 + S.rnd() * .5, S.rnd() < .5 ? -1 : 1, undefined, S.energia[g.sq] > G.POTENTE.costo + .1 && S.rnd() < (d > 9 ? .55 : .25)) });
    for (const o of S.gioc) if (o.sq === g.sq && o !== g && (o.r || g.x * s < 13 - L2)) for (const alto of [0, 1]) { const b = dove(o, g, alto), dd = dist(b, g); if (dd < 3 || alto && dd < 6) continue; op.push({ u: Math.min(margine(S, P, b, g.sq, 14, alto), 1.2) * .5 + (b.x - P.x) * s * .022 + libero(S, b, g.sq) * .07 - (alto ? Math.abs(P.y) > 4 && P.x * s > L2 - 13 && b.x * s > L2 - 10 && Math.abs(b.y) < 4 ? .02 : .18 : 0) - (o.r ? 0 : .7) + (libero(S, g, g.sq) < 2.2 ? .35 : 0) + N(), f: () => passa(S, g, o, alto) }); }
    const av = { x: g.x + s * 3, y: g.y }; if (g.r) op.push({ u: Math.min(3.5, libero(S, av, g.sq)) * .24 + .1 + N(), f: () => { } }); op.sort((a, b) => b.u - a.u); if (op[0]) op[0].f();
  }
  function guida(S, g) { const s = verso(g.sq); let x = s, y = -g.y * .02; if (g.x * s > L2 - 16) { x = s * (L2 - 3) - g.x; y = -g.y; const m = Math.hypot(x, y) || 1; x /= m; y /= m; } for (const o of S.gioc) if (o.sq !== g.sq) { const dx = g.x - o.x, dy = g.y - o.y, d = Math.hypot(dx, dy) || 1; if (d < 4.5 && dx * s < 1) { const k = (4.5 - d) / 4.5 * 1.5; y += (Math.abs(dy) < .3 ? (g.y > 0 ? -1 : 1) : Math.sign(dy)) * k; x += dx / d * k * .4; } } if (g.y > W2 - 1.3 && y > 0 || g.y < -W2 + 1.3 && y < 0) y = 0; const m = Math.hypot(x, y) || 1; return [x / m, y / m]; }

  // ---- un passo
  function passo(S, inp, dt) {
    const P = S.palla; S.t += dt; for (const g of S.gioc) { for (const k of ['fermo', 'cd', 'nontocca', 'entra', 'scatto', 'sicuro', 'turbo']) if (g[k] > 0) g[k] -= dt; if (g.gesto && (g.gesto.t -= dt) <= 0) g.gesto = null; } for (const q of [0, 1]) if (S.riposo[q] > 0) S.riposo[q] -= dt; else S.energia[q] = Math.min(1, S.energia[q] + G.RICARICA * dt); if (S.bloccato > 0) S.bloccato -= dt; if (S.alVolo && (S.alVolo.t -= dt) <= 0) S.alVolo = null;
    if (S.fase === 'gol' || S.fase === 'fine') { P.x += P.vx * dt; P.y += P.vy * dt; P.vx *= 1 - 3 * dt; P.vy *= 1 - 3 * dt; P.h = Math.max(0, P.h + (P.vh -= 14 * dt) * dt); if (S.fase === 'gol') { const f = L2 + 1.5; if (Math.abs(P.x) > f) { P.x = Math.sign(P.x) * f; P.vx *= -.2; } P.y = lim(P.y, -G.PORTA + .2, G.PORTA - .2); } for (const g of S.gioc) { g.vx *= 1 - 6 * dt; g.vy *= 1 - 6 * dt; sposta(g, dt); tuffa(g, dt, S); } if (S.fase === 'gol' && (S.attesa -= dt) <= 0) S.oro || S.orologio <= 0 ? fine(S) : ripresa(S, 'centro', 1 - S.segna, 0, 0); return; }
    if (S.fase === 'piazzato') { for (const g of S.gioc) { g.vx *= 1 - 5 * dt; g.vy *= 1 - 5 * dt; sposta(g, dt); } if (!S.pz) return; if ((S.pz.t -= dt) <= 0) { if (!S.piazzati) return esitoPiazzato(S, S.rnd() < (S.pz.tipo === 'rigore' ? .74 : .3) ? 'gol' : 'parata'); if (!S.pz.chiesto) { S.pz.chiesto = true; schiera(S, S.pz); ev(S, 'piazzato', { tipo: S.pz.tipo, sq: S.pz.sq }); } } return; }
    for (const q of [0, 1]) { if (S.lento[q] > 0) S.lento[q] -= dt; if (S.fase === 'gioco' && !S.batte) S.spec[q] = Math.min(1, S.spec[q] + dt / G.SPECIALE.secondi); }
    if (S.pulito > 0) S.pulito -= dt; if (S.fase === 'ripresa') { const r = S.rip, c = S.gioc[r.chi]; r.t -= dt; if (r.tipo === 'centro') for (const g of S.gioc) { const s = verso(g.sq); g.tx = BASE[g.r][0] * s; g.ty = BASE[g.r][1]; if (g.sq !== r.sq && g.r === S.punta) g.tx = -s * 6; g.tv = 32; } else { S.ultimo = r.sq; obiettivi(S, dt); for (const g of S.gioc) { g.tv = G.corsa * (r.tipo === 'angolo' ? 1.45 : 1); if (g.id === S.mio && !S.solo && g !== c) { g.tx = g.x; g.ty = g.y; } if (g.sq !== r.sq && g.r) { const d = Math.hypot(g.tx - P.x, g.ty - P.y); if (d < 4) { const gx = -verso(g.sq) * L2, e = Math.hypot(P.x - gx, P.y) || 1; g.tx = lim(P.x + (gx - P.x) / e * 4, -L2 + 1, L2 - 1); g.ty = P.y - P.y / e * 4; } } } }
      c.tx = P.x - verso(r.sq) * .5; c.ty = P.y; if (r.tipo !== 'centro') c.tv = 28; for (const g of S.gioc) muovi(S, g, dt); if (r.t <= 0) { c.x = c.tx; c.y = c.ty; c.f = c.dx = verso(r.sq); c.dy = 0; S.fase = 'gioco'; if (r.tipo === 'centro') ev(S, 'fischio'); prendi(S, c, 'ripresa'); P.x = r.x; P.y = r.y; S.batte = { tipo: r.tipo, sq: r.sq, chi: c.id, x: P.x, y: P.y, t: 0, dopo: r.tipo === 'centro' ? .35 : .7 + S.rnd() * .7 }; ev(S, 'batte', { g: c.id, tipo: r.tipo }); } return; }
    if (!S.batte) S.orologio -= dt; if (S.orologio <= 0) { S.orologio = 0; if (!(P.volo && P.volo.tipo === 'tiro')) { if (S.punti[0] !== S.punti[1] || S.oro) return fine(S); if (S.conRigori) { S.fase = 'fine'; return ev(S, 'rigori'); } S.oro = true; S.orologio = G.ORO; ev(S, 'oro'); return ripresa(S, 'centro', S.rnd() < .5 ? 0 : 1, 0, 0); } }
    // chi comandi: chi ha la palla, chi la riceve, altrimenti il più vicino (con un po' di inerzia perché non salti di continuo)
    if (!S.solo) { const c = S.gioc[S.mio]; if (P.dono !== null && P.dono < S.n) S.mio = P.dono; else if (P.volo && P.volo.sq === 0 && P.volo.tipo === 'passa') S.mio = P.volo.a; else if (!(S.bloccato > 0) && c.entra <= 0 && c.scivola <= 0) { const f = { x: P.x + P.vx * .25 - (possesso(S) ? 1.2 : 0), y: P.y + P.vy * .25 }, a = S.gioc.filter(g => g.sq === 0 && g.r && g.fermo <= 0).sort((a, b) => dist(a, f) - dist(b, f))[0]; if (a && a !== c && (dist(a, f) < dist(c, f) - 1.8 || !c.r || c.fermo > 0)) { S.prima = { id: c.id, t: 3.5 }; S.mio = a.id; ev(S, 'cambia', { g: a.id, auto: 1 }); } } S.scelta = S.cross = null; if (P.dono === S.mio) { const o = bersaglio(S, S.gioc[S.mio], inp.x, inp.y); if (o) { S.scelta = o.id; S.chiusa = margine(S, P, dove(o, S.gioc[S.mio]), 0, 14) < .1; } const x = inArea(S, S.gioc[S.mio], inp.x); S.cross = x ? x.id : null; } }
    obiettivi(S, dt); if (P.volo && P.volo.alto) testaCpu(S);
    for (const g of S.gioc) {
      const K = liv(S, g.sq), ha = P.dono === g.id, umano = !S.solo && g.id === S.mio, B = S.batte;
      if (B && ha) {      // chi batte sta fermo: puo' solo scegliere a chi passarla. Il giocatore ha qualche secondo, poi parte da sola
        g.vx = g.vy = 0; B.t += dt; P.x = B.x; P.y = B.y; P.h = B.tipo === 'laterale' ? 2.35 : 0; if (umano && Math.hypot(inp.x, inp.y) > .3) { if (Math.abs(inp.x) > .2) g.f = Math.sign(inp.x); } if (B.tipo === 'laterale') { g.x = B.x; g.y = B.y + Math.sign(B.y) * .15; } else { g.x = B.x - verso(g.sq) * .55; g.y = B.y; }
        if (umano ? B.t > G.BATTI : B.t > B.dopo && (B.tipo !== 'angolo' || B.t > 3 || S.gioc.filter(o => o.fisso && Math.hypot(o.tx - o.x, o.ty - o.y) < 1.8).length > (S.n > 3 ? 1 : 0))) { if (!batti(S, g)) { const o = bersaglio(S, g, verso(g.sq), 0); if (o) passa(S, g, o, true); } } continue;
      }
      if (ha) { g.tv = G.conPalla * K.vel; if (!umano) { g.pensa -= dt * (g.r && libero(S, g, g.sq) < 2.4 ? 2 : 1); if (g.pensa <= 0) { g.pensa = K.pensa * (.5 + S.rnd() * .7); pensa(S, g, K); if (P.dono !== g.id) continue; } if (g.r) { const [a, b] = guida(S, g); g.tx = g.x + a * 3; g.ty = g.y + b * 3; } } else if (!g.r && (g.tieni += dt) > 4) { const o = bersaglio(S, g, 1, 0); if (o && passa(S, g, o, true)) continue; } }
      if (umano) { const m = Math.min(1, Math.hypot(inp.x, inp.y)), v = P.volo, arriva = v && v.sq === 0 && v.tipo === 'passa' && v.a === g.id, sola = P.dono === null && !v && dist(g, P) < 5;
        if (arriva || sola && m < .3) { if (g.testa) { if (m > .3) { g.testa.mx = inp.x; g.testa.my = inp.y; } } else if (m > .3 && !(S.alVolo && S.alVolo.rovescia)) { const e = v && v.alto ? .5 : 1.2; g.tx += inp.x * e; g.ty += inp.y * e; } } else if (m > .05) { g.tx = g.x + inp.x * 4; g.ty = g.y + inp.y * 4; g.tv *= .35 + .65 * m; } else { g.tx = g.x; g.ty = g.y; } if (!g.r && !ha) { g.tx = lim(g.tx, -L2, -L2 + 5); g.ty = lim(g.ty, -4, 4); } }
      // scatto: il giocatore col tasto; il computer quando ha campo davanti, insegue o rientra
      { const E = S.energia[g.sq], M = G.SCATTO, sp = Math.hypot(g.tx - g.x, g.ty - g.y); let vuole = false; if (umano) vuole = !!inp.scatta && Math.hypot(inp.x, inp.y) > .3; else if (g.r && (g.sq === 1 || S.solo) && !S.batte) { const s = verso(g.sq); if (ha) vuole = E > (g.sc ? .15 : .55) && libero(S, { x: g.x + s * 3, y: g.y }, g.sq) > 2.6 && libero(S, g, g.sq) < 3.5; else if (g.id === S.preme && P.dono !== null) { const c = S.gioc[P.dono]; vuole = E > (g.sc ? .25 : .7) && dist(g, c) > 2.5 && (c.x - g.x) * s < 0; } else if (P.dono === null && !P.volo && !g.piano0) vuole = E > .4 && sp > 2; }
        g.sc = vuole && E > (g.sc ? .01 : M.minimo) && sp > .5 && g.fermo <= 0; if (g.sc) { g.tv *= ha ? M.palla : M.corsa; spendi(S, g.sq, M.costo * g.m.fiato * dt); } }
      if (!umano && g.r && g.id === S.preme && P.dono !== null && (g.sq === 1 || S.solo) && !S.batte && g.entra <= 0 && g.scivola <= 0 && g.fermo <= 0) { const c = S.gioc[P.dono], d = dist(g, P); if (c.r && c.sicuro <= 0 && d > 1.2 && d < 2.5 && S.rnd() < G.FALLI.scivolaCpu[S.livello] * dt * (S.n === 3 ? .5 : S.n === 4 ? .9 : 1.3)) { const n = d || 1; g.dx = (P.x + P.vx * .2 + c.vx * .22 - g.x) / n; g.dy = (P.y + c.vy * .22 - g.y) / n; const m = Math.hypot(g.dx, g.dy) || 1; g.dx /= m; g.dy /= m; g.scivola = .5; g.f = g.dx >= 0 ? 1 : -1; gesto(g, 'scivola', .95); ev(S, 'scivola', { g: g.id }); } }
      if (g.testa) { const c = incrocio(S); if (c) { g.tx = c.x; g.ty = c.y; g.tv = Math.max(g.tv, G.corsa); } }
      if (g.entra > 0) { g.tx = P.x; g.ty = P.y; g.tv = G.corsa * 1.45; } if (g.scivola > 0) { g.scivola -= dt; g.vx = g.dx * 11; g.vy = g.dy * 11; sposta(g, dt); if (g.scivola <= 0) g.fermo = .5; } else muovi(S, g, dt); tuffa(g, dt, S);
    }
    for (let i = 0; i < 2 * S.n; i++) for (let j = i + 1; j < 2 * S.n; j++) { const a = S.gioc[i], b = S.gioc[j], d = dist(a, b) || .01; if (d < .9 && !a.tuffo && !b.tuffo && a.scivola <= 0 && b.scivola <= 0) { const k = (.9 - d) / 2 / d, x = (a.x - b.x) * k, y = (a.y - b.y) * k; a.x += x; a.y += y; b.x -= x; b.y -= y; } }
    if (P.dono !== null) {
      const c = S.gioc[P.dono], k = Math.min(1, dt * 18), tocco = .62 + Math.max(0, Math.sin(c.strada * 2.4)) * .22 * Math.min(1, Math.hypot(c.vx, c.vy) / 4) + (c.sc ? .2 : 0); if (!S.batte) { P.x += (c.x + c.dx * tocco - P.x) * k; P.y += (c.y + c.dy * tocco + .05 - P.y) * k; P.h = 0; }
      if (S.batte) return; if (Math.abs(P.y) > W2 + .15 || Math.abs(P.x) > L2 + .15 && Math.abs(P.y) > G.PORTA) { c.sicuro = 0; S.ultimo = c.sq; P.dono = null; return fuori(S); } if (Math.abs(P.x) > L2) P.x = Math.sign(P.x) * L2;
      { const U = G.USCITA, k = S.gioc[(1 - c.sq) * S.n], s = verso(k.sq); if (c.r && c.sicuro <= .2 && k.cd <= 0 && !k.tuffo && L2 + P.x * s < G.AREA[0] + 1 && Math.abs(P.y) < G.AREA[1] && dist(k, P) < U.mani) { k.cd = U.ogni; if (S.rnd() < (k.sq === 0 && !S.solo ? U.tuoi : U.presa[S.livello])) { c.fermo = .5; c.cd = .8; gesto(c, 'sbanda', .4); S.stat[k.sq].parate++; prendi(S, k, 'uscita'); ev(S, 'parata', { g: k.id, presa: true, uscita: 1 }); return; } k.fermo = .35; c.sicuro = .25; ev(S, 'saltato', { g: k.id }); } }
      if (c.sicuro <= 0 && !(c.turbo > 0)) for (const o of S.gioc) { if (o.sq === c.sq || !o.r || o.fermo > 0) continue; const d = Math.min(dist(o, P), dist(o, c) + .15);
        if (o.scivola > 0) { if (d < 1.05) { const dietro = (c.x - o.x) * o.dx + (c.y - o.y) * o.dy > .2 && o.dx * c.dx + o.dy * c.dy > .35; if (dietro && dist(o, c) < dist(o, P) && S.pulito <= 0) return fallo(S, o, c); ev(S, 'contrasto', { g: o.id, su: c.id, forte: 1 }); c.fermo = .8; gesto(c, 'cade', .8); P.dono = null; S.ultimo = o.sq; P.vx = o.dx * 6; P.vy = o.dy * 6; P.vh = 2.5; c.nontocca = .8; o.nontocca = .15; break; } continue; }
        const mio = o.entra > 0; if (mio ? o.provato || d > 1.1 : o.cd > 0 || d > 1.05) continue; if (!mio && o.id === S.mio && !S.solo) continue; o.cd = .7; o.provato = true; let pr = mio ? G.LIVELLI[S.livello].tua : liv(S, o.sq).contrasto * (o.insegue && !S.solo ? 1.8 : 1); pr *= o.m.ruba * c.m.perde * (o.turbo > 0 ? 1.6 : 1); if ((c.x - o.x) * verso(c.sq) > .5) pr *= .7;      // da dietro è più difficile
        if (!mio) gesto(o, 'entra', .28); if (S.rnd() < pr) { ev(S, 'contrasto', { g: o.id, su: c.id }); c.fermo = .4; c.cd = .8; gesto(c, 'sbanda', .4); prendi(S, o, 'contrasto'); } else { o.fermo = mio ? .65 : .45; c.sicuro = .35; ev(S, 'saltato', { g: o.id }); } break; }
      return;
    }
    volo(S, dt);
  }
  function tuffa(g, dt, S) { const t = g.tuffo; if (!t) return; if (S && S.lento[g.sq] > 0) dt *= G.SPECIALE.furbo.freno; t.t += dt; if (t.t < .5) { const d = t.y - g.y, m = t.v * dt; g.y += Math.abs(d) < m ? d : Math.sign(d) * m; } else if (t.t > 1) g.tuffo = null; }
  function sposta(g, dt) { g.x = lim(g.x + g.vx * dt, -L2 - .8, L2 + .8); g.y = lim(g.y + g.vy * dt, -W2 - .6, W2 + .6); }
  function muovi(S, g, dt) {
    if (g.tuffo || g.fermo > 0) { const k = 1 - Math.min(1, 7 * dt); g.vx *= k; g.vy *= k; sposta(g, dt); return; }
    const dx = g.tx - g.x, dy = g.ty - g.y, d = Math.hypot(dx, dy), calmo = g.piano0 && g.id !== S.mio, v = d < (calmo ? (Math.hypot(g.vx, g.vy) < .6 ? .7 : .25) : .08) ? 0 : Math.min(g.tv * g.m.vel * (g.turbo > 0 ? G.SPECIALE.veloce.vel : 1) * (S.lento[g.sq] > 0 ? G.SPECIALE.furbo.freno : 1), d * (calmo ? 2.4 : 6)), k = Math.min(1, (calmo ? 5.5 : 10) * dt); g.vx += ((d ? dx / d * v : 0) - g.vx) * k; g.vy += ((d ? dy / d * v : 0) - g.vy) * k; sposta(g, dt); const sp = Math.hypot(g.vx, g.vy); g.strada += sp * dt;
    if (sp > .7) { const e = Math.min(1, dt * 14); g.dx += (g.vx / sp - g.dx) * e; g.dy += (g.vy / sp - g.dy) * e; const m = Math.hypot(g.dx, g.dy) || 1; g.dx /= m; g.dy /= m; if (g.vx * g.f < -1.5) g.f = -g.f; } else if (S.palla.dono !== g.id && Math.abs(S.palla.x - g.x) > 1.5) g.f = Math.sign(S.palla.x - g.x);
  }
  function volo(S, dt) {
    const P = S.palla, v = P.volo;
    if (v && v.tipo === 'tiro') { v.t += dt; const k = Math.min(1, v.t / v.T); P.x = v.ox + (v.x - v.ox) * k; P.y = v.oy + (v.y - v.oy) * k + Math.sin(Math.PI * k) * v.curva; P.h = v.oh + (v.h - v.oh) * k + Math.sin(Math.PI * k) * .3; const s = verso(v.sq), gk = S.gioc[(1 - v.sq) * S.n]; if (gk.piano && (gk.piano.t -= dt) <= 0) { gk.tuffo = { y: gk.piano.y, h: gk.piano.h, v: gk.piano.v, t: 0, da: gk.y }; gk.piano = null; ev(S, 'tuffo', { g: gk.id }); }
      for (const g of S.gioc) if (g.sq !== v.sq && g.r && g.fermo <= 0 && !v.visti[g.id] && P.h < 1.9 && dist(g, P) < .6) { v.visti[g.id] = 1; if (S.rnd() < .5) { S.ultimo = g.sq; libera(S, -s * (3 + S.rnd() * 4), S.gau() * 8, 4); gesto(g, 'sbanda', .3); return ev(S, 'murata', { g: g.id }); } }
      if (!v.gk && s * P.x >= s * gk.x - .2) { v.gk = 1; const dy = Math.abs(gk.y - P.y), r = (v.h > 1.9 ? .85 : 1.12) + gk.m.braccia; if (Math.abs(v.y) < G.PORTA + .25 && v.h < G.ALTA + .2 && dy < r) { S.stat[gk.sq].parate++; const presa = dy < .5 && !v.forte; ev(S, 'parata', { g: gk.id, presa }); S.ultimo = gk.sq; if (presa) return prendi(S, gk, 'parata'); gk.nontocca = .3; return libera(S, -s * (S.rnd() * 9 - 4), (Math.sign(P.y - gk.y) || 1) * (4 + S.rnd() * 5), 4); } }
      if (k >= 1) { const ay = Math.abs(P.y); if (Math.abs(ay - G.PORTA) < .14 && P.h < G.ALTA || ay < G.PORTA && Math.abs(P.h - G.ALTA) < .14) { ev(S, 'palo'); return libera(S, -s * (5 + S.rnd() * 5), -Math.sign(P.y) * 3 * S.rnd(), 3); } if (ay < G.PORTA && P.h < G.ALTA) { S.punti[v.sq]++; S.segna = v.sq; S.fase = 'gol'; S.attesa = 3; P.volo = null; P.vx = s * 9; P.vy = 0; P.vh = 0; S.batte = null; ev(S, 'gol', { sq: v.sq, g: v.da }); return; } ev(S, 'fuori', { tiro: 1 }); return ripresa(S, 'rinvio', 1 - v.sq, s * (L2 - 1.2), 0); } return; }
    if (v) v.t += dt; P.x += P.vx * dt; P.y += P.vy * dt; P.h += P.vh * dt; P.vh -= G.g * dt; if (v && v.alto && !v.fatta && P.vh < 0 && v.hc !== undefined && P.h <= v.hc) { if (v.hc < 1.55) v.fatta = true; else if (contesa(S)) return; } const terra = P.h <= 0; if (terra) { P.h = 0; P.vh = P.vh < -2 ? -P.vh * .45 : 0; const f = Math.exp(-(v && !v.alto ? .5 : 1.1) * dt); P.vx *= f; P.vy *= f; } if (v && v.t > v.T * 1.5 + .2) P.volo = null;
    let m = null, dm = 9; for (const g of S.gioc) { if (g.fermo > 0 || g.nontocca > 0 || g.tuffo || g.id === S.vietato || v && v.cross && !g.r && g.sq !== v.sq && !v.esce) continue; const d = dist(g, P), nem = v && g.sq !== v.sq; if (v && v.alto && v.t < v.T * .5) continue; const r = g.scivola > 0 ? 1.1 : g.id === v?.a ? .95 : nem ? v.cross ? 1.05 : .72 : .8, alt = g.id === v?.a ? 1.9 : 1.5; if (d < r && P.h < alt && d < dm) { if (nem && !v.alto) { if (v.visti[g.id]) continue; if (g.scivola <= 0 && S.rnd() < (v.da === undefined ? .2 : S.gioc[v.da].m.buca)) { v.visti[g.id] = 1; continue; } } dm = d; m = g; } }
    if (m) { if (v && m.sq !== v.sq) ev(S, 'intercetto', { g: m.id }); return prendi(S, m, v ? m.sq === v.sq ? 'passaggio' : 'intercetto' : 'libera'); } fuori(S);
  }
  function libera(S, vx, vy, vh) { S.vietato = null; for (const g of S.gioc) g.testa = null; Object.assign(S.palla, { volo: null, dono: null, vx, vy, vh }); }
  function fuori(S) { const P = S.palla; if (Math.abs(P.y) > W2 + .25) { ev(S, 'fuori'); return ripresa(S, 'laterale', 1 - S.ultimo, P.x, Math.sign(P.y) * W2); } if (Math.abs(P.x) > L2 + .25) { const dif = P.x > 0 ? 1 : 0; ev(S, 'fuori'); return S.ultimo === dif ? ripresa(S, 'angolo', 1 - dif, Math.sign(P.x) * (L2 - .3), (Math.sign(P.y) || 1) * (W2 - .3)) : ripresa(S, 'rinvio', dif, Math.sign(P.x) * (L2 - 1.2), 0); } }
  function fallo(S, o, c) {
    const s = verso(c.sq), P = S.palla, d = Math.hypot(s * L2 - c.x, c.y), area = c.x * s > L2 - G.AREA[0] && Math.abs(c.y) < G.AREA[1], tipo = area ? 'rigore' : d < G.FALLI.tiro && c.x * s > 3 ? 'punizione' : 'fallo'; S.pulito = G.FALLI.pausa; S.falli[o.sq]++; S.ultimo = c.sq; c.scivola = 0; gesto(c, 'cade', .9); ev(S, 'fallo', { g: o.id, su: c.id, tipo });
    if (tipo === 'fallo') return ripresa(S, 'punizione', c.sq, lim(c.x, -L2 + 2, L2 - 2), lim(c.y, -W2 + 1, W2 - 1));
    P.dono = null; P.volo = null; P.vx = P.vy = 0; S.scelta = null; S.alVolo = null; S.batte = null; S.fase = 'piazzato'; S.pz = { tipo, sq: c.sq, chi: c.id, x: c.x, y: c.y, dist: area ? 9 : lim(d, 11, G.FALLI.tiro), t: 1.1, chiesto: false };
  }
  // ognuno al suo posto per rigori e punizioni: chi calcia sul pallone, la barriera, gli altri fuori area pronti alla respinta
  function schiera(S, z) {
    const s = verso(z.sq); z.lato ||= Math.sign(z.y) || 1; if (z.tipo === 'rigore') { z.x = s * (L2 - 9); z.y = 0; } const chi = S.gioc[z.chi], uno = (g, x, y) => { Object.assign(g, { x: lim(x, -L2 + .4, L2 - .4), y: lim(y, -W2 + 1, W2 - 1), vx: 0, vy: 0, tuffo: null, piano: null, testa: null, gesto: null, fermo: 0, entra: 0, scivola: 0, scatto: 0, nontocca: 0, idea: null, lx: undefined }); g.f = Math.sign(S.palla.x - g.x) || s; };
    Object.assign(S.palla, { x: z.x, y: z.y, h: 0, vx: 0, vy: 0, vh: 0, volo: null, dono: null }); const mie = S.gioc.filter(g => g.sq === z.sq && g.r && g !== chi), sue = S.gioc.filter(g => g.sq !== z.sq && g.r), rig = z.tipo === 'rigore', fa = L2 - (rig ? 12.5 : G.AREA[0] + 1.6);
    uno(S.gioc[(1 - z.sq) * S.n], s * (L2 - .5), z.tipo === 'punizione' ? -z.lato * .4 : 0); uno(S.gioc[z.sq * S.n], -s * (L2 - 1.2), 0); uno(chi, z.x - s * 1.7, z.y - .2); chi.f = s;
    if (z.tipo === 'punizione') { const t = Math.max(4.6, z.dist * .42) / z.dist, ordine = [3, 1, 2]; z.muro = ordine.map(r => sue.find(g => g.r === r)).filter(Boolean); z.muro.forEach((g, i) => { uno(g, z.x + (s * L2 - z.x) * t, z.y * (1 - t) + z.lato * (.15 + i * .82)); g.f = -s; }); } else z.muro = [];
    sue.filter(g => !z.muro.includes(g)).forEach((g, i) => uno(g, s * (fa + (i & 1 ? -.6 : .4)), (rig ? [-6, 5, 9.5, -10] : [-z.lato * 4, -z.lato * 8, 0, 0])[i]));
    mie.sort((a, b) => b.x * s - a.x * s).forEach((g, i) => uno(g, s * (i === 2 ? fa - 10 : rig ? fa - 1.2 : L2 - 6.5), (rig ? [-3.6, 7.4, 0] : [-z.lato * 2, -z.lato * 7, 0])[i % 3]));
  }
  // esito deciso dalla visuale in prima persona (o dal caso, se nessuno la disegna): 'gol', 'parata', 'fuori', 'murata', 'palo'
  function esitoPiazzato(S, e, r) { const z = S.pz; if (!z) return; S.pz = null; S.stat[z.sq].tiri++; for (const g of S.gioc) { g.gesto = null; g.fermo = 0; } if (e === 'gol') { S.punti[z.sq]++; S.segna = z.sq; S.fase = 'gol'; S.attesa = 1.4; Object.assign(S.palla, { x: verso(z.sq) * (L2 + 1), y: r ? lim(r.y, -2.4, 2.4) : 0, h: 0, vx: 0, vy: 0, vh: 0 }); ev(S, 'gol', { sq: z.sq, g: z.chi, piazzato: 1 }); return; } if (e === 'parata') S.stat[1 - z.sq].parate++;
    // respinta (portiere, palo o barriera): la palla resta viva da dov'è finita, il gioco continua
    if (e !== 'fuori') { const s = verso(z.sq), gk = S.gioc[(1 - z.sq) * S.n]; r ||= { x: s * (L2 - 1), y: S.gau() * 2, h: .8, vx: -s * (4 + S.rnd() * 4), vy: S.gau() * 6, vh: 3 }; r.x = lim(r.x, -L2 + .5, L2 - .5); S.fase = 'gioco'; S.ultimo = e === 'palo' ? z.sq : 1 - z.sq; libera(S, r.vx, r.vy, r.vh); Object.assign(S.palla, { x: r.x, y: r.y, h: Math.max(.1, r.h) }); gk.nontocca = 1; for (const g of S.gioc) { if (g.r) g.tuffo = null; if (g.r && dist(g, S.palla) < 1.5) g.nontocca = .35; g.cd = .3; } return; }
    ripresa(S, 'rinvio', 1 - z.sq, verso(z.sq) * (L2 - 1.2), 0); }
  function fine(S) { S.fase = 'fine'; ev(S, 'fine'); }
  return { inArea, incrocio, cmdTesta, nuova, passo, passa, tiro, cmdPassa, cmdTira, cmdContrasta, cmdScivola, cmdCambia, cmdSpeciale, margine, dove, guida, libero, verso, possesso, bersaglio, ripresa, esitoPiazzato, schiera, fallo };
})();
if (typeof module !== 'undefined') module.exports = { Calcio, REGOLE };
