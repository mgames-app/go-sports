// GARA: regole, guida, avversari e oggetti. Nessuna grafica qui: si prova anche senza schermo.
// ---- I NUMERI DA REGOLARE STANNO QUI ----
const REGOLE = {
  giri: 3, velocita: 28, velTurbo: 39, accelerazione: 15,
  // DITO: il kart copia il pollice. Il dito sposta la corsia, la curva la segue da solo, fuori strada non si va.
  dito: { bordo: 1.3, pronto: 6, traverso: 13 },            // margine dal bordo, quanto in fretta raggiunge il dito, velocità di lato massima
  // PULSANTI: tocco breve = poco, tenuto = di più; al rilascio il kart torna parallelo alla strada.
  pulsanti: { subito: .3, sale: 1.9, scende: 9, lento: 1.9, veloce: 1.15, segue: .9, raddrizza: 3.4, massimo: .75 },
  sterzo: 1.12, sterzoDerapata: 1.7,                       // usati dagli avversari
  avversari: { dito: 1.055, pulsanti: .985 },              // col pollice si sbaglia meno, quindi gli altri vanno più forte
  presa: 9, presaDerapata: 4.2, // più basso = scivola di più
  erba: .55,              // velocità fuori strada
  livelliDerapata: [.75, 1.6, 2.7], turboDerapata: [.7, 1.25, 2.0],
  difficolta: { facile: { passo: .87, v: .88, forbice: .05, derapa: .3, ogg: .5 }, normale: { passo: .95, v: .95, forbice: .05, derapa: .7, ogg: .8 }, difficile: { passo: 1, v: 1.0, forbice: .035, derapa: 1, ogg: 1 } },
};
const OGGETTI = { // probabilità: chi è in testa / a metà / in fondo
  peperoncino: { nome: ['Chili pepper', 'Peperoncino'], p: [2, 4, 5] }, shuriken: { nome: ['Shuriken', 'Shuriken'], p: [1, 5, 3] },
  mochi: { nome: ['Sticky mochi', 'Mochi appiccicoso'], p: [5, 2, 0] }, bolla: { nome: ['Bubble shield', 'Bolla scudo'], p: [4, 2, 1] }, fumo: { nome: ['Smoke bomb', 'Bomba di fumo'], p: [0, 1.5, 3] } };

class Gara {
  constructor(P, { piloti, giocatore = 0, livello = 'normale', sterzo = 'dito', lezione = false, caso = Math.random }) {
    this.P = P; this.caso = caso; this.liv = REGOLE.difficolta[livello]; this.livello = livello; this.sterzo = sterzo;
    this.t = -3.6; this.lezione = lezione; this.giri = lezione ? 1e9 : REGOLE.giri; this.eventi = []; this.gomme = []; this.lanci = []; this.fine = false; this.arrivati = 0;
    this.pacchi = []; P.pacchi.forEach(s => { for (let i = -2; i <= 2; i++) { const c = P.centro(s, i * 2.9); this.pacchi.push({ x: c.x, z: c.z, y: c.y, s, via: 0 }); } });
    // il giocatore parte sesto: c'è da rimontare
    const ordine = piloti.map((_, i) => i).filter(i => i !== giocatore); ordine.splice(Math.min(5, ordine.length), 0, giocatore);
    this.kart = piloti.map((pil, i) => { const g = ordine.indexOf(i), s = P.L - 6 - g * 4.2, lat = g % 2 ? 3 : -3, c = P.centro(s, lat);
      return { i, pil, io: i === giocatore, x: c.x, z: c.z, y: c.y, vy: 0, h: c.a, m: c.a, v: 0, idx: c.idx, s, lat, prog: s - P.L, giro: 0, st: 0, aria: false, salto: 0,
        dir: 0, carica: 0, premuto: false, turbo: 0, testacoda: 0, inv: 0, scudo: 0, fumo: 0, ogg: null, sorte: 0, prossimo: null, usoIA: 0, lento: 0, fermo: 0,
        fatt: i === giocatore ? 1 : this.liv.v * REGOLE.avversari[sterzo] + (caso() * 2 - 1) * this.liv.forbice, corsia: lat, tCorsia: 0, posto: g + 1, tempi: [], tGiro: 0, arrivo: null, scatto: 0 }; });
    this.io = this.kart[giocatore];
  }
  ev(tipo, k, x) { this.eventi.push({ tipo, k, ...x }); }
  livDer(k) { let l = 0; for (const s of REGOLE.livelliDerapata) if (k.carica >= s) l++; return l; }

  avanza(dt, comandi) {
    const prima = this.t; this.t += dt;
    for (const n of [3, 2, 1]) if (prima < -n && this.t >= -n) this.ev('conto', null, { n });
    if (prima < 0 && this.t >= 0) { this.ev('via'); for (const k of this.kart) { if (k.io ? (k.scatto > 0 && k.scatto < 1.1) : this.caso() < .35 * this.liv.ogg) { k.turbo = 1; this.ev('turbo', k, { l: 2 }); } } }
    for (const k of this.kart) {
      const c = k.io && k.arrivo == null ? comandi : this.guida(k, dt);
      if (this.t < 0) { if (k.io) { k.scatto = c.derapa ? k.scatto + dt : 0; k.st += (c.sterzo - k.st) * Math.min(1, dt * 12); k.premuto = c.derapa; } continue; }
      this.muovi(k, c, dt);
    }
    if (this.t >= 0) { this.urti(); this.oggetti(dt); }
    const cl = [...this.kart].sort((a, b) => (a.arrivo ?? 1e9) - (b.arrivo ?? 1e9) || b.prog - a.prog); cl.forEach((k, i) => k.posto = i + 1); this.classifica = cl;
  }

  muovi(k, c, dt) {
    const P = this.P, R = REGOLE, mio = k.io && k.arrivo == null, q = P.at(k.idx), dito = mio && this.sterzo === 'dito', bot = mio && !dito;
    if (dito) this.segueDito(k, c, dt); else if (bot) this.premePulsanti(k, c, dt); else k.st += (Math.max(-1, Math.min(1, c.sterzo)) - k.st) * (1 - Math.exp(-dt * 13));
    for (const n of ['turbo', 'testacoda', 'inv', 'scudo', 'fumo', 'lento']) if (k[n] > 0) k[n] = Math.max(0, k[n] - dt);
    const fuori = Math.abs(k.lat) > P.MEZZA + .6, gira = k.testacoda > 0;
    // --- derapata ---
    const premo = c.derapa && !gira;
    if (premo && !k.premuto && !k.aria) { k.vy = 4.2; k.aria = true; k.saltino = true; this.ev('salto', k); }
    // il giocatore deriva dal lato della curva, anche se non sta sterzando
    const inCurva = Math.abs(q.curva) > .008, verso = mio ? (inCurva ? Math.sign(q.curva) : bot && Math.abs(k.st) > .3 ? Math.sign(k.st) : 0) : Math.abs(k.st) > .22 ? Math.sign(k.st) : 0;
    if (premo && !k.dir && !k.aria && verso && k.v > 13) { k.dir = verso; k.carica = 0; }
    if (k.dir) {
      const pr = this.livDer(k);
      if (!fuori) k.carica += dt * (mio ? (inCurva ? 1.05 : .25) : .75 + .6 * Math.max(0, k.st * k.dir));
      const finita = mio && inCurva && Math.sign(q.curva) !== k.dir; // la curva dopo gira dall'altra parte: la derapata si chiude da sola col suo turbo
      if (this.livDer(k) > pr) this.ev('scintille', k, { l: pr + 1 });
      if (!premo || k.v < 9 || finita) { const l = this.livDer(k); if (l && !gira && (!premo || finita)) this.dai(k, R.turboDerapata[l - 1], l); k.dir = 0; k.carica = 0; }
    }
    k.premuto = c.derapa;
    // --- velocità ---
    let vm = R.velocita * k.fatt * (k.pil.vel || 1) * (k.elastico || 1) * (this.lezione ? .92 : 1) * this.liv.passo; if (k.dir) vm *= .97; else vm *= 1 - .07 * Math.abs(k.st);
    if (k.fumo > 0 && !k.io) vm *= .8; if (k.lento > 0) vm *= .6;
    if (k.turbo > 0) vm = R.velTurbo * (this.liv.passo + 1) / 2; else if (fuori && !k.aria) vm *= R.erba;
    if (gira) vm = 5;
    if (k.v < vm) k.v = Math.min(vm, k.v + dt * (k.turbo > 0 ? 45 : R.accelerazione * (k.pil.acc || 1) * (1.25 - .75 * k.v / vm)));
    else k.v = Math.max(vm, k.v - dt * (gira ? 34 : fuori ? 26 : 13));
    // --- direzione ---
    if (dito) { // il muso guarda dove si sta spostando; la direzione vera segue la strada
      const c1 = P.centro(k.s + k.v * .06, 0), lato = Math.asin(Math.max(-.6, Math.min(.6, k.vl / Math.max(10, k.v)))), meta = P.wrap(c1.a - lato);
      if (!gira) k.h = P.wrap(k.h + P.wrap(meta - k.h) * (1 - Math.exp(-dt * (k.aria && !k.saltino ? 5 : 15))));
    } else if (bot) {
      const B = R.pulsanti, u = Math.min(1, k.v / 28), storto = P.wrap(k.h - q.a), dritto = Math.cos(storto) > .4; let w = k.st * (B.lento + (B.veloce - B.lento) * u) * (k.pil.man || 1) * (k.aria && !k.saltino ? .5 : 1) * Math.min(1, k.v / 6); // w > 0: destra
      if (!gira) { if (dritto) { w += q.curva * k.v * (k.dir ? 1.02 : B.segue); if (!c.sterzo) w += storto * B.raddrizza; else if (-storto * Math.sign(k.st) > B.massimo) w -= k.st * 2.4; 
          const bordo = Math.max(0, Math.abs(k.lat) - P.MEZZA + 3), fuoriVerso = -storto * Math.sign(k.lat); if (bordo && fuoriVerso > -.1) w -= Math.sign(k.lat) * Math.min(1.3, bordo / 2) * (.9 + fuoriVerso * 4); }
        k.h = P.wrap(k.h - w * dt); }
    } else { let w = k.dir ? k.dir * .82 + k.st * .72 : k.st; w *= (k.dir ? R.sterzoDerapata * .85 : R.sterzo * 1.3) * (k.pil.man || 1) * Math.min(1, k.v / 11) * (k.aria && !k.saltino ? .45 : 1); if (!gira) k.h = P.wrap(k.h - w * dt); }
    k.m = P.wrap(k.m + P.wrap(k.h - k.m) * (1 - Math.exp(-dt * (dito ? 20 : bot ? (k.dir ? 8 : 14) : k.dir ? R.presaDerapata : k.aria ? 5 : R.presa))));
    k.x += Math.sin(k.m) * k.v * dt; k.z += Math.cos(k.m) * k.v * dt;
    // --- posizione sulla pista e paletti ---
    let f = P.trova(k.x, k.z, k.idx); const lim = P.BORDO - 1.1;
    if (Math.abs(f.lat) > lim) { const c0 = P.centro(f.s, Math.sign(f.lat) * lim); k.x = c0.x; k.z = c0.z; const st = P.wrap(k.m - c0.a), forte = Math.abs(Math.sin(st)) * k.v;
      const avanti = Math.cos(st) >= 0 ? c0.a : c0.a + Math.PI, dentro = Math.sign(f.lat) * (Math.cos(st) >= 0 ? 1 : -1) * .12;
      k.m = P.wrap(avanti + dentro); k.h = P.wrap(k.h + P.wrap(k.m - k.h) * .6); k.v *= Math.max(.45, 1 - forte / 32); if (forte > 5) { this.ev('muro', k, { forte }); if (k.dir) { k.dir = 0; k.carica = 0; } } f = P.trova(k.x, k.z, f.idx); }
    let ds = f.s - k.s; if (ds > P.L / 2) ds -= P.L; if (ds < -P.L / 2) ds += P.L;
    const s0 = k.s; k.prog += ds; k.s = f.s; k.lat = f.lat; k.idx = f.idx;
    // --- altezza, salti ---
    const g = P.suolo(k.s, k.lat);
    if (k.aria) { k.vy -= 27 * dt; k.y += k.vy * dt; k.volo = (k.volo || 0) + dt; if (k.y <= g) { k.y = g; k.aria = false; if (!k.saltino && k.volo > .3) { this.ev('atterra', k); this.dai(k, .6, 1); } k.saltino = false; k.volo = 0; k.vy = 0; } }
    else { const vy = (g - k.y) / dt; if (vy < k.vy - 5 && k.v > 12) { k.aria = true; k.volo = 0; k.saltino = false; k.vy = Math.min(9, Math.max(0, k.vy)); this.ev('volo', k); } else { k.y = g; k.vy = k.vy + (vy - k.vy) * .35; } }
    // --- piastre turbo ---
    for (const p of P.piastre) { const d = ((k.s - p.s) % P.L + P.L) % P.L; if (d < 5 && Math.abs(k.lat - p.lat) < 2.6 && !k.aria && k.turbo < .7) this.dai(k, 1.0, 2); }
    // --- giri ---
    const giro = Math.floor(k.prog / P.L); if (giro > k.giro) { k.giro = giro; const t = this.t - k.tGiro; k.tempi.push(t); k.tGiro = this.t;
      if (giro >= this.giri && k.arrivo == null) { k.arrivo = this.t; this.arrivati++; this.ev('arrivo', k); if (k.io) this.fine = true; } else if (k.arrivo == null) this.ev('giro', k, { n: giro + 1, t }); }
    // --- fermo o contromano ---
    k.contro = Math.cos(P.wrap(k.h - P.at(k.idx).a)) < -.3;
    k.fermo = (k.v < 4 && !gira) || k.contro ? k.fermo + dt : 0;
    if (k.fermo > 2.2) { const c0 = P.centro(k.s, 0); Object.assign(k, { x: c0.x, z: c0.z, h: c0.a, m: c0.a, fermo: 0, v: 8, dir: 0, inv: 1.5, meta: 0 }); this.ev('rimesso', k); }
    // --- oggetti in mano ---
    if (k.sorte > 0) { k.sorte -= dt; if (k.sorte <= 0) { k.ogg = k.prossimo; this.ev('pronto', k); k.usoIA = 1 + this.caso() * 5 / this.liv.ogg; } }
    if (c.usa && k.ogg && !gira) this.usa(k);
  }
  segueDito(k, c, dt) { // c.corsia: a quanti metri dal centro vuole stare il dito (destra = +)
    const D = REGOLE.dito, lim = this.P.MEZZA - D.bordo; if (c.corsia != null) k.meta = Math.max(-lim, Math.min(lim, c.corsia)); if (k.meta == null) k.meta = Math.max(-lim, Math.min(lim, k.lat));
    const v = Math.min(1, k.v / 14) * D.traverso * (k.pil.man || 1) * (k.dir ? .75 : 1), vuole = Math.max(-v, Math.min(v, (k.meta - k.lat) * D.pronto)); k.vl = (k.vl || 0) + (vuole - (k.vl || 0)) * (1 - Math.exp(-dt * 18)); k.st = k.vl / D.traverso;
  }
  premePulsanti(k, c, dt) { const B = REGOLE.pulsanti, d = Math.sign(c.sterzo); if (!d) k.st -= k.st * (1 - Math.exp(-dt * B.scende)); else { if (k.st * d < B.subito) k.st = d * B.subito; k.st = d * Math.min(1, k.st * d + dt * B.sale); } }
  dai(k, t, l) { k.turbo = Math.max(k.turbo, t); this.ev('turbo', k, { l }); }

  colpisci(k, da, tipo) {
    if (k.inv > 0) return false;
    if (k.scudo > 0) { k.scudo = 0; k.inv = .6; this.ev('scoppia', k); return false; }
    k.testacoda = 1.15; k.inv = 3; k.turbo = 0; k.dir = 0; k.carica = 0; if (!k.aria) { k.vy = 5; k.aria = true; k.saltino = true; } this.ev('colpito', k, { da, con: tipo }); return true;
  }
  urti() {
    const K = this.kart, r = 1.75;
    for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) { const a = K[i], b = K[j]; let dx = b.x - a.x, dz = b.z - a.z; const d = Math.hypot(dx, dz) || .01;
      if (d < r && Math.abs(a.y - b.y) < 1.4) { dx /= d; dz /= d; const o = r - d, pa = a.pil.peso || 1, pb = b.pil.peso || 1, qa = pb / (pa + pb), qb = pa / (pa + pb); a.x -= dx * o * qa; a.z -= dz * o * qa; b.x += dx * o * qb; b.z += dz * o * qb;
        const va = a.v * (Math.sin(a.m) * dx + Math.cos(a.m) * dz), vb = b.v * (Math.sin(b.m) * dx + Math.cos(b.m) * dz), rel = va - vb;
        if (rel > 0) { for (const [k, q] of [[a, -2 * qa], [b, 2 * qb]]) { const X = Math.sin(k.m) * k.v + q * dx * rel * .55, Z = Math.cos(k.m) * k.v + q * dz * rel * .55; k.v = Math.min(REGOLE.velTurbo, Math.hypot(X, Z)); if (k.v > 3) k.m = Math.atan2(X, Z); } if (rel > 2.5) this.ev('urto', a.io ? a : b, { altro: a.io ? b : a, forte: rel }); } } }
  }

  sorteggia(k) { if (this.lezione) return 'peperoncino'; const n = this.kart.length, q = (k.posto - 1) / (n - 1), c = q < .2 ? 0 : q < .65 ? 1 : 2; let tot = 0; const e = Object.entries(OGGETTI); e.forEach(([, o]) => tot += o.p[c]); let r = this.caso() * tot; for (const [id, o] of e) { r -= o.p[c]; if (r < 0) return id; } return 'peperoncino'; }
  usa(k) {
    const P = this.P, o = k.ogg; k.ogg = null; this.ev('usa', k, { o });
    if (o === 'peperoncino') this.dai(k, 1.7, 3);
    if (o === 'bolla') k.scudo = 9;
    if (o === 'mochi') { const c = P.centro(k.s - 3.4, k.lat); this.gomme.push({ x: c.x, z: c.z, y: P.suolo(((k.s - 3.4) % P.L + P.L) % P.L, k.lat), s: ((k.s - 3.4) % P.L + P.L) % P.L, lat: k.lat, da: k, eta: 0 }); if (this.gomme.length > 14) this.gomme.shift(); }
    if (o === 'shuriken') { const davanti = this.kart.filter(b => b !== k && b.arrivo == null && b.prog > k.prog).sort((a, b) => a.prog - b.prog)[0]; this.lanci.push({ prog: k.prog + 2.5, lat: k.lat, da: k, a: davanti, vita: 7, x: k.x, y: k.y, z: k.z }); }
    if (o === 'fumo') for (const b of this.kart) if (b !== k && b.prog > k.prog && b.arrivo == null) { if (b.scudo > 0) { b.scudo = 0; this.ev('scoppia', b); } else { b.fumo = 4.2; this.ev('fumo', b, { da: k }); } }
  }
  oggetti(dt) {
    const P = this.P;
    for (const b of this.pacchi) { if (b.via > 0) { b.via -= dt; continue; } for (const k of this.kart) if ((k.x - b.x) ** 2 + (k.z - b.z) ** 2 < 3.6 && k.y < b.y + 2.2) { b.via = 5; this.ev('pacco', k, { b }); if (!k.ogg && k.sorte <= 0) { k.sorte = 1.1; k.prossimo = this.sorteggia(k); } break; } }
    this.gomme = this.gomme.filter(g => { g.eta += dt; for (const k of this.kart) if ((k !== g.da || g.eta > 1) && !k.aria && (k.x - g.x) ** 2 + (k.z - g.z) ** 2 < 2.2) { this.colpisci(k, g.da, 'mochi'); return false; } return true; });
    for (const l of this.lanci) { l.vita -= dt; l.prog += 47 * dt;
      if (l.a && l.a.prog < l.prog - 3) l.a = null;
      if (l.a) { const d = Math.max(1, l.a.prog - l.prog); if (d < 45) l.lat += (l.a.lat - l.lat) * Math.min(1, dt * 3.2); else l.lat += (0 - l.lat) * dt; } else l.lat += (0 - l.lat) * dt * .5;
      const s = (l.prog % P.L + P.L) % P.L, c = P.centro(s, l.lat); l.x = c.x; l.z = c.z; l.y = P.suolo(s, l.lat);
      for (const k of this.kart) if (k !== l.da && (k.x - l.x) ** 2 + (k.z - l.z) ** 2 < 4.4 && Math.abs(k.y - l.y) < 2.4) { this.colpisci(k, l.da, 'shuriken'); this.ev('esplode', k, { x: l.x, y: l.y, z: l.z }); l.vita = 0; break; }
      if (l.vita > 0) this.gomme = this.gomme.filter(g => { if ((g.x - l.x) ** 2 + (g.z - l.z) ** 2 < 4) { l.vita = 0; this.ev('esplode', null, { x: l.x, y: l.y, z: l.z }); return false; } return true; });
    }
    this.lanci = this.lanci.filter(l => l.vita > 0);
  }

  // ---- pilota automatico ----
  guida(k, dt) {
    const P = this.P, io = this.io; k.tCorsia -= dt;
    if (k.tCorsia <= 0) { k.tCorsia = 1.5 + this.caso() * 3; k.corsia = (this.caso() * 2 - 1) * 5; }
    // elastico: chi è troppo avanti al giocatore rallenta un poco, chi è troppo indietro recupera
    if (!k.io) { const d = k.prog - io.prog; k.elastico = d > 0 ? 1 - Math.min(.1, Math.max(0, d - 15) / 900) : 1 + Math.min(.07, Math.max(0, -d - 20) / 900); }
    let cur = 0; for (let i = 3; i < 15; i++) cur += P.at(k.idx + i).curva; cur /= 12;
    let lane = Math.max(-5.5, Math.min(5.5, k.corsia * .6 + cur * 150));
    for (const g of this.gomme) { const d = ((g.s - k.s) % P.L + P.L) % P.L; if (d < 26 && Math.abs(g.lat - k.lat) < 2 && (k.i * 7 + Math.floor(g.x)) % 10 < 7 * this.liv.ogg + 1) lane = g.lat + (k.lat >= g.lat ? 3.2 : -3.2); }
    for (const b of this.kart) if (b !== k) { let d = b.prog - k.prog; if (d > 0 && d < 9 && b.v < k.v + 1 && Math.abs(b.lat - k.lat) < 1.9) lane = Math.max(-6, Math.min(6, b.lat + (k.lat >= b.lat ? 2.8 : -2.8))); }
    const t = P.centro(k.s + 6 + k.v * .5, lane), des = Math.atan2(t.x - k.x, t.z - k.z), vuole = -P.wrap(des - k.h) * 2.9; // + destra
    let derapa = false, sterzo = vuole;
    if (k.derIA) { derapa = true; const d = k.dir || Math.sign(cur); if (k.dir) sterzo = (vuole * 1.0 - .82 * d) / .72; else sterzo = d; if (Math.abs(cur) < .013 || cur * d < 0 || k.v < 14) { k.derIA = false; } }
    else if (Math.abs(cur) > .022 && k.v > 20 && !k.dir && !k.testacoda && k.voglia !== Math.floor(k.prog / 60)) { k.voglia = Math.floor(k.prog / 60); if (this.caso() < this.liv.derapa) k.derIA = true; }
    let usa = false;
    if (k.ogg && k.arrivo == null) { k.usoIA -= dt; if (k.usoIA <= 0) { usa = true; if (k.ogg === 'peperoncino' && Math.abs(cur) > .015) usa = false; if (k.ogg === 'shuriken' && k.posto === 1) usa = false; if (k.ogg === 'fumo' && k.posto < 3) usa = k.usoIA < -8; } }
    return { sterzo: Math.max(-1, Math.min(1, sterzo)), derapa, usa };
  }
  risultati() { return this.classifica.map(k => { const v = Math.max(20, (k.prog + 30) / Math.max(1, this.t)); return { k, t: k.arrivo ?? this.t + (this.giri * this.P.L - k.prog) / v, stima: k.arrivo == null }; }).sort((a, b) => a.t - b.t); }
}
if (typeof module !== 'undefined') module.exports = { Gara, REGOLE, OGGETTI };
