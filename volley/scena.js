// Disegno: spiaggia, giocatori, palla, effetti.
// Vibrazione del telefono e scossa dello schermo: scelte comuni a tutto Go Sports (go-vibrazione, go-scossa: 1 o 0, accese se mancano)
const Effetti = (() => {
  const mem = {}, leggi = (k, d) => { try { return (localStorage.getItem(k) ?? mem[k] ?? d) === '1'; } catch { return (mem[k] ?? d) === '1'; } }, scrivi = (k, v) => { mem[k] = v ? '1' : '0'; try { localStorage.setItem(k, mem[k]); } catch {} };
  return {
    get vibrazione() { return leggi('go-vibrazione', '1'); }, set vibrazione(v) { scrivi('go-vibrazione', v); },
    get scossa() { return leggi('go-scossa', matchMedia('(prefers-reduced-motion:reduce)').matches ? '0' : '1'); }, set scossa(v) { scrivi('go-scossa', v); },
    get vibra() { return !!navigator.vibrate && matchMedia('(pointer:coarse)').matches; },      // iPhone e PC non vibrano: lì l'interruttore non serve
    colpo(ms) { if (this.vibrazione) navigator.vibrate?.(ms); },
  };
})();
const Scena = (() => {
  const cv = document.getElementById('c'), c = cv.getContext('2d');
  let W, H, k, ox, oy, sfondo, tempo = 0, scossa = 0, scritte = [], polvere = [], scia = [], film = null;
  const GIRATA = R.capriola.pronta + .04;
  const INK = '#17131f', CARTELLO = '"Dela Gothic One","Barlow Condensed",sans-serif';
  const PASSO = 37;      // strada fatta in ogni fotogramma di corsa da chi è di misura normale: così i piedi non scivolano
  const GRANDE = 1.12;      // misura dei personaggi rispetto al campo
  const COLORI = ['rosso', 'viola'];      // rosso = tu, viola = computer
  const TINTA = { vite: '#ff7a1a', cometa: '#8fe3ff', tripla: '#5ff0d0', terremoto: '#ff8a00' };
  // luoghi: a che altezza dell'immagine comincia il terreno, e se i piedi alzano polvere chiara invece di sabbia
  const LUOGHI = {      // terzo valore: un velo d'aria sugli sfondi fitti, così palla e giocatori staccano
    baia: [.698], pescatori: [.6908, 0, '#ffe3cc2e'], canyon: [.7046, 0, '#ffe0c048'], ciliegi: [.6908, 1, '#d4e8ff40'], tempio: [.6939, 1, '#dcf2e03c'], ghiaccio: [.6886, 1], vento: [.7099, 1, '#dcf0ff3c'], vulcano: [.695, 1, '#7d72b43c'],
    lanterne: [.6854, 0, '#26347c66'], giungla: [.695, 0, '#cdf3ef38'], terme: [.7003, 1], scuola: [.6897, 0, '#fff0d64c'], cielo: [.7046, 1]
  };
  let luogo = 'baia'; const fondale = n => n === 'baia' ? n : 'luogo-' + n;
  const img = {}, FILE = ['baia', 'palla', 'fuoco', 'cometa', 'scoppio', 'sabbia', 'fumo', 'mano', 'stella'];
  const attese = {};
  const prendi = f => attese[f] ??= new Promise((ok, no) => {
    const i = new Image(); let avif = !!window.GO_AVIF;      // il sito può servire copie più leggere; se mancano si torna al webp
    i.onload = () => { const pronta = () => { img[f] = i; ok(); }; i.decode ? i.decode().then(pronta, pronta) : pronta(); };
    i.onerror = () => { if (avif) { avif = false; i.src = `img-3f40e9f4/${f}.webp`; return; } delete attese[f]; no(new Error(f)); };
    i.src = `img-3f40e9f4/${f}.${avif ? 'avif' : 'webp'}`;
  });
  const carica = (avanti, file = FILE) => { let n = 0; return Promise.all(file.map(f => (f.startsWith('luogo-') ? prendi(f).catch(() => {}) : prendi(f)).then(() => avanti(++n / file.length)))); };
  // uno sfondo che non arriva non ferma la partita: si gioca sulla baia
  const squadre = (tipi, avanti = () => {}, dove) => carica(avanti, [...tipi.flatMap((t, i) => t.map(k => `${FIGURA(k)}-${COLORI[i]}`)), ...(dove ? [fondale(dove)] : [])]);      // solo chi è in campo
  // memoria: via gli atlanti già caricati di chi non serve più (quelli ancora in arrivo restano, si tolgono la volta dopo)
  const libera = tipi => { const serve = new Set(tipi.flatMap((t, i) => t.map(k => `${FIGURA(k)}-${COLORI[i]}`))); serve.add(fondale(luogo)); for (const f of Object.keys(img)) if (!FILE.includes(f) && !serve.has(f)) { delete img[f]; delete attese[f]; } };
  let foto = [];      // effetti disegnati: sabbia, fumo, scoppio, stella
  const X = x => ox + x * k, Y = y => oy - y * k;

  function misura(w, h) {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = w; H = h; cv.width = w * d; cv.height = h * d; c.setTransform(d, 0, 0, d, 0, 0);
    k = Math.min(w / 1720, h / 640); ox = w / 2; oy = h - Math.max(150 * k, Math.min(h * .27, 158));
    if (h < 480) { oy = h - 128 * Math.max(.8, Math.min(1, h / 390)) - 8; k = Math.min(k, oy / 530); }      // schermi bassi: la terra sta sopra i tasti (stessa misura in index.html)
    sfondo = document.createElement('canvas'); sfondo.width = w * d; sfondo.height = h * d;
    const s = sfondo.getContext('2d'); s.scale(d, d); dipingi(s);
  }
  function dipingi(s) {
    // il terreno dell'immagine si fa cominciare appena dietro il campo
    const i = img[fondale(luogo)] || img.baia, su = i === img.baia ? LUOGHI.baia[0] : LUOGHI[luogo][0], riva = oy - 30 * k, z = Math.max(W / i.width, (H - riva) / (i.height * (1 - su)), riva / (i.height * su));
    s.imageSmoothingQuality = 'high'; s.drawImage(i, (W - i.width * z) / 2, riva - i.height * su * z, i.width * z, i.height * z);
    const velo = i !== img.baia && LUOGHI[luogo][2]; if (velo) { s.fillStyle = velo; s.fillRect(0, 0, W, riva); }
    const gi = (x, y, z) => [X(x * (1 + z * .05)), y + z * 34 * k];
    s.beginPath(); [[-740, -.6], [740, -.6], [740, 1], [-740, 1]].forEach(([x, z], i) => s[i ? 'lineTo' : 'moveTo'](...gi(x, oy, z))); s.closePath();
    s.fillStyle = '#fff3cf80'; s.fill(); s.strokeStyle = '#c8322f'; s.lineWidth = 5 * k; s.lineJoin = 'round'; s.stroke();
  }

  const linea = (pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.stroke(); };
  // le pose non scattano: ogni valore insegue quello nuovo
  let dts = .016;
  const verso = (p, n, v, vel = 26) => p['_' + n] = p['_' + n] === undefined ? v : p['_' + n] + (v - p['_' + n]) * (1 - Math.exp(-dts * vel));
  const piedi = f => alto(f);
  // Quale fotogramma mostrare adesso. dx, dy spostano la figura perché le mani arrivino sulla palla.
  function posa(g, p, f) {
    const b = g.palla, s = g.squadre[p.sq], aria = p.y > 0, T = (n, dx = 0, dy = 0) => ({ n, dx, dy }), mia = nostra(g, s) && b.ultimo !== p;
    if (g.fase === 'battuta' && g.serve === p.sq && p.n === s.batte) {
      if (!g.lancio) return T('battuta1');
      const l = g.lancio.t; return T(l < .32 ? 'battuta2' : l < .5 ? 'salto1' : l < .62 ? 'salto2' : 'salto3', l < .62 ? 0 : -20);
    }
    if (p.T.solo) {                                // il boss ha le sue pose
      const z = g.scenetta;
      if (z) return z.tipo === 'furia' ? { ...T('battuta4'), gira: Math.sin(tempo * 60) * .02 } : T(z.t > 1 ? 'battuta4' : 'battuta5');
      if (p.magia === 'attacco' || p.armata) return aria ? T(p.vy > 200 ? 'salto2' : 'salto3', -20) : T('battuta4');
      if (p._botta > .2 && g.onda) return T('terra2');
    }
    if (p.stordito > 0) return { ...T('battuta7'), gira: Math.sin(tempo * 13) * .09 };
    if (g.lingua && g.lingua.p === p) return T('terra1');
    if (p.posa === 'festa') return aria || !p.n && Math.sin(tempo * 9) > 0 ? { ...T('battuta5'), salta: aria ? 0 : Math.sin(tempo * 9) * 34 } : T('battuta6');
    if (p.posa === 'triste' && !aria) return T('battuta7');
    if (p.posa === 'travolto') return { ...T('battuta8'), centro: 1, gira: (.45 - p.posaT) * -1.2, salta: Math.max(0, p.posaT) * 60 };
    if (p.posa === 'colpito' && !p.tuffo) return { ...T('battuta8'), centro: 1, gira: -.25 * Math.min(1, p.posaT * 4) };
    if (p.tuffo) { const u = Math.min(1, (p.colpoT || 0) / .1); return p.colpo > 0 ? { ...T('terra7'), alto: 14 + 38 * u, gira: (u - 1) * .35 } : { ...T('terra8'), alto: Math.max(0, Math.min(1, (p.aTerra - .22) / .12)) * 36 }; }
    if (aria && p.posa === 'muro') return T('salto8');
    if (p.giro > GIRATA) { const u = (R.capriola.dura - p.giro) / (R.capriola.dura - GIRATA); return { ...T('acro1'), centro: 1, gira: u * (1.7 - .7 * u) * Math.PI * 2 }; }      // torna dritto prima di colpire
    if (p.posa === 'rovescia') return { ...T('acro1'), centro: 1, gira: -(.45 - p.posaT) * 7 };
    if (p.magia === 'attacco') return p.T.mossa === 'terremoto' ? T('acro2', -42, 8) : { ...T('acro1'), centro: 1, gira: tempo * 16 };
    if (aria && p.armata) return T(p.vy > 200 ? 'salto2' : 'salto3', -20);
    if (aria) {
      if (p.posa === 'schiaccia') return p.posaT > .12 ? T(p.speciale ? 'acro2' : 'salto4', -42, 8) : T('salto5', -10);
      if (p.magia === 'muro' || p.posa === 'muro' || !mia && Math.abs(p.x) < 140 && p.vy > -500) return T('salto8');
      if (p.posa === 'alza') return T('terra6', -20);
      if (mia && Math.abs(p.x) < 460) return p.vy > 420 ? T('salto2', -8) : T('salto3', -20);
      return T(p.vy > 200 ? 'salto2' : 'salto6');
    }
    if (p.posa === 'schiaccia') return T('battuta3', -10);
    if (p.posa === 'alza') return T('terra6', -10);
    if (p.posa === 'bagher') return T('terra4', -26);
    if (p.posa === 'grida') return { ...T('battuta4'), gira: Math.sin(tempo * 60) * .02 };
    p._corre = Math.abs(p.vx) > (p._corre ? 40 : 95); if (p._corre) return T('corsa' + (1 + Math.floor(p.passo / (PASSO * misuraDi(p.tipo))) % 8));
    if (p.armata) return T('battuta4');
    if (g.fase === 'gioco' && attivoOra(g, p) && b.y < 340 && Math.abs(b.x - p.x) < 180) return toccaA(g, s) === 1 ? T('terra5', -14) : T('terra3', -18);
    if (p._botta > .35) return T('salto7');
    return T(g.fase === 'gioco' && !mia && b.sq !== p.sq && b.tocchi >= 2 ? 'terra2' : 'terra1');      // si abbassa quando sta per arrivare l'attacco
  }
  function figura(q, colore, alfa = 1) {
    const F = FOTO[q.tipo][q.n], im = img[FIGURA(q.tipo) + '-' + colore], w = largo(F), h = alto(F); if (!im) return; c.save(); c.globalAlpha = alfa;
    c.translate(X(q.x), Y(q.y)); c.scale(q.f * k * GRANDE * q.sx, k * GRANDE * q.sy);
    if (q.centro) { c.translate(0, -CENTRO[q.tipo]); if (q.gira) c.rotate(q.gira); c.translate(-F.bx, -F.by); }
    else c.rotate(q.gira || 0), c.translate(q.dx + (F.ax || 0) - F.bx, q.testa ? -130 - F.ty : -h);
    c.drawImage(im, F.x, F.y, F.w, F.h, 0, 0, w, h); c.restore();
  }
  // ombra morbida, disegnata una volta sola e poi stirata
  const sfuma = document.createElement('canvas'); sfuma.width = sfuma.height = 64; { const s = sfuma.getContext('2d'), r = s.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#1f1140'); r.addColorStop(.45, '#1f1140cc'); r.addColorStop(1, '#1f114000'); s.fillStyle = r; s.fillRect(0, 0, 64, 64); }
  function ombra(x, w, h, a) { c.globalAlpha = a; c.drawImage(sfuma, X(x) - w * k, oy + (4 - h) * k, w * 2 * k, h * 2 * k); c.globalAlpha = 1; }
  function giocatore(g, p, attivo) {
    let f = -p.lato; const colore = COLORI[p.sq], aria = p.y > 0;
    ombra(p.x, (p.tuffo ? 96 : 66 - Math.min(26, p.y * .1)), 13, .55 - Math.min(.25, p.y * .001));
    if (!aria && p._aria > 40) { p._botta = 1; effetto('sabbia', p.x, 14, 90, .3); } p._aria = p.y;
    p._botta = Math.max(0, (p._botta || 0) - dts * 5);
    const t = posa(g, p, f);
    if (p.tuffo && p.posa !== 'travolto') f = p.tuffo;
    else if (t.n.startsWith('corsa') && p.vx * f < -200) f = -f;      // se torna indietro in fretta si gira e corre
    const fermo = !aria && /terra[1235]|battuta1/.test(t.n) ? Math.sin(tempo * 4 + p.n * 2) * .012 : 0;
    const al = aria && !t.centro ? 1 + Math.min(.07, Math.abs(p.vy) / 11000) : 1 - p._botta * .13 + fermo;
    const q = { n: t.n, tipo: p.tipo, x: p.x, y: p.y + (t.alto || 0) + (t.salta || 0) + (t.dy || 0), f, dx: t.dx, centro: t.centro, gira: t.gira, testa: aria && !t.centro, sx: 1 / Math.sqrt(al), sy: al };
    q.dx = verso(p, 'dx', t.dx, 30);
    const m = p.contatto; if (m && (m.t += dts) < .3 && !t.centro) { const u = Math.max(0, 1 - Math.max(0, m.t - .06) / .24), largo = m.muro ? 80 : 45; q.x += clamp(m.x, -largo, largo) * u; if (aria) q.y += clamp(m.y, -40, 40) * u; }
    const o = p._ombre ??= [];                                       // scia di ombre nelle acrobazie
    if (p.giro > 0 || p.magia || p.tuffo || p.posa === 'rovescia') { if (!o.length || Math.hypot(o[o.length - 1].x - q.x, o[o.length - 1].y - q.y) > 16) o.push({ ...q, t: .22 }); }
    for (const z of o) z.t -= dts; while (o.length && (o[0].t <= 0 || o.length > 6)) o.shift();
    for (const z of o) figura(z, colore, z.t * 1.5);
    if (q.testa) { const F = FOTO[p.tipo][q.n]; q.y = Math.max(q.y, (alto(F) - 130 - F.ty) * GRANDE * q.sy); }      // allo stacco il piede spinge sulla sabbia, non ci entra dentro
    // cambio di posa: un colpetto elastico invece dello scatto secco (niente doppie immagini)
    if (p._posa !== q.n) { if (p._posa && !(p._posa.startsWith('corsa') && q.n.startsWith('corsa')) && !q.centro) p._molla = 1; p._posa = q.n; }
    if (p._molla > .02) { p._molla *= Math.exp(-dts * 16); const e = 1 - p._molla * .055; q.sy *= e; q.sx /= e; }
    figura(q, colore);
  }
  // Tutti i segnali sul giocatore stanno qui, nel cerchio sotto ai piedi (come nel calcio): chi si usa ha l'alone,
  // il colore cambia con la mossa speciale
  // Stessi colori del calcio: rosso acceso chi si usa, rosso sfumato il compagno, viola gli avversari, lampo bianco al cambio. Il giallo resta ai tempi
  let ultimoMio = null;
  function base(g, p, attivo) {
    const x = X(p.x), y = oy + 4 * k, R = (p.T.solo ? 92 : 58) * k * (misuraDi(p.tipo) > 1.05 ? 1.12 : 1), mio = attivo && !g.scuola?.t;
    if (mio && ultimoMio !== p) { ultimoMio = p; p._luce = 1; } p._luce = Math.max(0, (p._luce || 0) - dts * 2.2);
    const T = TINTA[p.T.mossa], magia = p.armata || p.magia ? !T || T === '#ffe100' ? '#ff8a00' : T : p.grido > 0 ? '#ff8a00' : '', luce = mio ? p._luce : 0;
    c.save(); c.translate(x, y); c.scale(1, .28); const cerchio = r => { c.beginPath(); c.arc(0, 0, r, 0, 7); };
    const sfuma = (r0, r1, ...f) => { const G = c.createRadialGradient(0, 0, r0, 0, 0, r1); f.forEach((v, i) => G.addColorStop(i / (f.length - 1), v)); c.fillStyle = G; cerchio(r1); c.fill(); };
    if (magia) { sfuma(R * .8, R * 1.8, magia + 'e6', magia + '66', magia + '00'); c.fillStyle = magia + 'd9'; }
    else if (mio) { const n = luce > .4 ? '255,255,255' : '255,59,48'; sfuma(R * .8, R * (1.8 + luce), `rgba(${n},.9)`, `rgba(${n},.4)`, `rgba(${n},0)`); c.fillStyle = 'rgba(255,59,48,.8)'; }
    else if (!p.sq) sfuma(0, R * 1.15, 'rgba(235,40,40,.9)', 'rgba(235,40,40,.85)', 'rgba(235,40,40,.6)', 'rgba(235,40,40,0)');
    else c.fillStyle = 'rgba(106,53,201,.65)';
    if (magia || mio || p.sq) { cerchio(R); c.fill(); c.lineWidth = 4 * k + 1.5; c.strokeStyle = magia ? '#fff' : mio ? '#ff5a4d' : '#6a35c9'; c.stroke(); }
    c.restore();
  }
  // Ombra del clone e lingua della rana
  function clone(g) {
    const k9 = g.clone; if (!k9) return; const p = k9.p, u = Math.min(1, k9.t * 6), dopo = k9.fatto ? Math.max(0, (k9.fatto - k9.t) / .35) : 1;
    c.fillStyle = '#17131f38'; c.beginPath(); c.ellipse(X(k9.x), oy + 4 * k, 46 * k, 8 * k, 0, 0, 7); c.fill();
    figura({ n: k9.fatto ? 'terra4' : 'terra3', tipo: p.tipo, x: k9.x, y: 0, f: -p.lato, dx: -18, sx: 1, sy: 1 }, COLORI[p.sq], .62 * u * dopo);
  }
  function lingua(g) {
    const l = g.lingua; if (!l) return; const p = l.p, b = g.palla, bocca = [X(p.x - p.lato * 34 * GRANDE), Y(p.y + 148 * GRANDE * misuraDi(p.tipo))], u = Math.min(1, l.t / .1), x = bocca[0] + (X(b.x) - bocca[0]) * u, y = bocca[1] + (Y(b.y) - bocca[1]) * u;
    for (const [w, col] of [[20, INK], [13, '#ff6f91']]) { c.strokeStyle = c.fillStyle = col; c.lineWidth = w * k + 1; c.lineCap = 'round'; c.beginPath(); c.moveTo(...bocca); c.quadraticCurveTo((bocca[0] + x) / 2, Math.min(bocca[1], y) - 30 * k * (1 - u), x, y); c.stroke(); c.beginPath(); c.arc(x, y, (w * .9 + 3) * k, 0, 7); c.fill(); }
  }
  function onda(g) {
    const o = g.onda; if (!o) return; const L = o.sq ? 1 : -1;
    if (Math.abs(o.x - (o.fumo ?? -99)) > 85) { o.fumo = o.x; effetto('sabbia', o.x * L, 8, 170, .45); if (Effetti.scossa) scossa = Math.max(scossa, 9); }
    for (const [w, col] of [[13, INK], [6, '#ff8a00']]) { c.strokeStyle = col; c.lineWidth = w * k + 1; c.lineJoin = 'miter'; c.beginPath(); for (let i = 0; i < 12; i++) c[i ? 'lineTo' : 'moveTo'](X(Math.max(0, o.x - i * 26) * L), oy + (i % 2 ? 9 : -5) * k); c.stroke(); }
  }
  // su erba, neve e pietra la nuvoletta di sabbia diventa polvere chiara
  const chiara = () => { if (!img.polvere && img.sabbia) { const s = img.sabbia, t = document.createElement('canvas'), q = t.getContext('2d'); t.width = s.width; t.height = s.height; q.drawImage(s, 0, 0); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = .72; q.fillStyle = '#f3f4fb'; q.fillRect(0, 0, t.width, t.height); img.polvere = t; } return !!img.polvere; };
  const effetto = (n, x, y, w, d, gira = 0) => foto.push({ n: n === 'sabbia' && LUOGHI[luogo][1] && chiara() ? 'polvere' : n, x, y, w, d, t: 0, gira });
  const effetti = (dietro, dt = 0) => {      // le stelle dei colpi stanno dietro ai giocatori, sabbia e fumo davanti
    foto = foto.filter(e => (e.t += dt) < e.d);
    for (const e of foto) { if ((e.n === 'stella') !== dietro) continue; const i = img[e.n], u = e.t / e.d, w = e.w * k * (.55 + .6 * Math.sqrt(u)), h = w * i.height / i.width; c.save(); c.globalAlpha = Math.min(1, (1 - u) * 2.2); c.translate(X(e.x), Y(e.y)); c.rotate(e.gira); c.drawImage(i, -w / 2, /scoppio|sabbia/.test(e.n) ? -h * .8 : -h / 2, w, h); c.restore(); }
  };

  const cerchioFinta = f => { const q = caduta(f); if (q) { c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.ellipse(X(q.x), oy + 4 * k, (22 + q.t * 26) * k, (7 + q.t * 7) * k, 0, 0, 7); c.stroke(); } };
  function manone(p) {
    const u = 1 + Math.sin(tempo * 20) * .04, m = img.mano;
    c.save(); c.translate(X(p.x - p.lato * 40), Y(p.y + 190)); c.scale(-p.lato * k * u, k * u);
    for (const [x, y] of [[-34, -22], [30, 6]]) c.drawImage(m, x - 62, y - 62, 124, 124 * m.height / m.width);
    c.restore();
  }
  const attivoOra = (g, p) => { const s = g.squadre[p.sq]; return s.g[s.attivo] === p && nostra(g, s); };

  // Nell'alzata la palla si tocca sopra la testa: il disegno la tiene più su, le regole non cambiano
  let su = 0, suMax = 90, dove = [0, 999];
  const rialza = b => b.y + su * suMax * (b.y < 108 ? Math.max(0, (b.y - R.palla) / (108 - R.palla)) : (z => z * z * (3 - 2 * z))(Math.max(0, 1 - (b.y - 108) / 300)));
  function alzata(g) {
    const b = g.palla, s = g.squadre[b.sq] || g.squadre[0], p = s.g[s.attivo], prima = b.tocchi === 1 && b.vy < 0 && b.x * s.lato > 0 && p.y <= 30 && !p.tuffo && !g.lingua && !g.clone, dopo = b.tocchi === 2 && b.alzata && b.vy > 0;
    const v = g.fase === 'gioco' && !b.cometa && (prima || dopo) ? 1 : 0; su += (v - su) * (1 - Math.exp(-dts * 14));
    if (prima) suMax = clamp(alto(FOTO[p.tipo].terra6) * GRANDE - 138, 40, 110);
  }
  function palla(v) {
    const r = R.palla * k, b = v.finta ? v : { ...v, y: rialza(v) };
    if (!b.finta) dove = [X(b.x), Y(b.y)];
    if (!b.finta && !b.cometa && b.y * k > oy - 4) { const x = X(b.x); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x, 8); c.lineTo(x - 11, 24); c.lineTo(x + 11, 24); c.fill(); }
    if (!b.finta) scia.forEach((s, i) => { const u = i / scia.length; c.globalAlpha = u * (s.f ? .4 : .3); c.fillStyle = s.f ? (s.c ? (i % 3 ? '#8fe3ff' : '#fff') : i % 3 ? '#ff7a1a' : '#ffe100') : '#fff'; c.beginPath(); c.arc(X(s.x) + (s.f ? Math.sin(i * 9) * 6 * k : 0), Y(s.y), r * (s.f ? .5 + u * .9 : u * .9), 0, 7); c.fill(); }); c.globalAlpha = 1;
    if (!b.finta) { ombra(v.x, Math.max(18, 42 - v.y * .03), 11, .8); }   // solo la palla vera fa ombra
    const col = b.cometa, fu = b.fuoco && !col, i = col ? img.cometa : fu ? img.fuoco : img.palla;
    c.save(); c.translate(X(b.x), Y(b.y));
    if (col || fu) {      // immagini con la scia: il centro della palla non è il centro dell'immagine
      const [cx, cy, dm] = col ? [.5, .83, .9] : [.79, .55, .37], w = r * 2.3 / dm, h = w * i.height / i.width;
      c.rotate(col ? (b.vy > 0 ? Math.PI : 0) : Math.atan2(-b.vy, b.vx)); c.drawImage(i, -w * cx, -h * cy, w, h);
    } else { c.beginPath(); c.arc(0, 0, r * 1.06 + 2.5, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#1b1830b0'; c.stroke(); c.rotate(b.rot);      // bordo bianco: stacca anche da lanterne, aquiloni e fogliame
      c.drawImage(i, -r * 1.06, -r * 1.06, r * 2.12, r * 2.12); }
    c.restore();
  }

  function rete() {
    const x = X(0), t = Y(R.rete), b = oy + 26 * k;
    c.fillStyle = '#ffffff59'; c.fillRect(x - 5 * k, t, 10 * k, (R.rete - 78) * k);
    c.strokeStyle = '#ffffffc0'; c.lineWidth = 1.2; c.beginPath(); for (let y = t + 14 * k; y < t + (R.rete - 78) * k; y += 13 * k) { c.moveTo(x - 6 * k, y); c.lineTo(x + 6 * k, y); } c.stroke();
    linea([[x, t - 4 * k], [x, b]], 11 * k, '#8d2323'); linea([[x - 2 * k, t], [x - 2 * k, b]], 4 * k, '#d8453f'); linea([[x, t - 4 * k], [x, t + 20 * k]], 15 * k, '#fff'); linea([[x, t + 3 * k], [x, t + 8 * k]], 15 * k, '#e02b2b');
  }

  function disegna(g, dt, opz) {
    tempo += dt; dts = dt; scossa *= Math.pow(.002, dt);
    c.save(); c.drawImage(sfondo, 0, 0, W, H);
    if (dt && scossa > .4 && Effetti.scossa) c.translate((Math.random() - .5) * scossa, (Math.random() - .5) * scossa);
    if (film && (film.t -= dt) <= 0) film = null;
    if (film) {                                  // mossa speciale: la scena si oscura e i raggi partono dal giocatore
      const u = Math.min(1, film.t / .35), fx = X(film.x), fy = Y(film.y);
      c.fillStyle = `rgba(31,17,64,${.72 * u})`; c.fillRect(-30, -30, W + 60, H + 60);
      c.fillStyle = film.col; c.globalAlpha = .55 * u;
      for (let i = 0; i < 18; i++) { const a = i * .349 + Math.sin(i * 7) * .12, r = (90 + (i * 37 % 60)) * k, w = .025 + (i % 3) * .012; c.beginPath(); c.moveTo(fx + Math.cos(a) * r, fy + Math.sin(a) * r); c.lineTo(fx + Math.cos(a - w) * W, fy + Math.sin(a - w) * W); c.lineTo(fx + Math.cos(a + w) * W, fy + Math.sin(a + w) * W); c.fill(); }
      c.globalAlpha = 1;
    }
    const b = g.palla, s0 = g.squadre[0], io = s0.livello === null;
    const vista = g.scuola ? [s0] : g.squadre;             // nella lezione il campo di là è vuoto
    for (const s of vista) for (const p of s.g) base(g, p, io && !s.i && s.g[s.attivo] === p);
    if (g.fase === 'gioco') {
      const q = caduta(b);
      if (q && q.t > .05) {
        const fu = Math.abs(q.x) > R.campo + 12, x = X(Math.max(-815, Math.min(815, q.x)));
        c.strokeStyle = '#fff'; c.lineWidth = 4;
        if (fu) { c.beginPath(); c.moveTo(x - 10, oy - 5); c.lineTo(x + 10, oy + 11); c.moveTo(x + 10, oy - 5); c.lineTo(x - 10, oy + 11); c.stroke(); if (io && opz.aiuti && q.x < 0 && b.sq === 1) testo(tr('Fuori, lasciala'), x + 44, oy - 22, 17, '#fff'); }
        else { c.beginPath(); c.ellipse(x, oy + 4 * k, (22 + q.t * 26) * k, (7 + q.t * 7) * k, 0, 0, 7); c.strokeStyle = INK; c.lineWidth = 8; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke(); }
      }
      const p = s0.g[s0.attivo];
      if (io && p.y > 30 && nostra(g, s0)) {      // mirino della schiacciata
        const d = opz.x < -.5 ? 190 : opz.y > .45 ? 660 : opz.y < -.45 ? 260 : 460;
        c.fillStyle = '#ffe100'; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.ellipse(X(d), oy + 4 * k, 46 * k, 13 * k, 0, 0, 7); c.fill(); c.stroke();
        if (d === 660 && H < 480) { const y = H - 192 * Math.max(.8, Math.min(1, H / 390)); c.beginPath(); c.moveTo(X(d) - 13, y - 17); c.lineTo(X(d) + 13, y - 17); c.lineTo(X(d), y); c.closePath(); c.fill(); c.stroke(); }      // sui telefoni il tiro lungo cade dietro il tasto Tuffo: lo indica una freccia sopra
      }
    }
    if (g.fase === 'gioco') { if (Math.hypot(b.vx, b.vy) > 780 || b.fuoco) scia.push({ x: b.x, y: rialza(b), f: b.fuoco || b.cometa, c: b.cometa }); else scia.shift(); if (scia.length > (b.fuoco ? 16 : 9)) scia.shift(); } else scia = [];
    alzata(g); effetti(true, dt);
    for (const s of vista) if (s.g[1]) giocatore(g, s.g[1], io && !s.i && s.attivo === 1);
    onda(g); clone(g); rete();
    for (const s of vista) giocatore(g, s.g[0], io && !s.i && s.attivo === 0);
    for (const f of g.finte) { cerchioFinta(f); palla({ ...f, finta: true }); }
    lingua(g); palla(b);
    for (const s of g.squadre) for (const p of s.g) if (p.magia === 'muro' && p.y > 0) manone(p);
    effetti(false);
    polvere = polvere.filter(p => (p.t -= dt) > 0);
    for (const p of polvere) { p.vy -= 900 * dt * p.g; p.x += p.vx * dt; p.y += p.vy * dt; c.globalAlpha = Math.min(1, p.t * 3); c.fillStyle = p.col; c.beginPath(); c.arc(X(p.x), Y(p.y), p.r * k, 0, 7); c.fill(); } c.globalAlpha = 1;
    if (g.fase === 'battuta' && g.serve === 0 && io && g.lancio) {      // il cerchio si chiude sulla palla: è il momento
      const e = R.battuta.contatto - g.lancio.t, r = R.palla * k, ok = Math.abs(e) <= R.battuta.perfetta * 1.4;
      c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.arc(X(b.x), Y(b.y), r + 5 + Math.max(0, e) * 130, 0, 7); c.stroke(); c.strokeStyle = ok ? '#ffe100' : e < 0 ? '#e02b2b' : '#fff'; c.lineWidth = 5; c.stroke();
      c.fillStyle = '#ffe100'; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.ellipse(X(opz.y > .45 ? 670 : opz.y < -.45 ? 320 : 560), oy + 4 * k, 46 * k, 13 * k, 0, 0, 7); c.fill(); c.stroke();
      if (e > .1 && !g.scuola) testo(tr('Batti quando il cerchio si chiude'), Math.max(200, X(-560)), Y(480), 18, '#fff');
    } else if (g.fase === 'battuta' && g.serve === 0 && io && !g.scenetta && !(g.scuola && g.scuola.salto)) {
      const x = Math.max(16, X(-715) - 60 * k), w = 240 * k + 60, y = Y(310), f = barra(g), Z = zone(g), [za, zz] = Z.giallo;
      c.fillStyle = INK; c.beginPath(); c.roundRect(x - 5, y - 5, w + 10, 28, 10); c.fill();
      c.fillStyle = '#6fd6d2'; c.fillRect(x, y, w, 18); c.fillStyle = '#e02b2b'; c.fillRect(x, y, w * CORTA, 18); c.fillStyle = '#e02b2b'; c.fillRect(x + w * Z.fuori, y, w * (1 - Z.fuori), 18); c.fillStyle = '#ffe100'; c.fillRect(x + w * za, y, w * (zz - za), 18);
      c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.roundRect(x + w * f - 4, y - 9, 8, 36, 4); c.fill(); c.stroke();
      if (!g.scuola) testo(tr('Batti sul giallo, o Lancia'), Math.max(150, x + w / 2 + 8), y - 18, 18, '#fff');
    }
    // aiuto: un cerchio si stringe attorno alla palla, il tasto si preme quando la tocca
    const A = io && opz.aiuti && !film ? aiuto(g, s0) : null;
    if (A && A.manca < .85 && !(s0.g[s0.attivo].colpo > 0)) {
      const m = Math.max(0, A.manca), ok = m < .09, x = X(b.x), y = Math.max(R.palla * k + 12, Y(rialza(b))), r = R.palla * k + 5 + m * 95, col = A.tasto === 'salta' ? '#fff' : '#ff5a4d';
      c.globalAlpha = Math.min(1, (.85 - A.manca) * 7); c.strokeStyle = INK; c.lineWidth = ok ? 13 : 9; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.strokeStyle = ok ? '#ffe100' : col; c.lineWidth = ok ? 8 : 5; c.stroke();
      const s = A.tasto === 'salta' ? tr('Salta') : A.tasto === 'tuffo' ? tr('Tuffo') : s0.g[s0.attivo].y > 30 ? tr('Schiaccia') : A.tasto === 'morbido' ? tr('Morbido') : tr('Forte');
      testo(s, Math.max(60, Math.min(W - 60, x)), y - r - 10 < 26 ? y + r + 26 : y - r - 10, 21, ok ? '#ffe100' : '#fff'); c.globalAlpha = 1;
    }
    scritte = scritte.filter(s => (s.t += dt) < s.d);
    for (const s of scritte) { const u = Math.min(1, s.t / .12), z = 1.5 - u * .5; c.globalAlpha = Math.min(1, (s.d - s.t) * 4); testo(s.s, s.x === null ? W / 2 : Math.max(20 + s.s.length * s.g * .34, Math.min(W - 20 - s.s.length * s.g * .34, X(s.x))), (s.x === null ? H * .33 : Math.max(76, Y(s.y))) - s.t * 26, s.g * z, s.col); } c.globalAlpha = 1;
    if (film) testo(film.s, Math.max(24 + film.s.length * 16.5, Math.min(W - 24 - film.s.length * 16.5, X(film.x + (film.x < 0 ? -300 : 300)))), Math.max(100, Y(film.y) - 70 * k), 46 * (1 + Math.max(0, film.t - .6) * 3), film.col);
    c.restore();
  }
  function testo(s, x, y, g, col) { c.font = `${g * .84}px ${CARTELLO}`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = g * .24; c.strokeStyle = INK; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }
  return {
    get palla() { return dove; }, scorda: () => { for (const f in attese) if (!img[f]) delete attese[f]; },
    libera, misura, luogo: n => { n = LUOGHI[n] ? n : 'baia'; if (n === luogo) return; luogo = n; if (sfondo) misura(W, H); }, fondale, disegna, carica, img, squadre, effetto, dimentica: () => { scia = []; polvere = []; film = null; }, cinema: (s, col, x, y) => { film = { s, col, x, y, t: .75 }; }, pulisci: () => { scritte = []; foto = []; },
    scrivi: (s, x, y, g = 24, col = '#fff', d = .9) => scritte.push({ s, x, y, g, col, d, t: 0 }),
    scuoti: n => { if (Effetti.scossa) scossa = Math.max(scossa, n); else scossa = 0; },
    sabbia: (x, y, n, col = LUOGHI[luogo][1] ? '#f3f4fb' : '#ffe2a0', f = 1, g = 1) => { for (let i = 0; i < n; i++) polvere.push({ x, y: y + 4, vx: (Math.random() - .5) * 420 * f, vy: Math.random() * 330 * f, r: 3 + Math.random() * 6, t: .3 + Math.random() * .4, col, g }); },
  };
})();
