// Hockey 2 contro 2: regole, ghiaccio e computer. Nessun disegno qui dentro, così si prova anche senza schermo.
// Campo: x da -800 a 800 (la squadra 0 attacca sempre verso destra), z da 0 (vicino a chi guarda) a 440 (lontano).
const R = {
  lungo: 800, largo: 440, angolo: 120, porta: 80, centro: 220, linea: 752,      // porta: mezza larghezza; linea: dove sta il portiere
  durata: 120, attrito: .42, sponda: .82, raggio: 13, bastone: 50, presa: 46,
  carica: .65, tiro: 760, forza: 760, passaggio: 800,
  corpo: 76, largo_: 215,
  // allungo di bastone (tasto a destra senza disco): ruba il disco senza scontro; a vuoto si resta fermi un attimo
  allungo: { dura: .2, arriva: 125, attesa: 1.05, vuoto: .45 },
  spalla: { dura: .26, vel: 660, attesa: .85, tocco: 84 }, terra: .85, immune: 1.1,
  energia: .065,
  // sprint: una riserva di fiato per squadra, da 0 a 1, separata dalla barra della mossa speciale. Stessi consumi del calcio
  scatto: { libero: 1.3, disco: 1.2, costo: .34, minimo: .12, ricarica: .1, attesa: .7 },
  livelli: {
    facile:    { vel: .84, scatto: 0.25, pensa: .30, spalla: 6, mira: .45, portiere: { reazione: .36, vel: 185, tuffo: 230 }, mossa: .25, carica: [.15, .5] },
    medio:     { vel: .9, scatto: 0.5, pensa: .2, spalla: 4.2, mira: .7,  portiere: { reazione: .29, vel: 210, tuffo: 275 }, mossa: .55, carica: [.3, .8] },
    difficile: { vel: .95, scatto: 0.8, pensa: .14, spalla: 2.5, mira: .85, portiere: { reazione: .24, vel: 235, tuffo: 310 }, mossa: .9, carica: [.5, 1] },
  },
  amico: 'medio',      // il compagno e il tuo portiere giocano sempre a questo livello
};
// lama: quanto in fretta il pattino obbedisce (più alto = meno scivolata)
const TIPI = {
  dako:   { ruolo: 'forte',  vel: 360, lama: 3.8, peso: 1.55, tiro: 1.14, mossa: 'terremoto', stat: [2, 5, 5] },
  otto:   { ruolo: 'forte',  vel: 364, lama: 4, peso: 1.4, tiro: 1.12, mossa: 'terremoto', stat: [2, 5, 4] },
  argo:   { ruolo: 'forte',  vel: 356, lama: 3.6, peso: 1.7, tiro: 1.16, mossa: 'terremoto', stat: [2, 5, 5] },
  ares:   { ruolo: 'veloce', vel: 392, lama: 4.8, peso: 0.9, tiro: 0.95, mossa: 'scatto', stat: [5, 3, 2] },
  tiko:   { ruolo: 'veloce', vel: 396, lama: 5, peso: 0.8, tiro: 0.95, mossa: 'scatto', stat: [5, 3, 1] },
  oni:    { ruolo: 'veloce', vel: 386, lama: 4.5, peso: 1.05, tiro: 0.95, mossa: 'scatto', stat: [5, 3, 3] },
  milo:   { ruolo: 'furbo',  vel: 376, lama: 4.6, peso: 0.9, tiro: 1, mossa: 'gelo', stat: [3, 4, 2], mira: .85 },
  rio:    { ruolo: 'furbo',  vel: 376, lama: 4.6, peso: 0.9, tiro: 1, mossa: 'gelo', stat: [3, 4, 2], mira: .85 },
  bao:    { ruolo: 'furbo',  vel: 370, lama: 4.3, peso: 1.1, tiro: 1, mossa: 'gelo', stat: [3, 4, 3], mira: .85 },
  tara:   { ruolo: 'forte',  vel: 360, lama: 3.8, peso: 1.55, tiro: 1.14, mossa: 'terremoto', stat: [2, 5, 5] },
  kora:   { ruolo: 'forte',  vel: 364, lama: 4, peso: 1.4, tiro: 1.12, mossa: 'terremoto', stat: [2, 5, 4] },
  rosa:   { ruolo: 'forte',  vel: 356, lama: 3.6, peso: 1.7, tiro: 1.16, mossa: 'terremoto', stat: [2, 5, 5] },
  vega:   { ruolo: 'veloce', vel: 392, lama: 4.8, peso: 0.9, tiro: 0.95, mossa: 'scatto', stat: [5, 3, 2] },
  mia:    { ruolo: 'veloce', vel: 392, lama: 4.8, peso: 0.9, tiro: 0.95, mossa: 'scatto', stat: [5, 3, 2] },
  zuri:   { ruolo: 'veloce', vel: 386, lama: 4.5, peso: 1.05, tiro: 0.95, mossa: 'scatto', stat: [5, 3, 3] },
  luna:   { ruolo: 'furbo',  vel: 376, lama: 4.6, peso: 0.9, tiro: 1, mossa: 'gelo', stat: [3, 4, 2], mira: .85 },
  lulu:   { ruolo: 'furbo',  vel: 380, lama: 4.8, peso: 0.8, tiro: 1, mossa: 'gelo', stat: [3, 4, 1], mira: .85 },
  flora:  { ruolo: 'furbo',  vel: 370, lama: 4.3, peso: 1.1, tiro: 1, mossa: 'gelo', stat: [3, 4, 3], mira: .85 },
};
const COL_DISCO = ['fuoco', 'tripla'];      // mosse che si fanno solo col disco
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), caso = (a, b) => a + Math.random() * (b - a);
const versoDi = s => s ? -1 : 1;      // da che parte attacca la squadra

function nuovaPartita({ tipi = [['ares', 'argo'], ['vega', 'milo']], livello = 'facile', auto = false, durata = R.durata, poteri = [], capo = false } = {}) {
  const g = { livello, auto, tempo: durata, punti: [0, 0], fase: 'ingaggio', t: 0, oro: false, vincitore: null, eventi: [], energia: [.35, .35], fiato: [1, 1], riposo: [0, 0], ricarica: [1, 1], muro: [0, 0], grido: [0, 0], finti: [], onde: [], attivo: 0, cambio: 0, blocco: 0,
    disco: { x: 0, z: R.centro, vx: 0, vz: 0, y: 0, di: null, per: null, ultimo: null, libero: 0, fuoco: false },
    p: [], portieri: [0, 1].map(s => ({ sq: s, portiere: true, tipo: (s ? ['bao', 'rosa', 'otto'] : ['otto', 'rosa', 'bao']).find(k => !tipi[s].includes(k)), x: -versoDi(s) * R.linea, z: R.centro, vz: 0, para: 0, ha: 0, visto: 0, giu: 0 })),
    stat: [0, 1].map(() => ({ tiri: 0, parate: 0, spallate: 0, passaggi: 0 })) };
  tipi.forEach((l, s) => l.forEach((k, n) => g.p.push({ sq: s, n, tipo: k, T: { ...TIPI[k] }, x: 0, z: 0, vx: 0, vz: 0, f: versoDi(s), dx: versoDi(s), dz: 0, carica: null, nuovo: 0, allungo: 0, lento: 0, spalla: 0, pausa: 0, terra: 0, immune: 0, tiro: 0, contrasto: 0, passo: 0, pensa: 0, meta: null, attesa: 0, gelo: 0, sfaso: Math.random() * 9 })));
  for (const k of poteri) { const P = POTERI[k]; P.g?.(g); if (P.T) for (const p of g.p) if (!p.sq) P.T(p.T); }
  // il capo della finale: più veloce e quasi impossibile da spostare
  if (capo) for (const p of g.p) if (p.sq && p.tipo === 'oni') { p.capo = true; Object.assign(p.T, { vel: 372, lama: 3.6, peso: 2.5, alzata: .6 }); }
  ingaggio(g); return g;
}
const compagni = (g, s) => g.p.filter(p => p.sq === s), altro = (g, p) => g.p.find(q => q.sq === p.sq && q !== p), io = g => g.p[g.attivo];
const livelloDi = (g, s) => { const l = s || g.auto === 'pari' ? g.livello : g.mio || R.amico; return typeof l === 'string' ? R.livelli[l] : l; };
// una via di mezzo fra i tre livelli: t da 0 (facile) a 1 (difficile)
function difficolta(t) {
  const u = clamp(t, 0, 1) * 2, a = R.livelli[u < 1 ? 'facile' : 'medio'], b = R.livelli[u < 1 ? 'medio' : 'difficile'], f = u < 1 ? u : u - 1;
  const m = (x, y) => typeof x === 'number' ? x + (y - x) * f : Array.isArray(x) ? x.map((v, i) => m(v, y[i])) : Object.fromEntries(Object.keys(x).map(k => [k, m(x[k], y[k])])); return m(a, b);
}
// poteri della coppa: cambiano i numeri della tua squadra per tutta la coppa
const POTERI = {
  razzi:    { nome: 'Rocket skates', dice: 'You skate faster.',               T: T => { T.vel *= 1.08; } },
  lame:     { nome: 'Sharp blades',  dice: 'You slide less when you turn.',   T: T => { T.lama *= 1.35; } },
  cannone:  { nome: 'Cannon stick',  dice: 'Your shots are faster.',          T: T => { T.tiro *= 1.14; } },
  roccia:   { nome: 'Iron shoulder', dice: 'Your checks hit harder.',         T: T => { T.peso *= 1.45; } },
  batteria: { nome: 'Battery',       dice: 'Your yellow bar fills up faster.', g: g => { g.ricarica[0] = 1.7; } },
  guantoni: { nome: 'Big gloves',    dice: 'Your goalie reacts sooner.',       g: g => { const m = structuredClone(R.livelli[R.amico]); m.portiere.reazione *= .75; m.portiere.tuffo *= 1.12; g.mio = m; } },
  calamita: { nome: 'Magnet',        dice: 'You catch the puck from farther away.', T: T => { T.presa = 18; } },
  scorza:   { nome: 'Tough skin',    dice: 'You get up faster after a check.', T: T => { T.alzata = .55; } },
};
function dice(g, tipo, o = {}) { g.eventi.push({ tipo, ...o }); }

function ingaggio(g) {
  g.fase = 'ingaggio'; g.t = 0; g.muro = [0, 0]; g.grido = [0, 0]; g.finti = []; g.onde = [];
  Object.assign(g.disco, { x: 0, z: R.centro, vx: 0, vz: 0, y: 0, di: null, per: null, ultimo: null, libero: 0, fuoco: false });
  for (const p of g.p) { const L = versoDi(p.sq); Object.assign(p, { x: -L * (p.n ? 330 : 74), z: p.n ? (p.sq ? 300 : 140) : R.centro - 2, vx: 0, vz: 0, f: L, dx: L, dz: 0, carica: null, spalla: 0, pausa: 0, terra: 0, immune: 0, tiro: 0, contrasto: 0, pensa: 0, meta: null, gelo: 0, allungo: 0, lento: 0 }); }
  for (const k of g.portieri) Object.assign(k, { z: R.centro, para: 0, ha: 0, visto: 0, giu: 0 });
  g.attivo = 0;
}

// --- sponde: rettangolo con gli angoli tondi. Restituisce quanto forte ha picchiato
function sponda(o, r, rimbalzo, bocca) {
  let nx = 0, nz = 0; const lx = R.lungo - r, A = R.angolo;
  const ax = Math.abs(o.x), sx = Math.sign(o.x) || 1, cz = R.largo / 2, bz = o.z - cz, sz = Math.sign(bz) || 1, az = Math.abs(bz);
  if (ax > R.lungo - A && az > cz - A) {      // angolo
    const ex = ax - (R.lungo - A), ez = az - (cz - A), d = Math.hypot(ex, ez), m = A - r;
    if (d > m) { nx = -sx * ex / d; nz = -sz * ez / d; o.x += nx * (d - m); o.z += nz * (d - m); }
  } else {
    if (ax > lx && !(bocca && az < R.porta - 4)) { o.x = sx * lx; nx = -sx; }
    if (az > cz - r) { o.z = cz + sz * (cz - r); nz = -sz; }
  }
  if (!nx && !nz) return 0;
  const n = Math.hypot(nx, nz); nx /= n; nz /= n; const v = o.vx * nx + o.vz * nz; if (v >= 0) return 0;
  o.vx -= (1 + rimbalzo) * v * nx; o.vz -= (1 + rimbalzo) * v * nz; return -v;
}

// --- azioni, uguali per chi gioca e per il computer
function lascia(g, p, vx, vz) { const d = g.disco; Object.assign(d, { di: null, vx, vz, ultimo: p, libero: .16, per: null, fuoco: false, tripla: false }); p.pausa = Math.max(p.pausa, .3); }
function tira(g, p, forza, mira = 0) {
  const d = g.disco; if (d.di !== p) return; const L = versoDi(p.sq), k = g.portieri[1 - p.sq], gx = L * R.lungo;
  const lato = Math.abs(mira) > .3 ? Math.sign(mira) : k.z > R.centro ? -1 : 1, D = Math.hypot(gx - d.x, R.centro - d.z);
  const sbaglio = (8 + D * .035) * (p.T.mira || 1) * (g.auto || p.sq || p !== io(g) ? 2.1 - livelloDi(g, p.sq).mira : 1);
  const z = R.centro + lato * (R.porta - 20) + caso(-sbaglio, sbaglio), v = (R.tiro + R.forza * forza) * p.T.tiro, a = Math.atan2(z - d.z, gx - d.x);
  lascia(g, p, Math.cos(a) * v, Math.sin(a) * v); d.vy = 90 + 150 * forza; p.tiro = .32; p.gesto = 'tiro'; p.carica = null; p.f = L; g.stat[p.sq].tiri++;
  dice(g, 'tiro', { p, forza, x: d.x, z: d.z });
}
// strada del passaggio: diretta, oppure di rimbalzo contro la sponda quando lo sceglie chi gioca
function rotta(g, p, sponda) {
  const d = g.disco, q = altro(g, p);
  const punta = (x, z) => Math.hypot(x - d.x, z - d.z), T = punta(q.x, q.z) / R.passaggio, qx = clamp(q.x + q.vx * T * .8, -730, 730), qz = clamp(q.z + q.vz * T * .8, 25, R.largo - 25);
  const libera = (x, z) => ingombro(g, p.sq, d, x, z); let tx = qx, tz = qz, sp = false, bx = 0, bz = 0, meglio = -1;
  // fra le due sponde vince quella più libera; vicino agli angoli il rimbalzo non torna, quindi si evitano. Il disco rimbalzando perde velocità di traverso (R.sponda): si mira tenendone conto
  if (sponda) for (const Z of [R.raggio, R.largo - R.raggio]) {
    const prima = Math.abs(Z - d.z), dopo = Math.abs(Z - qz) / R.sponda, X = clamp(q.x + q.vx * Math.hypot(q.x - d.x, prima + dopo) / R.passaggio * .8, -730, 730), mx = d.x + (X - d.x) * prima / (prima + dopo || 1);
    const l = Math.min(libera(mx, Z), ingombro(g, p.sq, { x: mx, z: Z }, X, qz)); if (l > meglio && Math.abs(mx) < R.lungo - R.angolo) { meglio = l; tx = mx; tz = Z + (Z > R.centro ? 1 : -1) * .01; sp = true; bx = mx; bz = Z; }
  }
  return { q, tx, tz, sp, mx: bx, mz: bz };
}
function passa(g, p, sponda) {
  const d = g.disco; if (d.di !== p) return; const { q, tx, tz, sp } = rotta(g, p, sponda); p.carica = null;
  const a = Math.atan2(tz - d.z, tx - d.x), v = R.passaggio * (sp ? 1.35 : 1);
  lascia(g, p, Math.cos(a) * v, Math.sin(a) * v); d.per = q; d.rimbalza = sp; d.vy = 0; p.tiro = .28; p.gesto = sp ? 'sponda' : 'passa'; if (Math.abs(q.x - p.x) > 20) p.f = Math.sign(q.x - p.x);
  dice(g, 'passa', { p, q, sponda: sp });
}
// distanza minima degli avversari dalla linea
function ingombro(g, sq, a, x, z) { let m = 999; const L = Math.hypot(x - a.x, z - a.z) || 1; for (const o of g.p) if (o.sq !== sq && o.terra <= 0) { const u = clamp(((o.x - a.x) * (x - a.x) + (o.z - a.z) * (z - a.z)) / L / L, 0, 1); if (u > .04) m = Math.min(m, Math.hypot(a.x + (x - a.x) * u - o.x, a.z + (z - a.z) * u - o.z)); } return m; }
function spallata(g, p, x, z) {
  if (p.pausa > 0 || p.terra > 0 || p.spalla > 0 || g.disco.di === p) return;
  // se c'è un avversario vicino la spallata va verso di lui: conta la scelta del momento, non il millimetro
  const c = g.p.filter(o => o.sq !== p.sq && o.terra <= 0 && dist(o, p) < 190).sort((a, b) => dist(a, p) - (g.disco.di === a ? 70 : 0) - dist(b, p) + (g.disco.di === b ? 70 : 0))[0];
  if (c) { x = c.x + c.vx * .12 - p.x; z = c.z + c.vz * .12 - p.z; } const n = Math.hypot(x, z); if (n < .1) { x = p.dx; z = p.dz; } else { x /= n; z /= n; }
  p.spalla = R.spalla.dura; p.pausa = R.spalla.attesa; p.dx = x; p.dz = z; if (Math.abs(x) > .2) p.f = Math.sign(x); p.vx = x * R.spalla.vel; p.vz = z * R.spalla.vel; p.preso = false;
  dice(g, 'spallata', { p });
}
function allunga(g, p) {
  if (p.pausa > 0 || p.terra > 0 || p.spalla > 0 || g.disco.di === p) return; const d = g.disco;
  p.gesto = 'allungo'; p.allungo = R.allungo.dura; p.pausa = R.allungo.attesa; p.tiro = R.allungo.dura + .08; if (Math.abs(d.x - p.x) > 12) p.f = Math.sign(d.x - p.x); dice(g, 'allungo', { p });
}
// finché il bastone è teso: se arriva al disco lo prende
function bastone(g, dt) {
  const d = g.disco; for (const p of g.p) if (p.allungo > 0) {
    const c = d.di; p.allungo -= dt; if (p.terra > 0 || c === p) { p.allungo = 0; continue; }
    if (!(c && (c.portiere || c.sq === p.sq)) && !d.fuoco && dist(p, d) < R.allungo.arriva) { if (c) { c.carica = null; c.pausa = .5; } d.per = null; prendi(g, p); p.allungo = 0; p.pausa = 0; p.tiro = 0; if (c) dice(g, 'ruba', { p, c }); }
    else if (p.allungo <= 0) { p.allungo = 0; p.lento = R.allungo.vuoto; }
  }
}
function abbatti(g, o, x, z, tempo = R.terra) {
  if (o.immune > 0 || o.terra > 0 || g.grido[o.sq] > 0) return false;
  tempo *= o.T.alzata || 1; o.terra = tempo; o.immune = tempo + R.immune; o.vx = x; o.vz = z; o.carica = null; o.spalla = 0; if (Math.abs(x) > 40) o.f = -Math.sign(x);
  if (g.disco.di === o) { lascia(g, o, x * .7 + caso(-60, 60), z * .7 + caso(-140, 140)); g.disco.libero = .1; } return true;
}
function mossa(g, p) {
  if (g.energia[p.sq] < 1 || p.terra > 0 || g.fase !== 'gioco') return false; const d = g.disco, L = versoDi(p.sq), m = p.T.mossa;
  if (m === 'fuoco') { if (d.di !== p) return false; tira(g, p, 1, p.mira || 0); const v = Math.hypot(d.vx, d.vz); d.vx *= 1750 / v; d.vz *= 1750 / v; d.fuoco = true; }
  if (m === 'terremoto') { g.onde.push({ x: p.x, z: p.z, t: 0 }); for (const o of g.p) if (o.sq !== p.sq && dist(o, p) < 270) { const D = dist(o, p) || 1; abbatti(g, o, (o.x - p.x) / D * 330, (o.z - p.z) / D * 330, 1.25); } }
  if (m === 'muro') g.muro[p.sq] = 4;
  if (m === 'tripla') { if (d.di !== p) return false; tira(g, p, .6, p.mira || 0); d.tripla = true; const a = Math.atan2(d.vz, d.vx), v = Math.hypot(d.vx, d.vz); g.finti = [-.17, .17].map(q => ({ x: d.x, z: d.z, vx: Math.cos(a + q) * v, vz: Math.sin(a + q) * v })); }
  if (m === 'grido') g.grido[p.sq] = 5;
  if (m === 'gelo') { let n = 0; for (const o of g.p) if (o.sq !== p.sq && dist(o, p) < 360) { o.gelo = 2; o.spalla = 0; n++; } if (!n) return false; }
  if (m === 'lingua') {
    const c = d.di; if (c === p || c && (c.portiere || c.sq === p.sq) || dist(d, p) > 380 || g.portieri.some(k => k.ha > 0)) return false; const da = { x: d.x, z: d.z };
    if (c) { c.pausa = .6; c.carica = null; } Object.assign(d, { di: null, per: null, ultimo: c || d.ultimo }); if (Math.abs(da.x - p.x) > 20) p.f = Math.sign(da.x - p.x); prendi(g, p); p.lingua = { ...da, t: .28 }; g.energia[p.sq] = 0; dice(g, 'mossa', { p, m, da }); return true;
  }
  if (m === 'scatto') {
    p.magia = .33;
    const da = { x: p.x, z: p.z }; p.x += p.dx * 270; p.z += p.dz * 270; sponda(p, 32, 0); p.vx = p.dx * p.T.vel * 1.15; p.vz = p.dz * p.T.vel * 1.15;
    if (d.di !== p) { const c = d.di, u = clamp(((d.x - da.x) * p.dx + (d.z - da.z) * p.dz), 0, 270); if (Math.hypot(da.x + p.dx * u - d.x, da.z + p.dz * u - d.z) < 70 && !g.portieri.some(k => k.ha > 0)) { if (c) c.pausa = .5; prendi(g, p); } }
    dice(g, 'mossa', { p, m, da }); g.energia[p.sq] = 0; return true;
  }
  g.energia[p.sq] = 0; p.magia = .55; dice(g, 'mossa', { p, m }); return true;
}
function prendi(g, p) {
  const d = g.disco, da = d.ultimo; if (d.per === p && da && da !== p) { g.stat[p.sq].passaggi++; g.energia[p.sq] = Math.min(1, g.energia[p.sq] + .1); }
  const volo = d.per === p; Object.assign(d, { di: p, vx: 0, vz: 0, y: 0, vy: 0, per: null, fuoco: false, tripla: false, ultimo: p }); g.finti = []; p.contrasto = 0; p.alVolo = volo ? .5 : 0; p.nuovo = volo ? 0 : .22; p.voglia = false; dice(g, 'prende', { p, volo });
}

// --- un passo di gioco. inp: { x, z, tieni, preme, passa, sponda, scatta, mossa }
function passo(g, inp, dt) {
  g.t += dt; const d = g.disco;
  if (g.fase === 'ingaggio') { if (g.t > 1.25) { g.fase = 'gioco'; g.t = 0; d.vz = caso(-50, 50); dice(g, 'via'); } return; }
  if (g.fase === 'gol') { muoviTutti(g, dt, true); moto(g, dt); if (g.t > 2.6) { if (g.vincitore !== null) { g.fase = 'fine'; g.t = 0; } else ingaggio(g); } return; }
  if (g.fase === 'fine') { muoviTutti(g, dt, true); return; }
  g.tempo -= dt;
  if (g.tempo <= 0 && !g.oro) { if (g.punti[0] !== g.punti[1]) { g.vincitore = g.punti[0] > g.punti[1] ? 0 : 1; g.fase = 'fine'; g.t = 0; g.tempo = 0; dice(g, 'fine'); return; } g.oro = true; dice(g, 'oro'); }
  for (const s of [0, 1]) { g.energia[s] = Math.min(1, g.energia[s] + R.energia * g.ricarica[s] * dt); if (g.riposo[s] > 0) g.riposo[s] -= dt; else g.fiato[s] = Math.min(1, g.fiato[s] + R.scatto.ricarica * dt); g.muro[s] = Math.max(0, g.muro[s] - dt); g.grido[s] = Math.max(0, g.grido[s] - dt); }
  g.finti = g.finti.filter(f => { f.x += f.vx * dt; f.z += f.vz * dt; return Math.abs(f.x) < R.lungo - 20 && f.z > 8 && f.z < R.largo - 8; });
  g.onde = g.onde.filter(o => (o.t += dt) < .5);
  if (!g.auto) { controllo(g, inp, dt); comanda(g, io(g), inp, dt); }
  for (const p of g.p) if (g.auto || p !== io(g)) computer(g, p, dt);
  muoviTutti(g, dt); contatti(g, dt); moto(g, dt); bastone(g, dt); for (const k of g.portieri) portiere(g, k, dt); contese(g, dt);
}
// Chi comandi: sempre chi ha il disco o chi lo sta per ricevere; altrimenti il più vicino, senza cambiare di continuo
function controllo(g, inp, dt) {
  const d = g.disco; g.cambio += dt; g.blocco = Math.max(0, g.blocco - dt); const tuo = d.di && d.di.sq === 0 && !d.di.portiere ? d.di : d.per && d.per.sq === 0 ? d.per : null; let n = g.attivo;
  if (tuo) n = g.p.indexOf(tuo);
  else {
    const p = io(g), q = altro(g, p);
    if (inp.passa && !(d.di === null && dist(p, d) < 90)) { n = g.p.indexOf(q); g.blocco = 1.3; }
    else if (g.blocco <= 0 && g.cambio > .55 && p.spalla <= 0) { const bersaglio = { x: d.x + (d.vx || 0) * .25, z: d.z + (d.vz || 0) * .25 }; if (dist(q, bersaglio) + (q.terra > 0 ? 300 : 0) + 100 < dist(p, bersaglio) + (p.terra > 0 ? 300 : 0)) n = g.p.indexOf(q); }
  }
  if (n !== g.attivo) { g.p[g.attivo].carica = null; g.attivo = n; g.cambio = 0; dice(g, 'cambio', { p: g.p[n] }); }
}
function comanda(g, p, inp, dt) {
  const d = g.disco, n = Math.hypot(inp.x, inp.z); p.vai = n > .12 ? { x: inp.x / Math.max(1, n), z: inp.z / Math.max(1, n) } : null; p.mira = inp.z; p.vuole = !!inp.scatta && n > .3; if (p.terra > 0) return;
  if (d.di === p) {
    // chi ha appena rubato il disco può avere ancora il dito su Spallata: per un attimo un colpetto non vale come tiro, tenere premuto sì
    if (inp.preme) p.voglia = true; else if (!inp.tieni) p.voglia = false;
    if (p.carica === null && !p.nuovo && (inp.preme || inp.tieni && (p.voglia || p.alVolo))) p.carica = p.alVolo || (inp.preme ? 0 : .3);
    if (p.carica !== null && (inp.tieni || inp.preme)) { p.carica = Math.min(1, p.carica + dt / R.carica); }
    else if (p.carica !== null) tira(g, p, p.carica, inp.z);
    if (d.di === p && (inp.passa || inp.sponda)) passa(g, p, !inp.passa);
  } else { p.carica = null; if (inp.preme && d.per !== p) spallata(g, p, inp.x, inp.z); else if (inp.sponda && d.per !== p) allunga(g, p); }
  if (inp.mossa) if (!mossa(g, p)) dice(g, 'niente', { p, manca: g.energia[p.sq] < 1 });
}

// --- pattinata: il corpo insegue la direzione, quindi curva scivolando
function muoviTutti(g, dt, festa) {
  for (const p of g.p) {
    for (const k of ['pausa', 'immune', 'tiro', 'attesa', 'gelo', 'nuovo', 'lento', 'magia', 'svolta']) p[k] = Math.max(0, p[k] - dt);
    if (festa) { p.vx *= Math.exp(-dt * 1.6); p.vz *= Math.exp(-dt * 1.6); p.spalla = 0; p.carica = null; }
    else if (p.terra > 0) { p.vx *= Math.exp(-dt * 2.3); p.vz *= Math.exp(-dt * 2.3); }
    else if (p.spalla > 0) { p.spalla -= dt; if (p.spalla <= 0) { p.vx *= .5; p.vz *= .5; } }
    else {
      const v = p.vai, F = R.scatto; p.scatta = !!(p.vuole && v && p.carica === null && !(p.gelo > 0) && g.fase === 'gioco' && g.fiato[p.sq] > (p.scatta ? .01 : F.minimo)); if (p.scatta) { g.fiato[p.sq] = Math.max(0, g.fiato[p.sq] - F.costo * dt); g.riposo[p.sq] = F.attesa; }
      const m = p.T.vel * (p.scatta ? g.disco.di === p ? F.disco : F.libero : 1) * (p.sq || g.auto === 'pari' ? livelloDi(g, p.sq).vel : 1) * (p.carica !== null ? .6 : 1) * (p.gelo > 0 ? .42 : 1) * (p.lento > 0 ? .45 : 1) * (g.grido[p.sq] > 0 ? 1.1 : 1) * (g.disco.di === p ? .93 : 1), e = 1 - Math.exp(-dt * (v ? p.T.lama * (p.gelo > 0 ? .5 : 1) : 1.5));
      const vecchia = Math.hypot(p.vx, p.vz);
      if (v && vecchia > 210 && (p.vx * v.x + p.vz * v.z) < -.25 * vecchia && !p.frena) { p.frena = .35; p.svolta = .34; dice(g, 'frena', { p }); }
      p.vx += ((v ? v.x * m : 0) - p.vx) * e; p.vz += ((v ? v.z * m : 0) - p.vz) * e;
      if (v) { p.dx = v.x; p.dz = v.z; const n = Math.hypot(v.x, v.z) || 1; p.dx /= n; p.dz /= n; if (Math.abs(v.x) > .25) p.f = Math.sign(v.x); }
    }
    p.frena = Math.max(0, (p.frena || 0) - dt); p.terra = Math.max(0, p.terra - dt); p.x += p.vx * dt; p.z += p.vz * dt; p.passo += Math.hypot(p.vx, p.vz) * dt;
    const b = sponda(p, 30, .25); if (b > 260) dice(g, 'sponda', { x: p.x, z: p.z, forza: b, corpo: true });
    for (const k of g.portieri) { const D = dist(p, k); if (D < 70) { p.x += (p.x - k.x) / (D || 1) * (70 - D); p.z += (p.z - k.z) / (D || 1) * (70 - D); } }
  }
}
function contatti(g, dt) {
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
    const a = g.p[i], b = g.p[j], D = dist(a, b) || 1;
    if (a.sq !== b.sq) for (const [p, o] of [[a, b], [b, a]]) if (p.spalla > 0 && !p.preso && D < R.spalla.tocco && o.terra <= 0) {
      p.preso = true; const aveva = g.disco.di === o, f = clamp(p.T.peso / o.T.peso, .55, 1.6);
      if (abbatti(g, o, p.dx * 420 * f, p.dz * 420 * f, R.terra * (.75 + f * .25))) { g.stat[p.sq].spallate++; g.energia[p.sq] = Math.min(1, g.energia[p.sq] + .18); p.vx *= .35; p.vz *= .35; p.spalla = 0; p.pausa = .25; dice(g, 'botta', { p, o, aveva }); }
    }
    if (D < R.corpo && a.terra <= 0 && b.terra <= 0) { const m = (R.corpo - D) / 2 / D, t = a.T.peso + b.T.peso, x = (b.x - a.x) * m * 2, z = (b.z - a.z) * m * 2; a.x -= x * b.T.peso / t; a.z -= z * b.T.peso / t; b.x += x * a.T.peso / t; b.z += z * a.T.peso / t; }
  }
}
function moto(g, dt) {
  const d = g.disco; d.libero = Math.max(0, d.libero - dt); const c = d.di;
  if (c && !c.portiere) {      // sul bastone, davanti ai pattini
    const m = R.bastone * (c.carica !== null ? .55 : 1), tx = c.x + c.f * m + c.dx * 6, tz = c.z - 6 + c.dz * 26, e = 1 - Math.exp(-dt * 26); d.x += (tx - d.x) * e; d.z += (tz - d.z) * e; d.vx = c.vx; d.vz = c.vz; d.y = 0;
    d.x = clamp(d.x, -R.lungo + R.raggio, R.lungo - R.raggio); d.z = clamp(d.z, R.raggio, R.largo - R.raggio); return;
  }
  if (c) return;
  const v = Math.exp(-R.attrito * dt); d.vx *= v; d.vz *= v; const px = d.x; d.x += d.vx * dt; d.z += d.vz * dt;
  if (d.y > 0 || d.vy > 0) { d.y += d.vy * dt; d.vy -= 700 * dt; if (d.y <= 0) { d.y = 0; d.vy = 0; } }
  if (g.fase !== 'gioco') { if (Math.abs(d.x) > R.lungo + 44) { d.x = Math.sign(d.x) * (R.lungo + 44); d.vx *= -.12; d.vz *= .3; } if (Math.abs(d.x) > R.lungo) d.z = clamp(d.z, R.centro - R.porta + 14, R.centro + R.porta - 14); else sponda(d, R.raggio, .5, true); return; }
  for (const s of [0, 1]) { const m = -versoDi(s) * 700; if (g.muro[s] > 0 && Math.abs(d.z - R.centro) < R.porta + 40 && (px - m) * (d.x - m) <= 0 && d.vx * versoDi(s) < 0) { d.x = m + versoDi(s) * 6; d.vx *= -.75; d.per = null; d.fuoco = false; dice(g, 'murato', { x: m, z: d.z, sq: s }); } }
  // palo
  if (Math.abs(d.x) > R.lungo - R.raggio && Math.abs(Math.abs(d.z - R.centro) - R.porta) < 9 && d.vx * d.x > 0 && Math.abs(d.vx) > 200) { d.vx *= -.6; d.vz += caso(-160, 160); d.x = Math.sign(d.x) * (R.lungo - R.raggio - 1); d.fuoco = false; dice(g, 'palo', { x: d.x, z: d.z }); }
  if (Math.abs(d.x) > R.lungo + 8) return gol(g, d.x > 0 ? 0 : 1);
  const b = sponda(d, R.raggio, R.sponda, true); if (b > 120) { d.fuoco = false; dice(g, 'sponda', { x: d.x, z: d.z, forza: b }); }
}
function gol(g, s) {
  g.punti[s]++; g.fase = 'gol'; g.t = 0; const u = g.disco.ultimo; const autogol = u && u.sq !== s; g.segna = autogol ? g.p.find(p => p.sq === s) : u; g.chi = s; g.disco.per = null;
  if (g.oro || g.tempo <= 0) g.vincitore = s; dice(g, 'gol', { sq: s, p: g.segna, x: g.disco.x, z: g.disco.z, fuoco: g.disco.fuoco });
}
// chi raccoglie il disco e chi lo ruba da vicino
function contese(g, dt) {
  const d = g.disco; if (g.fase !== 'gioco') return;
  if (d.di && !d.di.portiere) {
    const c = d.di; let vicino = false;
    for (const o of g.p) if (o.sq !== c.sq && o.terra <= 0 && dist(o, d) < 40) { vicino = true; c.contrasto += dt * (o.T.peso / c.T.peso * .5 + .5); if (c.contrasto > .42) { lascia(g, c, caso(-1, 1) * 200 - c.vx * .3, caso(-1, 1) * 260); d.libero = .08; c.pausa = .4; dice(g, 'ruba', { p: o, c }); return; } }
    if (!vicino) c.contrasto = Math.max(0, c.contrasto - dt); return;
  }
  if (d.di || d.libero > 0) return; const v = Math.hypot(d.vx, d.vz); let meglio = null, D = 1e9;
  for (const p of g.p) {
    if (p.terra > 0 || p === d.ultimo && p.pausa > .02 && v > 120) continue;
    const suo = d.per === p, m = p.T.presa || 0, r = suo ? R.presa + 16 : d.per && d.rimbalza ? (v > 900 ? 0 : 22) :      // di sponda è più difficile da intercettare: è il motivo per sceglierla
       v > 900 ? 0 : v > 620 ? 27 + m * .4 : R.presa + m, k = Math.min(Math.hypot(p.x + p.f * 22 - d.x, p.z - d.z), dist(p, d) + 6); if (k < r && k < D) { D = k; meglio = p; }
  }
  if (meglio) prendi(g, meglio);
}

// --- portiere: segue il disco, reagisce con un attimo di ritardo, si allunga
function portiere(g, k, dt) {
  const d = g.disco, L = versoDi(k.sq), P = livelloDi(g, k.sq).portiere; k.para = Math.max(0, k.para - dt); k.giu = Math.max(0, k.giu - dt);
  if (k.ha > 0) { k.ha -= dt; d.x = k.x + L * 34; d.z = k.z - 8; if (k.ha <= 0) { const q = compagni(g, k.sq).sort((a, b) => ingombro(g, k.sq, k, b.x, b.z) - ingombro(g, k.sq, k, a.x, a.z))[0], a = Math.atan2(q.z - d.z, q.x - d.x); Object.assign(d, { di: null, vx: Math.cos(a) * 760, vz: Math.sin(a) * 760, per: q, ultimo: k, libero: .1 }); k.para = .35; k.gesto = 'lancia'; dice(g, 'rilancio', { k }); } return; }
  if (d.di === k) d.di = null;
  const arriva = !d.di && d.vx * -L > 420, tempo = arriva ? (k.x - d.x) / d.vx : 9, qui = d.z + d.vz * tempo, inPorta = arriva && tempo > -.02 && Math.abs(qui - R.centro) < R.porta + 34;
  let meta, vel = P.vel;
  if (inPorta) { k.visto += dt * (d.fuoco ? .8 : d.tripla ? .8 : 1); if (k.visto > P.reazione) { meta = clamp(qui, R.centro - R.porta, R.centro + R.porta); vel = P.tuffo; } }
  else k.visto = 0;
  if (meta === undefined) { const u = clamp((d.x - k.x) * L / 500, .12, 1); meta = R.centro + clamp((d.z - R.centro) * (.42 - .22 * u), -48, 48); if (inPorta) vel *= .3; }
  if (k.giu > 0) vel = 0;
  const m = clamp(meta - k.z, -vel * dt, vel * dt); k.z += m; k.vz = m / dt;
  // parata
  const px = d.x - d.vx * dt, piano = k.x + L * 14;
  if (!d.di && d.vx * -L > 0 && (px - piano) * L >= 0 && (d.x - piano) * L <= 0 || !d.di && Math.hypot(d.x - k.x, d.z - k.z) < 30) {
    const dz = Math.abs(d.z - k.z), forte = Math.hypot(d.vx, d.vz);
    if (dz < (d.fuoco ? 27 : d.tripla ? 32 : 35)) {
      if (d.ultimo && d.ultimo.sq !== k.sq && forte > 500) { g.stat[k.sq].parate++; g.energia[d.ultimo.sq] = Math.min(1, g.energia[d.ultimo.sq] + .08); }
      k.para = .4; k.lato = d.z > k.z ? 1 : -1; k.gesto = Math.abs(k.vz) > 120 ? 'tuffo' : dz > 12 ? 'alta' : 'bassa'; const blocca = forte < 780 || dz < 9 && !d.fuoco; d.fuoco = d.tripla = false; d.per = null; d.ultimo = k; g.finti = [];
      if (blocca) { d.di = k; d.vx = d.vz = 0; d.y = 0; k.ha = .75; } else { d.x = piano + L * 4; d.vx = L * forte * caso(.22, .42); d.vz = (d.z > k.z ? 1 : -1) * caso(180, 420); d.libero = .05; }
      dice(g, 'parata', { k, blocca, forte });
    } else if (d.fuoco) { k.giu = .8; }
  }
  if (d.di && !d.di.portiere && d.di.sq !== k.sq && Math.hypot(d.x - k.x, d.z - k.z) < 48 && k.giu <= 0) { const c = d.di; lascia(g, c, L * 300, caso(-250, 250)); c.pausa = .6; k.para = .35; k.gesto = 'bassa'; dice(g, 'parata', { k, blocca: false, forte: 300 }); }
}

// --- computer: un compito per volta, semplice da leggere per chi guarda
function computer(g, p, dt) {
  const d = g.disco, L = versoDi(p.sq), V = livelloDi(g, p.sq), q = altro(g, p); if (p.terra > 0) { p.vai = null; return; }
  p.pensa -= dt; p.vuole = false;
  // il computer scatta quando ha pista libera davanti o deve rincorrere; il tuo compagno non tocca il tuo fiato
  if (p.sq || g.auto) { if (p.pensa <= 0) p.voglio = Math.random() < V.scatto; if (p.voglio && g.fiato[p.sq] > (p.scatta ? .1 : .5)) p.vuole = d.di === p ? p.carica === null && ingombro(g, p.sq, p, p.x + L * 260, p.z) > 95 : p.primo && dist(p, d) > 230; }
  if (d.di === p) {
    const gx = L * R.lungo, D = Math.hypot(gx - p.x, R.centro - p.z), nemici = g.p.filter(o => o.sq !== p.sq && o.terra <= 0), vicino = nemici.reduce((m, o) => Math.min(m, dist(o, p)), 999);
    if (p.carica !== null) { p.carica = Math.min(1, p.carica + dt / R.carica); if (p.carica >= p.fino || vicino < 62) { const k = g.portieri[1 - p.sq]; tira(g, p, p.carica, Math.random() < V.mira ? (k.z > R.centro ? -1 : 1) : caso(-1, 1)); } p.vai = { x: L * .8, z: (R.centro - p.z) / 300 }; return; }
    if (p.pensa <= 0) {
      p.pensa = V.pensa; const davanti = nemici.filter(o => (o.x - p.x) * L > -20 && dist(o, p) < 175).sort((a, b) => dist(a, p) - dist(b, p))[0];
      let z = p.meta?.z ?? R.centro; if (davanti) z = davanti.z > p.z ? p.z - 130 : p.z + 130; else if (D < 520) z = R.centro + Math.sin(p.sfaso + g.tempo) * 90; if (z < 40) z = 170; if (z > 400) z = 270;
      p.meta = { x: clamp(p.x + L * 260, -640, 640), z };
      const aperto = q.terra <= 0 && !nemici.some(o => dist(o, q) < 105) && ingombro(g, p.sq, d, q.x, q.z) > 50, avanti = (q.x - p.x) * L;
      if (g.energia[p.sq] >= 1 && Math.random() < V.mossa * .4) { p.mira = Math.random() < .5 ? 1 : -1; if (p.T.mossa === 'fuoco' && D < 720 || p.T.mossa === 'terremoto' && vicino < 170 || p.T.mossa === 'scatto' && davanti || p.T.mossa === 'tripla' && D < 560 || p.T.mossa === 'grido' || p.T.mossa === 'gelo' && vicino < 250) { mossa(g, p); if (d.di !== p) return; } }
      if (aperto && (vicino < 120 && Math.random() < .5 || avanti > 140 && D > 420 && Math.random() < .16)) { passa(g, p); return; }
      if (D < 455 && (p.x * L) < 725 && Math.random() < .42 + (vicino < 130 ? .3 : 0)) { p.carica = 0; p.fino = caso(...V.carica); return; }
    }
    vaiA(p, p.meta); return;
  }
  p.carica = null; const nostro = d.di && d.di.sq === p.sq || d.per && d.per.sq === p.sq;
  if (d.per === p) { vaiA(p, { x: d.x + d.vx * .18, z: d.z + d.vz * .18 }, .4); return; }
  if (nostro) {      // si smarca: più avanti e dall'altra parte
    const c = d.di || d.per; if (p.pensa <= 0) { p.pensa = .35; const o = g.p.filter(o => o.sq !== p.sq).sort((a, b) => dist(a, p) - dist(b, p))[0]; let z = c.z > R.centro ? 105 : 335; if (o && Math.abs(o.z - z) < 60 && dist(o, p) < 130) z += o.z > z ? -45 : 45; p.meta = { x: clamp((c.x || 0) * 1 + L * 210, -540, 540), z: clamp(z, 50, 390) }; spazio(g, p, p.meta); } vaiA(p, p.meta, 1, 40); return;
  }
  const mio = dist(p, d), suo = dist(q, d) + (q.terra > 0 ? 400 : 0), primo = p.sq === 0 && !g.auto ? false : mio < suo + (p.primo ? 60 : 0); p.primo = primo;
  const c = d.di;
  if (g.energia[p.sq] >= 1 && p.pensa <= 0 && Math.random() < V.mossa * .5) { const pericolo = (c && c.sq !== p.sq || !c && d.vx * -L > 400) && (d.x * -L) > 330; if (p.T.mossa === 'muro' && pericolo || p.T.mossa === 'terremoto' && c && c.sq !== p.sq && dist(c, p) < 210 || c && c.sq !== p.sq && !c.portiere && (p.T.mossa === 'lingua' && dist(c, p) < 330 || p.T.mossa === 'gelo' && dist(c, p) < 300 || p.T.mossa === 'grido')) { mossa(g, p); } }
  const libero = !c && !(p.sq === 0 && !g.auto && dist(io(g), d) < mio + 60);
  if (primo || libero && mio < 260 && p.sq === 0 && !g.auto) {
    if (c && c.sq !== p.sq && !c.portiere) {
      if (p.pensa <= 0) { p.pensa = V.pensa; // chi pressa sta a due passi e affonda ogni tanto
        const u = p.attesa > 0 ? 135 : 26; p.meta = { x: c.x + c.vx * .22 - L * u, z: c.z + c.vz * .22 + (p.attesa > 0 ? (R.centro - c.z) * .2 : 0) }; if (dist(p, c) < 125 && p.attesa <= 0 && Math.random() < .5) { spallata(g, p, 0, 0); p.attesa = V.spalla * caso(.8, 1.5); } }
      vaiA(p, p.meta || c); return;
    }
    if (p.pensa <= 0) { p.pensa = V.pensa * .6; const T = clamp(mio / 520, 0, .6); p.meta = { x: d.x + d.vx * T, z: d.z + d.vz * T }; } vaiA(p, p.meta || d, .5); return;
  }
  // copre la porta, fra il disco e il portiere
  // uno solo pressa: l'altro resta largo, fra l'avversario libero e la porta
  if (p.pensa <= 0) { p.pensa = V.pensa * 1.5; const px = -L * R.lungo, u = .45, o = c && c.sq !== p.sq && !c.portiere ? altro(g, c) : null; let x = px + (d.x - px) * u, z = R.centro + (d.z - R.centro) * .55; if (o) { x = x * .5 + (o.x + (px - o.x) * .3) * .5; z = z * .45 + o.z * .55; } p.meta = { x: clamp(x, -620, 620), z: clamp(z, 60, 380) }; spazio(g, p, p.meta); } vaiA(p, p.meta, 1, 34);
  // il tuo compagno contrasta chi gli arriva addosso
  if (c && c.sq !== p.sq && !c.portiere && dist(p, c) < 88 && p.attesa <= 0) { spallata(g, p, 0, 0); p.attesa = V.spalla * caso(1, 1.6); }
}
// sposta la meta lontano da dove si gioca il disco: sullo schermo conta soprattutto la distanza in orizzontale
function spazio(g, p, m) {
  const d = g.disco; for (const o of [d.di && !d.di.portiere && d.di !== p ? d.di : { x: d.x, z: d.z }, ...g.p.filter(o => o !== p && o !== d.di)]) { const x = m.x - o.x, z = (m.z - o.z) * .55, D = Math.hypot(x, z); if (D < R.largo_) { const verso = (Math.abs(x) > 12 ? Math.sign(x) : -versoDi(p.sq)), q = Math.sqrt(Math.max(0, R.largo_ ** 2 - z * z)); let nx = o.x + verso * q; if (Math.abs(nx) > 600) nx = o.x - verso * q; m.x = m.x + (nx - m.x) * (o === d.di ? 1 : .6); } }
  m.x = clamp(m.x, -620, 620);
}
function vaiA(p, m, minimo = .6, basta = 14) { if (!m) { p.vai = null; return; } const x = m.x - p.x, z = m.z - p.z, D = Math.hypot(x, z); if (D < basta) { p.vai = null; return; } const f = clamp(D / 90, minimo, 1); p.vai = { x: x / D * f, z: z / D * f }; }
if (typeof module !== 'undefined') module.exports = { R, TIPI, POTERI, COL_DISCO, difficolta, mossa, prendi, spallata, nuovaPartita, passo, io, altro, dist, versoDi, ingombro, rotta };
