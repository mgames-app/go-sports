// GARA: regole, guida, avversari e oggetti. Nessuna grafica qui: si prova anche senza schermo.
// ---- I NUMERI DA REGOLARE STANNO QUI ----
const REGOLE = {
  giri: 3, velocita: 28, velTurbo: 39, accelerazione: 15,
  // DITO: il kart copia il pollice. Il dito sposta la corsia, la curva la segue da solo, fuori strada non si va.
  dito: { bordo: 1.3, pronto: 6, traverso: 13 },            // margine dal bordo, quanto in fretta raggiunge il dito, velocità di lato massima
  // PULSANTI: tocco breve = poco, tenuto = di più; al rilascio il kart torna parallelo alla strada.
  pulsanti: { subito: .3, sale: 1.9, scende: 9, lento: 1.9, veloce: 1.15, segue: .9, raddrizza: 3.4, massimo: .75 },
  erba: .55,              // velocità fuori strada
  acrobazia: { dura: .62, turbo: 1.3 },   // giravolta nei salti giganti: un tocco su Derapa mentre si vola
  livelliDerapata: [.75, 1.6, 2.7], turboDerapata: [.7, 1.25, 2.0],
  // gli avversari hanno le tue stesse regole: in rettilineo conta solo la velocità del pilota (piloti.js) e nessuno riceve velocità in più.
  // Sono forti perché guidano bene: min e max = quanto bene (0-1) quando sono davanti e quando devono rimontare: derapate, traiettorie, piastre, oggetti.
  // v = velocità di base (mai sopra 1); meta = metri davanti a te a cui punta il più forte, scala = metri fra l'uno e l'altro, giu = quanto alza il piede chi è scappato.
  // attacca = quanto spesso un avversario che ti è accanto prova a speronare
  // ponte = quanto il gioco ti tiene lontano dal bordo; sbaglia = probabilità che un avversario cada a ogni passaggio
  difficolta: { facile: { passo: .87, v: .98, ogg: .5, min: 0, max: .3, meta: -8, scala: 16, giu: .1, ponte: .8, sbaglia: .05, attacca: .12 }, normale: { passo: .95, v: .95, ogg: .8, min: 0, max: .8, meta: -4, scala: 12, giu: .11, ponte: .35, sbaglia: .03, attacca: .4 }, difficile: { passo: 1, v: 1, ogg: 1, min: .1, max: 1, meta: 12, scala: 9, giu: .04, ponte: 0, sbaglia: .02, attacca: .7 } },
  // CONTRASTI: niente sorteggio. Conta quanto si viene addosso (velocità e angolo) e il peso dei due: il più leggero vola via di più, anche se è lui ad attaccare.
  // minimo = m/s sotto cui è solo una strisciata; rimbalzo = forza della spinta; dura = quanto in fretta si smorza; pausa = secondi fra due botte della stessa coppia; premio = turbo a chi butta giù qualcuno; tregua = secondi in cui nessuno ti attacca dopo una caduta
  urti: { minimo: 2.2, rimbalzo: 2.3, massimo: 15, dura: 2.4, pausa: .45, tregua: 12, premio: .9 },
  // MOSSE SPECIALI, una per ruolo (piloti.js: 0 forte = ariete, 1 veloce = fulmine, 2 furbo = scambio). Si caricano derapando, sorpassando e buttando fuori gli altri: circa una o due a gara.
  // derapata = carica per livello di scintille; sorpasso = al massimo uno ogni 5 secondi; avviso = secondi in cui un avversario lampeggia prima di usarla; raggio = fin dove lo scambio raggiunge chi sta davanti
  mosse: { derapata: [.035, .06, .095], sorpasso: .03, butta: .22, avviso: .9, ariete: { dura: 3, curva: .72, spinta: 15 }, fulmine: { dura: 3, vel: 44, scia: 26 }, scambio: { raggio: 130, furto: 80, davanti: 1.15, vita: 14 } },
  caduta: 1.5,            // secondi fra il bordo del ponte e il ritorno in pista
};
const OGGETTI = { // probabilità: chi è in testa / a metà / in fondo
  peperoncino: { nome: ['Chili pepper', 'Peperoncino'], p: [2, 4, 5] }, shuriken: { nome: ['Shuriken', 'Shuriken'], p: [1, 5, 3] },
  mochi: { nome: ['Sticky mochi', 'Mochi appiccicoso'], p: [5, 2, 0] }, bolla: { nome: ['Bubble shield', 'Bolla scudo'], p: [4, 2, 1] }, fumo: { nome: ['Smoke bomb', 'Bomba di fumo'], p: [0, 1.5, 3] } };

const VOLO_ = { min: 32, max: 38 }; // come VOLO in pista.js
class Gara {
  constructor(P, { piloti, giocatore = 0, livello = 'normale', sterzo = 'dito', lezione = false, caso = Math.random }) {
    this.P = P; this.caso = caso; this.liv = REGOLE.difficolta[livello]; this.livello = livello; this.sterzo = sterzo;
    this.t = -3.6; this.lezione = lezione; this.giri = lezione ? 1e9 : REGOLE.giri; this.eventi = []; this.gomme = []; this.lanci = []; this.fine = false; this.arrivati = 0;
    this.pacchi = []; P.pacchi.forEach(s => { for (let i = -2; i <= 2; i++) { const c = P.centro(s, i * 2.9); this.pacchi.push({ x: c.x, z: c.z, y: c.y, s, via: 0 }); } });
    // il giocatore parte sesto: c'è da rimontare
    const ordine = piloti.map((_, i) => i).filter(i => i !== giocatore); ordine.splice(Math.min(5, ordine.length), 0, giocatore);
    this.kart = piloti.map((pil, i) => { const g = ordine.indexOf(i), s = P.L - 6 - g * 4.2, lat = g % 2 ? 3 : -3, c = P.centro(s, lat);
      return { i, pil, io: i === giocatore, x: c.x, z: c.z, y: c.y, vy: 0, h: c.a, m: c.a, v: 0, idx: c.idx, s, lat, prog: s - P.L, giro: 0, st: 0, aria: false, salto: 0,
        dir: 0, carica: 0, premuto: false, grande: null, giravolta: 0, turbo: 0, testacoda: 0, inv: 0, scudo: 0, fumo: 0, ogg: null, sorte: 0, prossimo: null, usoIA: 0, lento: 0, fermo: 0, bx: 0, bz: 0, spinto: 0, da: null, tAtt: 3 + caso() * 5, att: 0,
        fatt: i === giocatore ? 1 : this.liv.v, corsia: lat, tCorsia: 0, posto: g + 1, tempi: [], tGiro: 0, arrivo: null, scatto: 0, mossa: 0, ariete: 0, fulmine: 0, preav: 0, tSorp: 0, postoP: g + 1 }; });
    this.io = this.kart[giocatore]; [...this.kart].filter(k => !k.io).sort((a, b) => (b.pil.vel || 1) - (a.pil.vel || 1)).forEach((k, i) => k.rango = i);
  }
  ev(tipo, k, x) { this.eventi.push({ tipo, k, ...x }); }
  livDer(k) { let l = 0; for (const s of REGOLE.livelliDerapata) if (k.carica >= s) l++; return l; }

  avanza(dt, comandi) {
    const prima = this.t; this.t += dt;
    for (const n of [3, 2, 1]) if (prima < -n && this.t >= -n) this.ev('conto', null, { n });
    if (prima < 0 && this.t >= 0) { this.ev('via'); for (const k of this.kart) { if (k.io ? (k.scatto > 0 && k.scatto < 1.1) : this.caso() < .8 * this.liv.max) { k.turbo = 1; this.ev('turbo', k, { l: 2 }); } } }
    for (const k of this.kart) {
      const c = k.io && k.arrivo == null ? comandi : this.guida(k, dt);
      if (this.t < 0) { if (k.io) { k.scatto = c.derapa ? k.scatto + dt : 0; k.st += (c.sterzo - k.st) * Math.min(1, dt * 12); k.premuto = c.derapa; } continue; }
      this.muovi(k, c, dt);
    }
    if (this.t >= 0) { this.urti(); this.oggetti(dt); }
    const cl = [...this.kart].sort((a, b) => (a.arrivo ?? 1e9) - (b.arrivo ?? 1e9) || b.prog - a.prog); cl.forEach((k, i) => k.posto = i + 1); this.classifica = cl;
    for (const k of this.kart) { if (k.tSorp > 0) k.tSorp -= dt; if (k.posto !== k.postoP) { if (k.posto < k.postoP && this.t > 4 && k.tSorp <= 0) { k.tSorp = 5; this.caricaMossa(k, REGOLE.mosse.sorpasso); } k.postoP = k.posto; } }
  }

  // ---- mosse speciali ----
  caricaMossa(k, q) { if (this.lezione || k.arrivo != null || k.mossa >= 1 || k.ariete > 0 || k.fulmine > 0) return; k.mossa += q; if (k.mossa >= .999) { k.mossa = 1; k.tMossa = 0; this.ev('mossaPronta', k); } }
  usaMossa(k) { const M = REGOLE.mosse, P = this.P; if (k.mossa < 1 || k.testacoda > 0 || k.cadendo > 0 || k.grande || this.t < 0 || k.arrivo != null) return false; k.mossa = 0; k.preav = 0; const tipo = k.pil.ruolo || 0;
    if (tipo === 0) { k.ariete = M.ariete.dura; this.ev('mossa', k, { m: 0 }); }
    if (tipo === 1) { k.fulmine = M.fulmine.dura; this.ev('mossa', k, { m: 1 }); }
    if (tipo === 2) { const v = this.kart.filter(b => b !== k && b.arrivo == null && !(b.cadendo > 0) && b.prog > k.prog && b.prog - k.prog < M.scambio.raggio).sort((a, b) => (M.scambio.furto > b.prog - k.prog && (b.ogg || b.sorte > 0) ? 1 : 0) - (M.scambio.furto > a.prog - k.prog && (a.ogg || a.sorte > 0) ? 1 : 0) || a.prog - b.prog)[0]; let preso = null; // il più vicino che ha un oggetto; // ci si scambia quello che si ha in mano
      if (v && (v.ogg || v.sorte > 0)) { preso = v.ogg || v.prossimo; const mio = k.sorte > 0 ? null : k.ogg; v.ogg = mio; v.sorte = 0; if (mio) v.usoIA = 1 + this.caso() * 3; k.ogg = preso; k.sorte = 0; k.usoIA = 1 + this.caso() * 2; }
      const d = v ? 9 + v.v * M.scambio.davanti : -4.5, chi = v || k; let s = ((chi.s + d) % P.L + P.L) % P.L; for (let n = 0; n < 20 && (P.suolo(s, chi.lat) < -99 || P.salti.some(t => (s - t.da + P.L) % P.L < (t.a - t.da) + 6)); n++) s = (s + 8) % P.L;
      const mz = P.centro(s, 0), lim = P.at(mz.idx).mezza - 1, lat = Math.max(-lim, Math.min(lim, chi.lat)), c = P.centro(s, lat); this.gomme.push({ x: c.x, z: c.z, y: P.suolo(s, lat), a: c.a, s, lat, da: k, eta: 0, finto: k.pil }); this.ev('mossa', k, { m: 2, v, preso }); }
    return true; }
  buttato(k, dove) { const a = k.spinto > 0 && k.da; if (!a) return; k.spinto = 0; this.caricaMossa(a, REGOLE.mosse.butta); if (dove === 'ponte') this.dai(a, REGOLE.urti.premio, 2); this.ev('buttato', k, { da: a, dove }); }
  cade(k, dt) { // giù dal ponte: si vede il volo, poi si riparte dal centro
    const P = this.P; k.cadendo -= dt; k.vy -= 32 * dt; k.y += k.vy * dt; k.x += Math.sin(k.m) * k.v * dt; k.z += Math.cos(k.m) * k.v * dt; k.v *= Math.exp(-dt * 1.1); k.st = 0;
    if (k.cadendo > 0 && k.y > 1.5) return; this.ev('tuffo', k, { x: k.x, y: k.y, z: k.z }); const c = P.centro(k.s, 0); Object.assign(k, { cadendo: 0, bx: 0, bz: 0, spinto: 0, x: c.x, z: c.z, y: c.y + 5, h: c.a, m: c.a, v: 14, vy: 0, aria: true, saltino: true, lat: 0, idx: c.idx, dir: 0, carica: 0, turbo: 0, testacoda: 0, fermo: 0, inv: 2, meta: 0, vl: 0, caduto: this.t }); k.inv = 3; this.ev('rimesso', k); }
  muovi(k, c, dt) {
    if (k.cadendo > 0) return this.cade(k, dt);
    const P = this.P, R = REGOLE, mio = k.io && k.arrivo == null, q = P.at(k.idx), dito = mio && this.sterzo === 'dito', bot = !dito; // gli avversari guidano con la stessa fisica dei tuoi due pulsanti
    if (dito) this.segueDito(k, c, dt); else if (mio) this.premePulsanti(k, c, dt); else k.st += (Math.max(-1, Math.min(1, c.sterzo)) - k.st) * (1 - Math.exp(-dt * 13));
    for (const n of ['turbo', 'testacoda', 'inv', 'scudo', 'fumo', 'lento', 'ariete', 'fulmine']) if (k[n] > 0) k[n] = Math.max(0, k[n] - dt);
    const ponte = q.tipo === 'ponte', fuori = !ponte && Math.abs(k.lat) > P.MEZZA + .6, gira = k.testacoda > 0; if (fuori && k.spinto > 0 && !k.aria) this.buttato(k, 'fuori');
    // --- derapata ---
    const premo = c.derapa && !gira;
    if (premo && !k.premuto && k.grande && !k.acro && k.volo > .12) { k.acro = true; k.giravolta = R.acrobazia.dura; this.ev('acrobazia', k); }
    if (k.giravolta > 0) k.giravolta = Math.max(0, k.giravolta - dt);
    if (premo && !k.premuto && !k.aria) { k.vy = 4.2; k.aria = true; k.saltino = true; this.ev('salto', k); }
    // il giocatore deriva dal lato della curva, anche se non sta sterzando
    const inCurva = Math.abs(q.curva) > .008, verso = inCurva ? Math.sign(q.curva) : bot && Math.abs(k.st) > .3 ? Math.sign(k.st) : 0;
    if (premo && !k.dir && !k.aria && verso && k.v > 13) { k.dir = verso; k.carica = 0; }
    if (k.dir) {
      const pr = this.livDer(k);
      if (!fuori) k.carica += dt * (k.pil.der || 1) * (inCurva ? 1.05 : .25); // chi ha più tenuta carica prima la derapata
      const finita = inCurva && Math.sign(q.curva) !== k.dir; // la curva dopo gira dall'altra parte: la derapata si chiude da sola col suo turbo
      if (this.livDer(k) > pr) this.ev('scintille', k, { l: pr + 1 });
      if (!premo || k.v < 9 || finita) { const l = this.livDer(k); if (l && !gira && (!premo || finita)) { this.dai(k, R.turboDerapata[l - 1], l); this.caricaMossa(k, R.mosse.derapata[l - 1]); } k.dir = 0; k.carica = 0; }
    }
    k.premuto = c.derapa;
    // --- velocità ---
    let vm = R.velocita * k.fatt * (k.pil.vel || 1) * (k.elastico || 1) * (this.lezione ? .92 : 1) * this.liv.passo; if (k.dir) vm *= .97; else vm *= 1 - .07 * Math.abs(k.st);
    if (k.fumo > 0 && !k.io) vm *= .8; if (k.lento > 0) vm *= .6;
    if (k.turbo > 0) vm = R.velTurbo * (k.pil.vel || 1) * (this.liv.passo + 1) / 2; else if (fuori && !k.aria) vm *= R.erba;
    if (k.fulmine > 0) { vm = R.mosse.fulmine.vel * (this.liv.passo + 1) / 2; if (gira) k.fulmine = 0; } else if (k.turbo <= 0 && !k.aria && this.inScia(k)) { k.turbo = .25; if (!k.scia) this.ev('scia', k); k.scia = true; } else if (k.turbo <= 0) k.scia = false;
    if (gira) vm = 5;
    if (k.v < vm) k.v = Math.min(vm, k.v + dt * (k.turbo > 0 || k.fulmine > 0 ? 45 : R.accelerazione * (k.pil.acc || 1) * (1.25 - .75 * k.v / vm)));
    else k.v = Math.max(vm, k.v - dt * (gira ? 34 : fuori ? 26 : 13));
    if (k.grande) k.v = Math.max(VOLO_.min, Math.min(VOLO_.max, k.v));
    // --- direzione ---
    if (dito) { // il muso guarda dove si sta spostando; la direzione vera segue la strada
      const c1 = P.centro(k.s + k.v * .06, 0), lato = Math.asin(Math.max(-.6, Math.min(.6, k.vl / Math.max(10, k.v)))), meta = P.wrap(c1.a - lato);
      if (!gira) k.h = P.wrap(k.h + P.wrap(meta - k.h) * (1 - Math.exp(-dt * (k.aria && !k.saltino ? 5 : 15))));
    } else if (bot) {
      const B = R.pulsanti, u = Math.min(1, k.v / 28), storto = P.wrap(k.h - q.a), dritto = Math.cos(storto) > .4; let w = k.st * (B.lento + (B.veloce - B.lento) * u) * (k.pil.man || 1) * (k.ariete > 0 ? R.mosse.ariete.curva : 1) * (k.aria && !k.saltino ? .5 : 1) * Math.min(1, k.v / 6); // w > 0: destra
      if (!gira) { if (dritto) { w += q.curva * k.v * (k.dir ? 1.02 : B.segue); if (!c.sterzo) w += storto * B.raddrizza; else if (-storto * Math.sign(k.st) > B.massimo) w -= k.st * 2.4; 
          const bordo = (k.spinto > 1.6 ? 0 : ponte ? this.liv.ponte : 1) * Math.max(0, Math.abs(k.lat) - q.mezza + (ponte ? 2 : 3)), fuoriVerso = -storto * Math.sign(k.lat); if (bordo && fuoriVerso > -.1) w -= Math.sign(k.lat) * Math.min(1.3, bordo / 2) * (.9 + fuoriVerso * 4); }
        k.h = P.wrap(k.h - w * dt); }
    }
    k.m = P.wrap(k.m + P.wrap(k.h - k.m) * (1 - Math.exp(-dt * (dito ? 20 : k.dir ? 8 : 14))));
    k.x += (Math.sin(k.m) * k.v + k.bx) * dt; k.z += (Math.cos(k.m) * k.v + k.bz) * dt; { const f = Math.exp(-dt * R.urti.dura); k.bx *= f; k.bz *= f; if (k.spinto > 0) k.spinto -= dt; }
    // --- posizione sulla pista e paletti ---
    let f = P.trova(k.x, k.z, k.idx); const lim = P.at(f.idx).lim;
    if (Math.abs(f.lat) > lim) { const c0 = P.centro(f.s, Math.sign(f.lat) * lim); k.x = c0.x; k.z = c0.z; const st = P.wrap(k.m - c0.a), forte = Math.abs(Math.sin(st)) * k.v;
      const avanti = Math.cos(st) >= 0 ? c0.a : c0.a + Math.PI, dentro = Math.sign(f.lat) * (Math.cos(st) >= 0 ? 1 : -1) * .12;
      k.m = P.wrap(avanti + dentro); k.h = P.wrap(k.h + P.wrap(k.m - k.h) * .6); if (!k.grande) k.v *= Math.max(.45, 1 - forte / 32); if (forte > 5 && !k.grande) { this.ev('muro', k, { forte }); if (k.dir) { k.dir = 0; k.carica = 0; } } f = P.trova(k.x, k.z, f.idx); }
    let ds = f.s - k.s; if (ds > P.L / 2) ds -= P.L; if (ds < -P.L / 2) ds += P.L;
    const s0 = k.s; k.prog += ds; k.s = f.s; k.lat = f.lat; k.idx = f.idx;
    // --- salti giganti: chi passa il bordo vola sempre fino all'altra parte ---
    for (const t of P.salti) { const fa = (x => x > P.L / 2 ? x - P.L : x)(((k.s - t.da) % P.L + P.L) % P.L);
      if (!k.grande && ds > 0 && fa >= 0 && fa < ds + 3) { if (k.dir) { const l = this.livDer(k); if (l) this.dai(k, R.turboDerapata[l - 1], l); k.dir = 0; k.carica = 0; } k.y = Math.max(k.y, t.y0); Object.assign(k, { grande: t, aria: true, saltino: false, acro: false, volo: 0, vy: t.vy }); this.ev('salta', k); }
      else if (!k.grande && fa >= 0 && k.s < t.a && k.s > t.da) { const c0 = P.centro(t.a + 3, 0); Object.assign(k, { x: c0.x, z: c0.z, y: c0.y, h: c0.a, m: c0.a, v: 12, s: t.a + 3, lat: 0, idx: c0.idx, prog: k.prog + t.a + 3 - k.s, fermo: 0 }); this.ev('rimesso', k); } } // tornato indietro nel vuoto
    if (P.at(k.idx).tipo === 'ponte' && !k.grande && k.y < P.at(k.idx).y + .6 && P.suolo(k.s, k.lat) < -99) { k.cadendo = R.caduta; k.storto = 0; k.vy = Math.min(1.5, k.vy); k.aria = true; k.dir = 0; k.carica = 0; k.turbo = 0; this.ev('cade', k); this.buttato(k, 'ponte'); return; }
    // --- altezza, salti ---
    const g = P.suolo(k.s, k.lat);
    if (k.aria) { k.vy -= (k.grande ? k.grande.g : 27) * dt; k.y += k.vy * dt; k.volo = (k.volo || 0) + dt; if (k.y <= g) { k.y = g; k.aria = false; if (k.grande) { const bravo = k.acro && k.giravolta < .15; this.ev('atterra', k, { grande: true, bravo }); this.dai(k, bravo ? R.acrobazia.turbo : .5, bravo ? 3 : 1); k.grande = null; k.giravolta = 0; } else if (!k.saltino && k.volo > .3) { this.ev('atterra', k); this.dai(k, .6, 1); } k.saltino = false; k.volo = 0; k.vy = 0; } }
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
    if (k.sorte > 0) { k.sorte -= dt; if (k.sorte <= 0) { k.ogg = k.prossimo; this.ev('pronto', k); k.usoIA = .6 + this.caso() * 5 / this.liv.ogg * (1.15 - (k.bravo || 0)); } }
    if (c.mossa) this.usaMossa(k);
    if (c.usa && k.ogg && !gira && !(k.grande && k.ogg === 'mochi')) this.usa(k);
  }
  inScia(k) { const F = REGOLE.mosse.fulmine; for (const b of this.kart) if (b !== k && b.fulmine > 0) { const d = b.prog - k.prog; if (d > 2 && d < F.scia && Math.abs(b.lat - k.lat) < 2.2) return true; } return false; }
  segueDito(k, c, dt) { // c.corsia: a quanti metri dal centro vuole stare il dito (destra = +)
    const D = REGOLE.dito, q = this.P.at(k.idx + 4), lim = q.mezza - (q.tipo === 'ponte' ? .7 : D.bordo); if (c.corsia != null) k.meta = Math.max(-lim, Math.min(lim, c.corsia)); if (k.meta == null) k.meta = Math.max(-lim, Math.min(lim, k.lat));
    const v = Math.max(0, 1 - Math.hypot(k.bx, k.bz) / 5) * Math.min(1, k.v / 14) * D.traverso * (k.pil.man || 1) * (k.ariete > 0 ? REGOLE.mosse.ariete.curva : 1) * (k.dir ? .75 : 1), vuole = Math.max(-v, Math.min(v, (k.meta - k.lat) * D.pronto)); k.vl = (k.vl || 0) + (vuole - (k.vl || 0)) * (1 - Math.exp(-dt * 18)); k.st = k.vl / D.traverso;
  }
  premePulsanti(k, c, dt) { const B = REGOLE.pulsanti, d = Math.sign(c.sterzo); if (!d) k.st -= k.st * (1 - Math.exp(-dt * B.scende)); else { if (k.st * d < B.subito) k.st = d * B.subito; k.st = d * Math.min(1, k.st * d + dt * B.sale); } }
  dai(k, t, l) { k.turbo = Math.max(k.turbo, t * (k.pil.spinta || 1)); // chi ha più ripresa si tiene il turbo più a lungo
    this.ev('turbo', k, { l }); }

  colpisci(k, da, tipo) {
    if (k.inv > 0 || k.grande || k.cadendo > 0) return false; // in volo non si colpisce nessuno
    if (k.scudo > 0) { k.scudo = 0; k.inv = .6; this.ev('scoppia', k); return false; }
    k.testacoda = 1.15; k.inv = 3; k.turbo = 0; k.dir = 0; k.carica = 0; if (!k.aria) { k.vy = 5; k.aria = true; k.saltino = true; } this.ev('colpito', k, { da, con: tipo }); return true;
  }
  urti() {
    const K = this.kart, U = REGOLE.urti;
    for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) { const a = K[i], b = K[j], r = (a.ariete > 0) !== (b.ariete > 0) ? 2.15 : 1.75; const q0 = this.P.at(a.idx).a, sq = Math.sin(q0), cq = Math.cos(q0); let dx = b.x - a.x, dz = b.z - a.z; { const l = (dx * sq + dz * cq) * .3; dx -= l * sq; dz -= l * cq; } const d = Math.hypot(dx, dz) || .01; // i kart sono più lunghi che larghi
      if (d >= r || Math.abs(a.y - b.y) >= 1.4 || a.cadendo > 0 || b.cadendo > 0) continue;
      dx /= d; dz /= d; const o = r - d, pa = (a.pil.peso || 1) * (a.ariete > 0 ? 40 : 1), pb = (b.pil.peso || 1) * (b.ariete > 0 ? 40 : 1), qa = pb / (pa + pb), qb = pa / (pa + pb); a.x -= dx * o * qa; a.z -= dz * o * qa; b.x += dx * o * qb; b.z += dz * o * qb;
      if ((a.ariete > 0) !== (b.ariete > 0)) { const A = a.ariete > 0 ? a : b, B = A === a ? b : a; if (B.inv > 0 || B.grande || A.grande) continue; // ariete: chi viene toccato vola via di lato, sempre
        const lato = Math.sign(B.lat - A.lat) || 1, c0 = this.P.at(B.idx).a, f = REGOLE.mosse.ariete.spinta * Math.max(.75, Math.min(1.15, 1.2 / Math.sqrt(B.pil.peso || 1))); B.bx = -Math.cos(c0) * lato * f; B.bz = Math.sin(c0) * lato * f; B.v *= .7; B.turbo = 0; B.fulmine = 0; B.dir = 0; B.carica = 0; if (!B.aria) { B.vy = 4.5; B.aria = true; B.saltino = true; } B.spinto = 2.2; B.da = A; B.inv = .8; this.ev('travolto', B, { da: A }); continue; }
      // quanto ciascuno viene addosso all'altro, lungo la linea che li unisce
      const va = (Math.sin(a.m) * a.v + a.bx) * dx + (Math.cos(a.m) * a.v + a.bz) * dz, vb = (Math.sin(b.m) * b.v + b.bx) * dx + (Math.cos(b.m) * b.v + b.bz) * dz, rel = va - vb; if (rel <= 0) continue;
      const lungo = dx * sq + dz * cq, lx = dx - lungo * sq, lz = dz - lungo * cq; // parte del colpo lungo la strada e parte di fianco
      for (const [k, v] of [[a, -2 * qa], [b, 2 * qb]]) k.v = Math.max(0, Math.min(Math.max(k.v, REGOLE.velTurbo), k.v + v * lungo * rel * .55)); // da dietro: chi tampona frena, chi è davanti prende la spinta
      const chiave = i * 8 + j; this.botte ||= {}; if (rel > 2.5 && !a.grande && !b.grande) for (const k of [a, b]) if (k.fulmine > 0) { k.fulmine = 0; k.turbo = 0; this.ev('spento', k); } if (rel < U.minimo || a.grande || b.grande || this.t < (this.botte[chiave] || 0)) continue; this.botte[chiave] = this.t + U.pausa;
      const at = va > -vb ? a : b, su = at === a ? b : a, lato = Math.hypot(lx, lz), forte = Math.min(U.massimo, rel) * U.rimbalzo;
      for (const [k, s, m] of [[a, -1, qa], [b, 1, qb]]) { const f = k.inv > 0 && k !== at ? 0 : s * forte * m; k.bx += lx * f; k.bz += lz * f; }
      const spA = forte * lato * (at === a ? qa : qb), spS = forte * lato * (at === a ? qb : qa), male = lato > .5 && spA > spS * 1.15; // male: chi ha attaccato ne esce peggio dell'altro
      if (spS > 2.5 && !(su.inv > 0)) { su.spinto = 2; su.da = at; if (spS > 6) { su.dir = 0; su.carica = 0; } } if (male && spA > 2.5) { at.spinto = 2; at.da = su; at.v *= .82; at.dir = 0; at.carica = 0; }
      if (rel > 2.5) this.ev('urto', a.io ? a : b, { altro: a.io ? b : a, forte: rel, at, su, male, fianco: lato > .5 }); }
  }

  sorteggia(k) { if (this.lezione) return 'peperoncino'; const n = this.kart.length, q = (k.posto - 1) / (n - 1), c0 = q < .2 ? 0 : q < .65 ? 1 : 2, c = Math.min(2, c0 + (this.caso() < (k.pil.ogg || 0) ? 1 : 0)); let tot = 0; /* chi è bravo con gli oggetti pesca spesso come chi sta più indietro */ const e = Object.entries(OGGETTI); e.forEach(([, o]) => tot += o.p[c]); let r = this.caso() * tot; for (const [id, o] of e) { r -= o.p[c]; if (r < 0) return id; } return 'peperoncino'; }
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
    for (const b of this.pacchi) { if (b.via > 0) { b.via -= dt; continue; } for (const k of this.kart) if ((k.x - b.x) ** 2 + (k.z - b.z) ** 2 < 3.6 && Math.abs(k.y - b.y) < 2.6) { b.via = 5; this.ev('pacco', k, { b }); if (!k.ogg && k.sorte <= 0) { k.sorte = 1.1 * (1 - (k.pil.ogg || 0)); k.prossimo = this.sorteggia(k); } break; } }
    this.gomme = this.gomme.filter(g => { g.eta += dt; if (g.finto && g.eta > REGOLE.mosse.scambio.vita) return false; for (const k of this.kart) if ((g.finto ? k !== g.da : k !== g.da || g.eta > 1) && !k.aria && Math.abs(k.y - g.y) < 3 && (k.x - g.x) ** 2 + (k.z - g.z) ** 2 < (g.finto ? 4.2 : 2.2)) { if (k.ariete > 0) this.ev('esplode', k, { x: g.x, y: g.y, z: g.z }); else this.colpisci(k, g.da, g.finto ? 'finto' : 'mochi'); return false; } return true; });
    for (const l of this.lanci) { l.vita -= dt; l.prog += 47 * dt;
      if (l.a && l.a.prog < l.prog - 3) l.a = null;
      if (l.a) { const d = Math.max(1, l.a.prog - l.prog); if (d < 45) l.lat += (l.a.lat - l.lat) * Math.min(1, dt * 3.2); else l.lat += (0 - l.lat) * dt; } else l.lat += (0 - l.lat) * dt * .5;
      const s = (l.prog % P.L + P.L) % P.L, c = P.centro(s, l.lat); l.x = c.x; l.z = c.z; l.y = Math.max(c.y, P.suolo(s, l.lat));
      for (const k of this.kart) if (k !== l.da && (k.x - l.x) ** 2 + (k.z - l.z) ** 2 < 4.4 && Math.abs(k.y - l.y) < 2.4) { this.colpisci(k, l.da, 'shuriken'); this.ev('esplode', k, { x: l.x, y: l.y, z: l.z }); l.vita = 0; break; }
      if (l.vita > 0) this.gomme = this.gomme.filter(g => { if ((g.x - l.x) ** 2 + (g.z - l.z) ** 2 < 4 && Math.abs(g.y - l.y) < 3) { l.vita = 0; this.ev('esplode', null, { x: l.x, y: l.y, z: l.z }); return false; } return true; });
    }
    this.lanci = this.lanci.filter(l => l.vita > 0);
  }

  // ---- pilota automatico ----
  guida(k, dt) {
    const P = this.P, io = this.io; k.tCorsia -= dt;
    if (k.tCorsia <= 0) { k.tCorsia = 1.5 + this.caso() * 3; k.corsia = (this.caso() * 2 - 1) * 5; }
    // ognuno cerca il suo posto attorno al giocatore guidando meglio o peggio, mai correndo più di quanto può il suo pilota
    if (!k.io) { const v = this.liv, d = io.prog + v.meta - (k.rango || 0) * v.scala - k.prog, ultimo = this.giri * P.L - k.prog < P.L / 2, solo = this.lezione || io.arrivo != null; k.bravo = solo ? v.max : Math.max(v.min, Math.min(v.max, v.min + (v.max - v.min) * (.5 + d / 60))); k.elastico = solo || ultimo ? 1 : 1 + Math.max(-v.giu, Math.min(0, (d + 15) / 400)); } else k.bravo = 1;
    let cur = 0; for (let i = 3; i < 15; i++) cur += P.at(k.idx + i).curva; cur /= 12;
    let lane = Math.max(-5.5, Math.min(5.5, k.corsia * (.75 - .55 * k.bravo) + cur * 150));
    if (k.bravo > .5) { const pad = P.piastre.find(p => ((p.s - k.s + P.L) % P.L) < 45); if (pad) lane = pad.lat; else if (!k.ogg && k.sorte <= 0) { const b = this.pacchi.find(b => !b.via && ((b.s - k.s + P.L) % P.L) < 30); if (b) lane = Math.max(-5.8, Math.min(5.8, Math.round(k.lat / 2.9) * 2.9)); } } // chi guida bene punta piastre e pacchi
    for (const g of this.gomme) { const d = ((g.s - k.s) % P.L + P.L) % P.L; if (d < 26 && Math.abs(g.lat - k.lat) < 2 && (k.i * 7 + Math.floor(g.x)) % 10 < 7 * this.liv.ogg + 1) lane = g.lat + (k.lat >= g.lat ? 3.2 : -3.2); }
    for (const b of this.kart) if (b !== k) { let d = b.prog - k.prog; if (d > 0 && d < 9 && b.v < k.v + 1 && Math.abs(b.lat - k.lat) < 1.9) lane = Math.max(-6, Math.min(6, b.lat + (k.lat >= b.lat ? 2.8 : -2.8))); }
    { const q = P.at(k.idx + 10), p = P.at(k.idx), m = Math.min(q.mezza, p.mezza); if (m < P.MEZZA) { const l = Math.max(.8, m - 1.7); lane = Math.max(-l, Math.min(l, lane)); if (p.tipo !== 'ponte') k.storto = k.io || this.caso() > this.liv.sbaglia ? 0 : this.caso() < .5 ? -1 : 1; else if (k.storto && P.at(k.idx - 20).tipo === 'ponte') lane = k.storto * 9; } if (p.tipo === 'ponte' || q.tipo === 'ponte') { k.derIA = false; k.voglia = Math.floor(k.prog / 60); } }
    // contrasti: chi è accanto a uno più leggero, o messo fra lui e il vuoto, lo sperona; chi ha accanto uno molto più pesante si scosta
    k.tAtt -= dt; if (k.att > 0) k.att -= dt; let carico = 0;
    if (!k.io && !k.aria && !(k.testacoda > 0) && !this.lezione) { const q = P.at(k.idx), vic = this.kart.filter(b => b !== k && b.arrivo == null && !(b.cadendo > 0) && !b.grande && !(b.inv > 0) && !(this.t - b.caduto < REGOLE.urti.tregua) && Math.abs(b.prog - k.prog) < 2 && Math.abs(b.lat - k.lat) < 3.6).sort((a, b) => Math.abs(a.lat - k.lat) - Math.abs(b.lat - k.lat))[0];
      if (vic) { const verso = Math.sign(vic.lat - k.lat) || 1, pk = k.pil.peso || 1, pv = vic.pil.peso || 1, orlo = q.mezza - vic.lat * verso; // quanta strada resta all'altro dalla parte dove lo spingo
        if (k.att <= 0 && k.tAtt <= 0) { const conviene = (pk / pv) * (orlo < 3.5 ? 1.8 : 1) * (q.tipo === 'ponte' ? 1.5 : 1); k.tAtt = 2 + this.caso() * 4; if (conviene > .95 && this.caso() < this.liv.attacca) { k.att = .45; k.tAtt = 5 + this.caso() * 5; k.attV = verso; } }
        else if (k.att <= 0 && pv > pk * 1.4 && k.bravo > .5 && Math.abs(vic.lat - k.lat) < 3) { const m = q.mezza - 1.7; lane = Math.max(-m, Math.min(m, k.lat - verso * 2)); } } 
      if (k.att > 0) { carico = k.attV; k.derIA = false; } }
    // mossa speciale: la usa quando serve, e prima lampeggia per un attimo così si può schivare
    let mossa = false; if (!k.io && k.mossa >= 1 && !k.grande && !this.lezione) { k.tMossa = (k.tMossa || 0) + dt; const R = k.pil.ruolo || 0, tr = P.at(k.idx).tipo, vicini = f => this.kart.some(b => b !== k && b.arrivo == null && !(b.inv > 0) && f(b.prog - k.prog, Math.abs(b.lat - k.lat), b));
      if (k.preav > 0) { k.preav -= dt; if (k.preav <= 0) mossa = true; }
      else if (k.tMossa > 1 + k.i * .7 && !(k.testacoda > 0)) { let dritto = 0; for (let i = 0; i < 50; i += 5) dritto = Math.max(dritto, Math.abs(P.at(k.idx + i).curva));
        const ok = R === 0 ? vicini((d, l) => d > -3 && d < 9 && l < 4.5) : R === 1 ? dritto < .012 && !vicini((d, l) => d > 0 && d < 16 && l < 2) : vicini((d, l, b) => d > 4 && d < 70 && !!b.ogg) || k.tMossa > 14 && vicini((d) => d > 4 && d < 60); if (ok) { k.preav = REGOLE.mosse.avviso; this.ev('preavviso', k, { m: R }); } } }
    if (k.ariete > 0 && !k.io) { const v = this.kart.filter(b => b !== k && b.arrivo == null && !(b.cadendo > 0) && !(b.inv > 0) && b.prog - k.prog > -1.5 && b.prog - k.prog < 14).sort((a, b) => Math.abs(a.prog - k.prog) - Math.abs(b.prog - k.prog))[0], m = P.at(k.idx + 4).mezza - 1.6; if (v) { lane = Math.max(-m, Math.min(m, v.lat)); k.derIA = false; carico = 0; } }
    const storto = P.wrap(k.m - P.at(k.idx + 3).a), vuole = Math.abs(storto) > 1.1 ? Math.sign(storto) : (lane - k.lat) * .16 + storto * 1.5; // + destra
    let derapa = false, sterzo = vuole;
    if (k.derIA) { derapa = true; const d = k.dir || Math.sign(cur); if (Math.abs(cur) < (k.bravo > .5 ? .006 : .013) || this.livDer(k) === 3 || cur * d < 0 || k.v < 14) { k.derIA = false; } }
    else if (Math.abs(cur) > .024 - .016 * k.bravo && k.v > 18 && !k.dir && !k.aria && !k.testacoda && k.voglia !== Math.floor(k.prog / (60 - 42 * k.bravo))) { k.voglia = Math.floor(k.prog / (60 - 42 * k.bravo)); if (this.caso() < k.bravo) k.derIA = true; }
    if (k.grande && !k.acro && k.volo > .35 && k.volo < .4) { k.voglioAcro = this.caso() < k.bravo * .9; } if (k.grande) { derapa = !!k.voglioAcro && k.volo > .4 && k.volo < .5; k.derIA = false; }
    let usa = false;
    if (k.ogg && k.arrivo == null) { k.usoIA -= dt; if (k.usoIA <= 0) { usa = true; if (k.ogg === 'peperoncino' && Math.abs(cur) > .015) usa = false; if (k.ogg === 'shuriken' && k.posto === 1) usa = false; if (k.ogg === 'fumo' && k.posto < 3) usa = k.usoIA < -8; } }
    if (carico) { sterzo = carico; derapa = false; }
    return { sterzo: Math.max(-1, Math.min(1, sterzo)), derapa, usa, mossa };
  }
  risultati() { return this.classifica.map(k => { const v = Math.max(20, (k.prog + 30) / Math.max(1, this.t)); return { k, t: k.arrivo ?? this.t + (this.giri * this.P.L - k.prog) / v, stima: k.arrivo == null }; }).sort((a, b) => a.t - b.t); }
}
if (typeof module !== 'undefined') module.exports = { Gara, REGOLE, OGGETTI };
