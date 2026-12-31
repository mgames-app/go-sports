// DRAMMA: il tiro potente raccontato come in un cartone di calcio: primo piano, colpo, volo al rallentatore, sguardo del portiere.
// Solo sui tiri potenti vicino alla porta, e mai due volte di fila: altrimenti stanca e confonde.
const Dramma = (() => {
  const INK = '#17131f', PAUSA = 12, RARO = 5, PARATA = .95, GOL = 1.9, VOLO = 1.35, COLPO = .5, FINE = 1.02, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FORTE = ['#d81f2a', '#1e96e2'], CHIARO = ['#ee4a3c', '#58b8f5'], SCURO = ['#181a22', '#0d4a80'], lim = (v, a, b) => v < a ? a : v > b ? b : v, dolce = u => 1 - (1 - lim(u, 0, 1)) ** 3;
  const divisa = q => Scena.COLORI[q.sq] === 'b' ? 1 : 0; let Z = null, ultimo = -99, orologio = 0; const righe = Array.from({ length: 46 }, (_, i) => ({ y: Math.random(), l: .25 + Math.random() * .6, v: 2.2 + Math.random() * 2.6, w: Math.random() ** 2, o: Math.random(), c: i % 5 }));
  // chi, portiere = { tipo, sq }; durata = secondi di volo del tiro nel gioco
  function inizia(chi, portiere, durata, modo = 'tiro') { if (orologio - ultimo < (modo === 'acro' ? RARO : PAUSA)) return false; ultimo = orologio; Z = { modo, chi, portiere, t: calmo ? FINE : 0, durata, colpito: calmo, volo: 0 }; return true; }
  // la parata si racconta solo se ferma un tiro già raccontato; il gol usa i secondi in cui il gioco è già fermo
  function parata(alta) { if (!Z || Z.modo === 'para' || Z.modo === 'gol' || calmo) return false; Z = { modo: 'para', chi: Z.portiere, alta, t: 0 }; return true; }
  function gol(chi) { Z = calmo ? null : { modo: 'gol', chi, t: -.75 }; }
  // quanto deve correre il gioco: fermo nel primo piano, lento nel volo
  function passo(dv, S) { orologio += dv; if (!Z) return dv; Z.t += dv; if (Z.modo === 'gol') { if (Z.t > GOL) Z = null; return dv; } if (Z.modo === 'para') { if (Z.t < PARATA) return 0; Z = null; return dv; } if (!Z.colpito && Z.t >= COLPO) { Z.colpito = true; Suoni.fai('potente'); Suoni.fai('tiro', 1.8); Scena.scuoti(9); Effetti.colpo(45); } if (Z.t < FINE) return 0; const v = S.palla.volo; if (!v || v.tipo !== 'tiro') { Z = null; return dv; } Z.volo += dv; return dv * Math.min(1, Z.durata / VOLO); }
  const salta = () => { if (Z && (Z.modo === 'gol' || Z.modo === 'para')) { if (Z.t > .15) Z = null; return; } if (Z && Z.t < FINE && Z.t > .15) { if (!Z.colpito) Suoni.fai('potente'); Z.colpito = true; Z.t = FINE; } };
  // righe di velocità che scorrono dentro una zona già ritagliata
  function scorri(c, x, y, w, h, t, chiaro) { for (const r of righe) { const l = w * r.l, X = x + w - ((t * r.v * w + r.o * (w + l)) % (w + l)), s = 1.5 + r.w * h * .035; c.fillStyle = r.c === 0 ? '#ffe100' : r.c < 3 ? '#ffffff' : chiaro; c.globalAlpha = r.c < 3 ? .55 : .8; c.beginPath(); c.moveTo(X, y + r.y * h); c.lineTo(X + l, y + r.y * h - s); c.lineTo(X + l, y + r.y * h + s); c.fill(); } c.globalAlpha = 1; }
  const fascia = (c, y0, y1, W, p) => { c.beginPath(); c.moveTo(0, y0 + p); c.lineTo(W, y0 - p); c.lineTo(W, y1 - p); c.lineTo(0, y1 + p); c.closePath(); };
  function ritratto(c, q, x, y, h, n = 'faccia') { const F = FIGURE[q.tipo][n], w = F.w * h / F.h; c.drawImage(Figure.img[q.tipo + '-' + Scena.COLORI[q.sq]], F.x, F.y, F.w, F.h, x - w / 2, y, w, h); }
  function corpo(c, q, n, x, piedi, h) { Figure.disegna(c, { tipo: q.tipo, colore: Scena.COLORI[q.sq], n, x, y: piedi, scala: h / 190, f: 1 }); }
  function stella(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283 + .1, k = i & 1 ? .42 : .8 + (i * 7 % 5) * .09; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r * k, y + Math.sin(a) * r * k); } c.closePath(); c.fill(); }
  // figura che gira intorno al suo centro: rovesciata e tuffo
  function giro(c, q, n, x, y, h, a) { const s = h / 190; Figure.disegna(c, { tipo: q.tipo, colore: Scena.COLORI[q.sq], n, x, y: y + Figure.CENTRO * s * Figure.mis(q.tipo), scala: s, f: 1, centro: 1, gira: a }); }
  // raggi che girano, per i momenti in aria
  function raggi(c, x, y, R, t, col) { c.fillStyle = col; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + t * .5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); c.lineTo(x + Math.cos(a + .2) * R, y + Math.sin(a + .2) * R); c.fill(); } }
  const bordo = (c, y0, y1, W, p) => { c.strokeStyle = INK; c.lineWidth = 9; fascia(c, y0, y1, W, p); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); };
  function scenaParata(c, W, H) {
    const { chi, alta, t } = Z, a = dolce(t / .12), y0 = H * .5 - H * .36 * a, y1 = H * .5 + H * .36 * a, p = -H * .05, u = dolce(t / .3), x = W * (.4 + .08 * u + t * .02), y = H * (alta ? .53 : .56), bx = x + H * (alta ? .3 : .47), by = y - H * (alta ? .27 : .03);
    c.save(); if (!chi.sq) { c.translate(W, 0); c.scale(-1, 1); } c.fillStyle = `rgba(16,10,34,${.72 * a})`; c.fillRect(0, 0, W, H); fascia(c, y0, y1, W, p); c.save(); c.clip(); c.fillStyle = FORTE[divisa(chi)]; c.fillRect(0, 0, W, H); raggi(c, bx, by, W, t, CHIARO[divisa(chi)]); scorri(c, 0, y0 + p, W, y1 - y0 - p * 2, t, SCURO[divisa(chi)]);
    stella(c, bx, by, H * (.2 + .12 * dolce((t - .12) / .2)), '#fff'); stella(c, bx, by, H * (.13 + .08 * dolce((t - .12) / .2)), '#ffe100'); giro(c, chi, 'terra7', x, y, H * .66, alta ? -.35 : 0); Scena.pallone(bx, by, H * .07, t * 2);
    c.restore(); bordo(c, y0, y1, W, p); const l = Math.max(0, 1 - t / .1) * .8 + Math.max(0, (t - PARATA + .1) / .1) * .5; if (l > 0) { c.fillStyle = `rgba(255,255,255,${l})`; c.fillRect(0, 0, W, H); } c.restore();
  }
  // chi ha segnato, in una striscia: resta posto per la scritta «Goal!»
  function scenaGol(c, W, H) {
    const { chi, t } = Z; if (t < 0) return; const a = Math.min(dolce(t / .2), dolce((GOL - t) / .2)), y0 = H * .1, y1 = H * .62, p = H * .03, h = H * .62, via = W * (1 - a); c.save(); c.translate(chi.sq ? via : -via, 0); fascia(c, y0, y1, W, p); c.save(); c.clip(); c.fillStyle = FORTE[divisa(chi)]; c.fillRect(0, 0, W, H); const x = W * (chi.sq ? .82 : .18); raggi(c, x, H * .4, W * 1.2, t, CHIARO[divisa(chi)]); ritratto(c, chi, x, y0 + H * .02 - Math.abs(Math.sin(t * 9)) * H * .03, h, 'gioia'); c.restore(); bordo(c, y0, y1, W, p); c.restore();
  }
  function disegna(c, W, H) {
    if (!Z) return; if (Z.modo === 'para') return scenaParata(c, W, H); if (Z.modo === 'gol') return scenaGol(c, W, H); const { chi, portiere: por, t } = Z, forte = FORTE[divisa(chi)], scuro = SCURO[divisa(chi)];
    if (t < FINE) {      // primo piano, poi il colpo
      const col = t >= COLPO, a = dolce(t / .16), y0 = H * .5 - H * .36 * a, y1 = H * .5 + H * .36 * a, p = H * .05; c.save(); if (chi.sq) { c.translate(W, 0); c.scale(-1, 1); } c.fillStyle = `rgba(16,10,34,${.72 * a})`; c.fillRect(0, 0, W, H); fascia(c, y0, y1, W, p); c.save(); c.clip(); const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, scuro); g.addColorStop(.6, forte); g.addColorStop(1, scuro); c.fillStyle = g; c.fillRect(0, 0, W, H); scorri(c, 0, y0 - p, W, y1 - y0 + p * 2, t, scuro);
      if (!col) { const u = t / COLPO, h = H * 1.02; ritratto(c, chi, W * (.44 + .1 * dolce(u) + u * .015), y0 - p * .2 + (1 - a) * 40, h); }
      else if (Z.modo === 'acro') { const u = t - COLPO, g = dolce(u / .2), h = H * .6 * Math.min(1.12, 1 / Figure.mis(chi.tipo)), x = W * (.42 + u * .03), y = H * .5, bx = x + h * .36 + dolce((u - .1) / .3) * W * .5, by = y - h * .42 + dolce((u - .1) / .3) * H * .12; raggi(c, x, y, W, t, CHIARO[divisa(chi)]); if (u > .08) stella(c, x + h * .36, y - h * .42, H * (.12 + u * .5) * Math.max(0, 1.2 - u * 2), '#ffe100'); giro(c, chi, 'acro7', x, y, h, -1.5 * (1 - g) + u * .12); Scena.pallone(bx, by, H * .062, u * 3); }
      else { const u = t - COLPO, x = W * (.42 + u * .05), pie = y1 - H * .03, h = H * .66, bx = x + h * .56 + dolce(u / .3) * W * .5, by = pie - h * .3; if (u < .22) stella(c, x + h * .5, by, H * (.3 + u * 1.2), '#fff'); stella(c, x + h * .5, by, H * (.16 + u * .5) * Math.max(0, 1 - u * 2), '#ffe100'); corpo(c, chi, 'c4', x, pie, h); c.fillStyle = '#ffb01f'; c.beginPath(); c.moveTo(bx, by - H * .06); c.lineTo(x + h * .4, by); c.lineTo(bx, by + H * .06); c.fill(); Scena.pallone(bx, by, H * .062, .3); }
      c.restore(); c.strokeStyle = INK; c.lineWidth = 9; fascia(c, y0, y1, W, p); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); const l = Math.max(0, 1 - Math.abs(t - COLPO) / .07) + Math.max(0, (t - FINE + .1) / .1) * .7; if (l > 0) { c.fillStyle = `rgba(255,255,255,${Math.min(.85, l)})`; c.fillRect(0, 0, W, H); } c.restore(); return;
    }
    const u = Z.volo; if (u > .22 && u < 1.2) {      // lo sguardo del portiere, in una striscia in basso, dalla parte opposta alla porta
      const a = Math.min(dolce((u - .22) / .15), dolce((1.2 - u) / .12)), w = Math.min(W * .4, 340), h = H * .26, x = por.sq ? w * (a - 1) : W - w * a, y = H * .68, k = 18, via = () => { c.beginPath(); c.moveTo(por.sq ? -40 : x + k, y); c.lineTo(por.sq ? x + w : W + 40, y); c.lineTo(por.sq ? x + w - k : W + 40, y + h); c.lineTo(por.sq ? -40 : x, y + h); c.closePath(); }; c.save(); via(); c.save(); c.clip(); c.fillStyle = FORTE[divisa(por)]; c.fillRect(x - 50, y, w + 100, h); scorri(c, x - 50, y, w + 100, h, u * .6, SCURO[divisa(por)]); ritratto(c, por, x + w * .5 + u * 6, y - h * .55, h * 2.3); c.restore(); via(); c.strokeStyle = INK; c.lineWidth = 8; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); c.restore();
    }
  }
  return { inizia, parata, gol, passo, salta, disegna, get attivo() { return !!Z; }, get fermo() { return !!Z && Z.modo !== 'gol' && Z.t < (Z.modo === 'para' ? PARATA : FINE); }, get modo() { return Z && Z.modo; }, get volo() { return Z && (Z.modo === 'tiro' || Z.modo === 'acro') && Z.t >= FINE ? Math.min(1, Z.volo / .15) : 0; }, get t() { return Z ? Z.t : 0; }, azzera() { Z = null; ultimo = -99; orologio = 0; } };
})();
