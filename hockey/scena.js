// Disegno: palazzetto, pista in prospettiva, porte, figure, disco, effetti.
const Scena = (() => {
  const cv = document.getElementById('c'), c = cv.getContext('2d'), { INK, TINTA } = Figure, G = .82, VISTA = 1380, CARTELLO = '"Dela Gothic One","Barlow Condensed",sans-serif', calmo = matchMedia('(prefers-reduced-motion:reduce)');
  const COL = ['rosso', 'viola'], img = {}; let W, H, k, cx, base, prof, alto, tempo = 0, scossa = 0, sfondo, folla = [], pista, neve = [], scritte = [], foto = [], scia = [], onde = [], film = null, gioia = 0, segni = [], cam = 0, camV = 0, lato = 0, sinistra = 0, giri = [], stadio = STADI[4], quale = 4, ultimaMisura;
  const carica = (nomi, avanti = () => {}) => { let n = 0; return Promise.all(nomi.map(f => img[f] ? avanti(++n / nomi.length) : new Promise((ok, no) => { const i = new Image(); i.onload = () => { const p = () => { img[f] = i; avanti(++n / nomi.length); ok(); }; i.decode ? i.decode().then(p, p) : p(); }; i.onerror = () => no(new Error(f)); i.src = `img-718fa0c8/${f}.${window.GO_AVIF ? 'avif' : 'webp'}`; }))); };
  const S = z => 1 - .2 * z / R.largo, X = (x, z) => cx + x * k * S(z) - cam * k, Y = (z, y = 0) => base - prof * z / R.largo - y * k * S(z), P = (x, z, y) => [X(x, z), Y(z, y)];

  function misura(w, h, fascia) {
    ultimaMisura = [w, h, fascia]; const d = Math.min(devicePixelRatio || 1, 2); W = w; H = h; cv.width = w * d; cv.height = h * d; c.setTransform(d, 0, 0, d, 0, 0);
    k = Math.min(w / VISTA, (h - fascia - 96) / 270); sinistra = Math.max(0, R.lungo + 84 - w / 2 / k); lato = sinistra + 132 / k;      // a destra si va oltre, così i tasti non coprono la porta da attaccare
    cam = camV = 0; cx = w / 2; base = h - fascia - 16; prof = Math.max(150 * k, Math.min(base - 118, R.largo * .78 * k)); alto = base - prof;
    const tela = () => { const t = document.createElement('canvas'); t.width = W * d; t.height = h * d; const s = t.getContext('2d'); s.scale(d, d); return [t, s]; };
    // la telecamera segue il disco: i fondali sono più larghi dello schermo
    W = w + 2 * lato * k; cx = W / 2; let s; [sfondo, s] = tela(); fondale(s); folla = stadio.cosa !== 'palazzetto' || img[stadio.img] ? [] : [0, 1].map(n => { const [t, q] = tela(); pubblico(q, n); return t; }); [pista, s] = tela(); ghiaccio(s); W = w; cx = w / 2;
  }
  const giro = () => { const p = [], A = R.angolo, r = R.lungo, Z = R.largo; for (const [x, z, a] of [[r - A, A, -90], [r - A, Z - A, 0], [A - r, Z - A, 90], [A - r, A, 180]]) for (let i = 0; i <= 9; i++) { const t = (a + i * 10) * Math.PI / 180; p.push([x + Math.cos(t) * A, z + Math.sin(t) * A]); } return p; };
  const via = (s, pts) => { s.beginPath(); pts.forEach((p, i) => s[i ? 'lineTo' : 'moveTo'](p[0], p[1])); };
  function fondale(s) {
    const i = img[stadio.img]; if (!i) return stadio.cosa === 'palazzetto' ? arena(s) : Stadi.dipingi(s, stadio, W, H, alto - 24 * k, clamp(alto / 118, 1, 2.6));
    const y = alto + 6, z = Math.max(W / i.width, y / i.height); s.fillStyle = stadio.neve; s.fillRect(0, 0, W, H); s.drawImage(i, (W - i.width * z) / 2, y - i.height * z, i.width * z, i.height * z);
  }
  // miniatura dello stadio per la schermata della coppa
  const minia = {}; function miniatura(n) { if (minia[n]) return minia[n]; const t = document.createElement('canvas'); t.width = 292; t.height = 224; const s = t.getContext('2d'), st = STADI[n], i = img[st.img]; if (i) { const z = Math.max(292 / i.width, 224 / i.height); s.drawImage(i, 146 - i.width * z / 2, 224 - i.height * z, i.width * z, i.height * z); return minia[n] = t.toDataURL('image/jpeg', .8); } Stadi.dipingi(s, st, 292, 224, 196, 1.7); if (st.cosa === 'palazzetto') { s.globalAlpha = .4; for (let r = 0; r < 4; r++) for (let q = -1; q < 7; q++) s.drawImage(img.facce, ((q * 7 + r * 5) % 12 + 12) % 12 * 192, (q > 2 ? 1 : 0) * 192, 192, 192, q * 48 + r % 2 * 24, r * 46, 60, 60); s.globalAlpha = 1; } return minia[n] = t.toDataURL('image/jpeg', .8); }
  async function scegliStadio(n) { const st = STADI[n]; if (st.img && !img[st.img]) await carica([st.img]).catch(() => {}); if (n === quale) return; quale = n; stadio = st; if (ultimaMisura) misura(...ultimaMisura); }
  function arena(s) {
    const g = s.createLinearGradient(0, 0, 0, alto); g.addColorStop(0, '#2a1a5e'); g.addColorStop(1, '#4a2fa0'); s.fillStyle = g; s.fillRect(0, 0, W, H);
    const m = s.createLinearGradient(0, 0, W, 0); m.addColorStop(0, '#8a2a4a80'); m.addColorStop(.48, '#e02b2b00'); m.addColorStop(.52, '#7a3fe000'); m.addColorStop(1, '#5a3fa880'); s.fillStyle = m; s.fillRect(0, 0, W, H);
  }
  // sugli spalti ci sono i personaggi di Go Sports: rossi dalla parte tua, viola dall'altra
  function pubblico(s, n) {
    const q = Math.max(30, 82 * k), righe = Math.ceil(alto / (q * .56)) + 1, sotto = -Math.ceil(prof / (q * .56)); s.filter = `blur(${(1.6 * k / .47).toFixed(1)}px)`;
    for (let r = righe; r >= sotto; r--) { const y = alto - 34 * k - q * .8 - r * q * .56, passo = q * .84; let i = 0; for (let x = -passo + Math.abs(r % 2) * passo / 2; x < W + passo; x += passo, i++) { if (Math.abs(i + r) % 2 !== n) continue; const chi = ((i * 7 + r * 5 + (i * r) % 3) % 12 + 12) % 12, v = x + q / 2 > W / 2 ? 1 : 0; s.save(); s.translate(x + q / 2, y); if (v) s.scale(-1, 1); s.drawImage(img.facce, chi * 192, v * 192, 192, 192, -q / 2, 0, q, q); s.restore(); } }
    s.filter = 'none'; s.globalCompositeOperation = 'source-atop'; const g = s.createLinearGradient(0, 0, 0, alto); g.addColorStop(0, '#1a1236f4'); g.addColorStop(1, '#221a44d8'); s.fillStyle = g; s.fillRect(0, 0, W, H);
  }
  function ghiaccio(s) {
    const o = giro().map(([x, z]) => P(x, z)), dietro = giro().filter(p => p[1] > R.largo / 2 - 60).sort((a, b) => b[0] - a[0]), hb = 50;
    // fascia dei tasti
    s.fillStyle = stadio.fascia; s.fillRect(0, base - 4, W, H); s.lineWidth = 4; s.strokeStyle = INK; for (const [y, col] of [[13, stadio.sponda], [8, '#fff']]) { via(s, o.map(q => [q[0], q[1] + y])); s.closePath(); s.fillStyle = col; s.fill(); s.stroke(); }
    // sponda di fondo
    const giuB = dietro.map(([x, z]) => P(x, z)), suB = dietro.map(([x, z]) => P(x, z, hb)); via(s, [...giuB, ...suB.reverse()]); s.closePath(); s.fillStyle = '#fff'; s.fill(); s.lineWidth = 4; s.lineJoin = 'round'; s.strokeStyle = INK; s.stroke();
    via(s, [...giuB, ...dietro.map(([x, z]) => P(x, z, 9)).reverse()]); s.closePath(); s.fillStyle = stadio.sponda; s.fill();
    via(s, o); s.closePath(); const g = s.createLinearGradient(0, alto, 0, base); g.addColorStop(0, stadio.ghiaccio[0]); g.addColorStop(1, stadio.ghiaccio[1]); s.fillStyle = g; s.fill(); s.lineWidth = 4; s.stroke(); s.save(); s.clip();
    const fascia = (x1, x2, col) => { via(s, [P(x1, 0), P(x2, 0), P(x2, R.largo), P(x1, R.largo)]); s.closePath(); s.fillStyle = col; s.fill(); }, tondo = (x, z, r, col, w) => { via(s, Array.from({ length: 41 }, (_, i) => P(x + Math.cos(i * Math.PI / 20) * r, z + Math.sin(i * Math.PI / 20) * r))); if (w) { s.strokeStyle = col; s.lineWidth = w * k; s.stroke(); } else { s.fillStyle = col; s.fill(); } };
    fascia(-900, -270, '#e02b2b14'); fascia(270, 900, '#7a3fe01a');
    fascia(-7, 7, '#e0454f'); for (const x of [-270, 270]) fascia(x - 8, x + 8, '#3f7fe0'); tondo(0, R.centro, 95, '#3f7fe0', 6); tondo(0, R.centro, 9, '#3f7fe0');
    for (const x of [-520, 520]) for (const z of [105, 335]) { tondo(x, z, 9, '#e0454f'); }
    for (const v of [-1, 1]) { fascia(v * 744, v * 749, '#e0454f'); via(s, Array.from({ length: 21 }, (_, i) => P(v * (746 - Math.cos((i - 10) * Math.PI / 20) * 105), R.centro + Math.sin((i - 10) * Math.PI / 20) * 118))); s.fillStyle = v < 0 ? '#e02b2b40' : '#7a3fe04a'; s.fill(); s.strokeStyle = '#e0454f'; s.lineWidth = 4 * k; s.stroke(); }
    s.fillStyle = '#ffffff70'; for (const [x, z, l] of [[-420, 300, 210], [120, 380, 170], [360, 90, 230], [-200, 70, 160]]) { via(s, [P(x, z), P(x + l, z + 26), P(x + l + 26, z + 26), P(x + 34, z)]); s.closePath(); s.fill(); }
    s.restore();
  }
  function porta(v, davanti) {      // la rete sta fuori dalla pista; v = -1 la tua, 1 la loro
    const a = v * R.lungo, b = v * (R.lungo + 62), z1 = R.centro - R.porta, z2 = R.centro + R.porta, h = 112, col = v < 0 ? TINTA[0] : TINTA[1], tubo = (pts) => { for (const [w, q] of [[13, INK], [7, col]]) { via(c, pts); c.lineWidth = w * k + 1; c.strokeStyle = q; c.lineCap = c.lineJoin = 'round'; c.stroke(); } };
    const rete = (A, B, C, D) => { c.strokeStyle = '#ffffffb0'; c.lineWidth = 1.2; c.beginPath(); const m = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; for (let i = 0; i <= 6; i++) { const u = i / 6; c.moveTo(...m(A, B, u)); c.lineTo(...m(D, C, u)); c.moveTo(...m(A, D, u)); c.lineTo(...m(B, C, u)); } c.stroke(); };
    if (!davanti) {
      via(c, [P(a, z1), P(a, z2), P(b, z2 - 12), P(b, z1 + 12)]); c.closePath(); c.fillStyle = '#d5effc'; c.fill();
      via(c, [P(a, z2), P(b, z2 - 12), P(b, z2 - 12, h * .7), P(a, z2, h)]); c.closePath(); c.fillStyle = '#17131f50'; c.fill(); rete(P(a, z2), P(b, z2 - 12), P(b, z2 - 12, h * .7), P(a, z2, h));
      via(c, [P(b, z1 + 12), P(b, z2 - 12), P(b, z2 - 12, h * .7), P(b, z1 + 12, h * .7)]); c.closePath(); c.fillStyle = '#17131f40'; c.fill(); rete(P(b, z1 + 12), P(b, z2 - 12), P(b, z2 - 12, h * .7), P(b, z1 + 12, h * .7)); tubo([P(a, z2), P(a, z2, h)]);
    } else { rete(P(a, z1), P(b, z1 + 12), P(b, z1 + 12, h * .7), P(a, z1, h)); rete(P(a, z1, h), P(a, z2, h), P(b, z2 - 12, h * .7), P(b, z1 + 12, h * .7)); tubo([P(b, z1 + 12), P(b, z1 + 12, h * .7), P(a, z1, h)]); tubo([P(a, z2, h), P(a, z1, h), P(a, z1)]); }
  }
  // --- figure ---
  const ombra = (x, z, r, a = .28) => { c.fillStyle = `rgba(40,30,90,${a})`; c.beginPath(); c.ellipse(X(x, z), Y(z), r * k * S(z), r * .3 * k * S(z), 0, 0, 7); c.fill(); };
  // L'UNICO segnale sui giocatori è il cerchio sotto ai piedi, senza aloni. Deve saltare all'occhio solo chi comandi:
  // tu = rosso pieno col bordo bianco (giallo col potenziamento); compagno = velo rosso trasparente, senza bordo; avversari = niente, li dice il colore dei vestiti.
  // Chi porta il disco lo dice il disco: vedi disco(). Lampo bianco quando passi a un altro. Mentre carichi il tiro un secondo bordo si riempie di bianco, giallo quando è al massimo
  const CERCHI = { tu: ['#ff3b30', '#fff'], forte: ['#ffcd00', '#fff'], compagno: ['rgba(235,40,40,.28)'], gelo: ['rgba(120,205,255,.8)', '#e8f7ff'] };
  function base_(p, chi, r, carica = null, luce = 0) {
    const x = X(p.x, p.z), y = Y(p.z), q = k * S(p.z), [dentro, bordo] = CERCHI[chi], giro = (r, col, w, u = 1) => { c.beginPath(); c.ellipse(x, y, r * q, r * .38 * q, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * u); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
    c.beginPath(); c.ellipse(x, y, r * q, r * .38 * q, 0, 0, 7); c.fillStyle = dentro; c.fill(); if (luce > 0) { c.fillStyle = `rgba(255,255,255,${luce * .9})`; c.fill(); }
    if (bordo) { giro(r + 2, INK, 6); giro(r + 2, bordo, 3.5); } if (carica !== null) { giro(r + 16, INK, 9); giro(r + 16, carica >= 1 ? '#ffe100' : '#fff', 5, Math.max(.02, carica)); }
  }
  const figura = (chiave, tipo, n) => Figure.disegna(c, img[chiave], tipo, n);
  const boss = p => p.capo ? MISURE.boss : 1;      // il capo della finale è più grande, solo da vedere
  const testa = p => { const V = HOCKEY[(p.portiere ? 'p-' : '') + p.tipo]; return Math.max(V.f.attesa.by, p.portiere ? 0 : V.f.raccolta.by) / V.q * G * boss(p) + 4; };
  // chi sta davanti a te o al disco diventa trasparente
  function copre(g, p) { const io = g.auto ? null : g.p[g.attivo], a = [], x = X(p.x, p.z), y = Y(p.z), q = k * G * S(p.z) * boss(p); if (p === io) return false; if (io && io.terra <= 0) a.push([X(io.x, io.z), Y(io.z, 80), io.z]); const d = g.disco; if (d.di !== p) a.push([X(d.x + scarto, d.z), Y(d.z), d.di ? d.di.z : d.z]); return a.some(o => p.z < o[2] && Math.abs(o[0] - x) < 56 * q && o[1] < y + 6 && o[1] > y - 200 * q); }
  // spinta, gambe raccolte, altra spinta, gambe raccolte
  function posa(g, p) {
    const v = Math.hypot(p.vx, p.vz);
    if (g.fase === 'gol' || g.fase === 'fine') { const vinto = g.fase === 'gol' ? g.chi === p.sq : g.vincitore === p.sq; if (p.terra <= 0 && v < 260) return vinto ? { n: 'esulta', salta: Math.abs(Math.sin(tempo * 7 + p.sfaso)) * 30 } : { n: 'triste' }; }
    if (p.terra > 0) { if (p._su !== undefined && p.terra > p._su + .1) p._caduta = tempo; p._su = p.terra; const da = tempo - (p._caduta ?? tempo); return da < .24 ? { n: 'vola', salta: Math.sin(da / .24 * Math.PI) * 22, gira: 0 } : p.terra < .26 ? { n: 'rialza', gira: 0 } : { n: 'terra', gira: 0 }; } p._su = 0;
    if (p.magia > 0) return { n: p.magia > .33 ? 'mossa1' : 'mossa2', gira: 0 };
    if (p.allungo > 0 || p.tiro > 0 && p.gesto === 'allungo') return { n: 'allungo', gira: 0 };
    if (p.spalla > 0) return { n: 'spallata', gira: 0 };
    if (p.tiro > 0) return { n: p.gesto === 'tiro' ? p.tiro > .22 ? 'impatto' : 'tiro' : p.gesto };
    if (p.carica !== null) return { n: p.carica < .06 ? 'attesa' : 'carica' };
    // inverte: prima frena di traverso ancora nel verso di prima, poi si gira
    if (p.svolta > 0) { if (p.vx * p.f < -60) return { n: 'frenata', volta: -1, gira: 0 }; if (p.svolta > .1) return { n: 'gira', gira: 0 }; }
    if (v > 60 && (g.disco.di === p || p.vai)) { const L = p.scatta ? 470 : 380, f = p.passo % L / L; return { n: f < .32 ? (p.scatta ? 'sprint' : 'spinta') : f < .5 ? 'raccolta' : f < .82 ? (p.scatta ? 'sprint2' : 'spinta2') : 'raccolta2', salta: f % .5 < .32 ? 0 : 2, gira: p.scatta ? 0 : undefined }; }
    return { n: v > 60 ? 'scivola' : 'attesa' };
  }
  const chiaveFig = (tipo, sq) => 'h-' + tipo + '-' + COL[sq];
  function giocatore(g, p, attivo, dt) {
    const t = posa(g, p), s = S(p.z) * k * G * boss(p), ch = chiaveFig(p.tipo, p.sq); ombra(p.x, p.z, 52 * boss(p)); { const lampo = giri.find(q => q.p === p), chi = p.gelo > 0 ? 'gelo' : p.sq ? null : !attivo ? 'compagno' : g.grido[0] > 0 ? 'forte' : 'tu';
      if (chi) base_(p, chi, attivo ? 58 : 50 * boss(p), p.sq ? null : p.carica, lampo ? 1 - lampo.t / .4 : 0); } p._a = (p._a ?? 1) + ((copre(g, p) ? .42 : 1) - (p._a ?? 1)) * (1 - Math.exp(-dt * 14));
    if (p._n !== t.n) { if (p._n && !(/^(spinta|raccolta|sprint|scivola)/.test(p._n) && /^(spinta|raccolta|sprint|scivola)/.test(t.n))) p._molla = 1; p._n = t.n; } p._molla = (p._molla || 0) * Math.exp(-dt * 15); const e = 1 - p._molla * .06;
    p._piega = (p._piega || 0) + ((clamp(p.vx * p.f / 390, -1, 1) * .13) - (p._piega || 0)) * (1 - Math.exp(-dt * 10));
    const im = img[ch], fig = a => { c.save(); c.globalAlpha = a; c.translate(X(p.x, p.z), Y(p.z) - (t.salta || 0) * k); c.scale(p.f * (t.volta || 1) * s / e, s * e); c.rotate(t.gira ?? p._piega * .6); figura(ch, p.tipo, t.n); c.restore(); };
    // riflesso sul ghiaccio
    c.save(); c.translate(X(p.x, p.z), Y(p.z) + 1); c.scale(p.f * s, -s * .45); c.globalAlpha = .08 * clamp(p.z / 90, 0, 1); Figure.disegna(c, im, p.tipo, t.n); c.restore();
    fig(p.immune > 0 && p.terra <= 0 && Math.sin(tempo * 40) > .2 ? .55 : p._a);
    if (p.gelo > 0) { const x = X(p.x, p.z), y = Y(p.z), r = k * S(p.z); c.save(); c.globalAlpha = Math.min(.85, p.gelo); c.lineJoin = 'round'; for (const [dx, h] of [[-46, 44], [-24, 66], [0, 52], [24, 70], [46, 40]]) { via(c, [[x + (dx - 15) * r, y + 8 * r], [x + dx * r, y - h * r], [x + (dx + 15) * r, y + 8 * r]]); c.closePath(); c.fillStyle = '#bfeaffd8'; c.fill(); c.strokeStyle = '#3f86c8'; c.lineWidth = 2; c.stroke(); } c.restore(); }
    if (p.lingua && (p.lingua.t -= dt) > 0) { const a = [X(p.x + p.f * 26, p.z), Y(p.z, 118)], b = P(p.lingua.x, p.lingua.z), u = Math.min(1, p.lingua.t / .28), q = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; c.lineCap = 'round'; for (const [w, col] of [[11, INK], [6, '#ff6f8f']]) { c.strokeStyle = c.fillStyle = col; c.lineWidth = w * k + 2; via(c, [a, q]); c.stroke(); c.beginPath(); c.arc(q[0], q[1], (w + 5) * k, 0, 7); c.fill(); } }
    if (p.terra > .1) for (let i = 0; i < 3; i++) { const a = tempo * 5 + i * 2.1; c.drawImage(img.stella, X(p.x, p.z) + (Math.cos(a) * 34 - 9 - p.f * 14) * k, Y(p.z, 122) + (Math.sin(a) * 9 - 9) * k, 22 * k, 22 * k); }
  }
  // portiere: il tuffo dura almeno un attimo, anche se il disco è già passato, e punta verso l'angolo del tiro
  function posaPortiere(g, q, dt) {
    q._v = (q._v || 0) + (q.vz - (q._v || 0)) * (1 - Math.exp(-dt * 14)); q._t = Math.max(0, (q._t || 0) - dt);
    if (g.fase === 'gioco' && !(q.ha > 0) && (q.visto > 0 && Math.abs(q.vz) > 215 || q.para > 0 && q.gesto === 'tuffo')) { if (!(q._t > 0)) q._lato = Math.abs(q.vz) > 1 ? Math.sign(q.vz) : q.lato || 1; q._t = Math.max(q._t, .32); }
    if (q._t > 0) return 'tuffo';
    if (g.fase === 'gol' || g.fase === 'fine') return (g.fase === 'gol' ? g.chi : g.vincitore) === q.sq ? 'esulta' : 'triste';
    if (q.ha > 0) return q.ha > .58 && q.gesto && q.gesto !== 'tuffo' && q.gesto !== 'lancia' ? q.gesto : 'blocca'; if (q.para > 0) return q.gesto === 'tuffo' ? 'bassa' : q.gesto || 'bassa'; if (q.giu > 0) return 'bassa';
    return Math.abs(q._v) > (q._n === 'passo' ? 45 : 90) ? 'passo' : 'attesa';
  }
  function portiere(g, q, dt) {
    const n = posaPortiere(g, q, dt), s = S(q.z) * k * G * 1.02, f = versoDi(q.sq), t = 'p-' + q.tipo; if (q._n !== n) { q._molla = q._n ? 1 : 0; q._n = n; } q._molla = (q._molla || 0) * Math.exp(-dt * 15); const e = 1 - q._molla * .06;
    ombra(q.x, q.z, 48); if (!q.sq) base_(q, 'compagno', 46); c.save(); c.translate(X(q.x, q.z), Y(q.z) - (n === 'esulta' ? Math.abs(Math.sin(tempo * 7)) * 22 * k : 0)); c.scale(f * s / e, s * e); if (n === 'tuffo') c.rotate(-.5 * q._lato); figura(chiaveFig(t, q.sq), t, n); c.restore();
  }
  // il disco si vede sulla pala: scarto solo del disegno, le regole non cambiano
  let scarto = 0, scartoT = 0;
  // anello arancione sul disco quando è da prendere: libero o in mano agli avversari. Si disegna dopo le figure, così nessun corpo lo copre
  // la pala nel disegno: punta destra della figura, tranne quando la mazza è alzata
  const pala = p => { const V = HOCKEY[p.tipo], n = /^(carica|tiro|mossa|vola|terra|rialza|esulta)/.test(p._n) || !V.f[p._n] ? 'attesa' : p._n, f = V.f[n]; return (f.w - f.bx - 26) / V.q * (n === 'frenata' ? -1 : 1); };
  let anello = null;
  function segnaDisco() { if (!anello) return; const [x, y, r] = anello; anello = null; for (const [w, col] of [[5.5, INK], [3, '#ff9d1e']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(x, y, r, r * .5, 0, 0, 7); c.stroke(); } }
  function disco(g) {
    if (g.disco.di && g.disco.di.portiere && g.disco.di._n === 'blocca') { scia.length = 0; return; }      // chiuso nel guanto
    const vero = g.disco, chi = vero.di, meta = chi && !chi.portiere ? chi.x + chi.f * pala(chi) * boss(chi) * G - vero.x : 0; scarto += (meta - scarto) * (1 - Math.exp(-Math.min(.1, Math.abs(tempo - scartoT)) * (chi ? 16 : 9))); scartoT = tempo; if (Math.abs(vero.x) > R.lungo - 6) scarto = 0;
    const d = { ...vero, x: clamp(vero.x + scarto, Math.min(vero.x, R.raggio - R.lungo), Math.max(vero.x, R.lungo - R.raggio)) }, x = X(d.x, d.z), y = Y(d.z, d.y), r = 17 * k * S(d.z) + 2, v = Math.hypot(d.vx, d.vz);
    if (!d.di && v > 420 && g.fase !== 'ingaggio') scia.push({ x: d.x, z: d.z, y: d.y, f: d.fuoco }); else scia.shift(); while (scia.length > (d.fuoco ? 20 : 12)) scia.shift();
    scia.forEach((q, i) => { const u = i / scia.length; c.globalAlpha = u * (q.f ? .8 : .45); c.fillStyle = q.f ? (i % 3 ? '#ff7a1a' : '#ffe100') : '#3a2d80'; c.beginPath(); c.ellipse(X(q.x, q.z), Y(q.z, q.y), r * (q.f ? 1.5 : .95) * u, r * (q.f ? 1.2 : .55) * u, 0, 0, 7); c.fill(); }); c.globalAlpha = 1;
    for (const f of g.finti) { c.globalAlpha = .8; c.fillStyle = INK; c.beginPath(); c.ellipse(X(f.x, f.z), Y(f.z, d.y), r, r * .6, 0, 0, 7); c.fill(); c.fillStyle = '#b98cff'; c.beginPath(); c.ellipse(X(f.x, f.z), Y(f.z, d.y) - r * .28, r * .95, r * .5, 0, 0, 7); c.fill(); } c.globalAlpha = 1;
    if (d.y > 2) ombra(d.x, d.z, 16, .4);
    if (!(d.di && !d.di.sq) && g.fase === 'gioco') anello = [X(d.x, d.z), Y(d.z), r * (2.1 + Math.sin(tempo * 4) * .08)];
    c.fillStyle = c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y - r * .1, r, r * .62, 0, 0, 7); c.stroke(); c.fillStyle = INK; c.beginPath(); c.ellipse(x, y, r, r * .6, 0, 0, 7); c.fill(); c.fillStyle = d.fuoco ? '#ff7a1a' : '#4a4163'; c.beginPath(); c.ellipse(x, y - r * .28, r * .95, r * .5, 0, 0, 7); c.fill();
  }
  function muro(s) { const x = -versoDi(s) * 700; for (let i = 2; i >= 0; i--) { const z = R.centro - R.porta - 34 + i * 76, a = P(x, z), b = P(x, z + 74), h = 150; via(c, [a, b, P(x, z + 74, h), P(x, z, h)]); c.closePath(); c.fillStyle = '#7fd8ffb8'; c.fill(); const L = versoDi(s) * 34; via(c, [a, P(x + L, z), P(x + L, z, h), P(x, z, h)]); c.closePath(); c.fillStyle = '#c9f1ffd0'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); via(c, [P(x, z, h), P(x + L, z, h), P(x + L, z + 74, h), P(x, z + 74, h)]); c.closePath(); c.fillStyle = '#f2fcff'; c.fill(); c.stroke(); } }
  // dove va il tiro o a chi va il passaggio
  function mira(g, o) {
    const d = g.disco, p = d.di; if (g.auto || !p || p.portiere || p.sq || g.fase !== 'gioco') return;
    if (p.carica !== null) { const q = g.portieri[1], l = Math.abs(o.z) > .3 ? Math.sign(o.z) : q.z > R.centro ? -1 : 1, a = P(d.x, d.z), z = R.centro + l * (R.porta - 20), b = P(R.lungo, z, 24); c.setLineDash([9, 8]); c.lineDashOffset = -tempo * 60; for (const [w, col] of [[5, INK], [2.5, '#fff']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } c.setLineDash([]); for (const [w, col] of [[6, INK], [3, '#fff']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(b[0], b[1], 9, 0, 7); c.stroke(); } }
    
  }
  const effetto = (n, x, z, y, w, d) => foto.push({ n, x, z, y, w, d, t: 0, a: Math.random() * 6 });
  const spruzzo = (x, z, n, col = '#fff', f = 1, vx = 0) => { for (let i = 0; i < n && neve.length < 220; i++) neve.push({ x, z, y: 3, vx: vx + (Math.random() - .5) * 320 * f, vy: Math.random() * 300 * f, vz: (Math.random() - .5) * 120 * f, r: 3 + Math.random() * 6, t: .3 + Math.random() * .35, col }); };

  function disegna(g, dt, o) {
    tempo += dt; scossa *= Math.pow(.002, dt); gioia = Math.max(0, gioia - dt); if (film && (film.t -= dt) <= 0) film = null;
    c.save(); if (scossa > .4) c.translate((Math.random() - .5) * scossa, (Math.random() - .5) * scossa); { const d = g.disco, di = d.di || d.per, m = clamp(d.x + (di ? versoDi(di.sq) * 90 : 0) + clamp((d.x - 100) / 350, 0, 1) * 132 / k, -sinistra, lato); camV += (m - camV) * (1 - Math.exp(-dt * 3.2)); } // si copia solo la parte che si vede, a pixel interi: niente ricalcolo dell'immagine
    const dp = cv.width / W, sx = clamp(Math.round((lato + camV) * k * dp), 0, Math.max(0, sfondo.width - cv.width)), piano = (t, y) => c.drawImage(t, sx, 0, cv.width, cv.height, 0, y, W, H); cam = (sx / dp) / k - lato; piano(sfondo, 0);
    folla.forEach((f, i) => piano(f, calmo.matches ? 0 : gioia > 0 ? -Math.abs(Math.sin(tempo * 9 + i * 1.6)) * 9 : Math.sin(tempo * 2.2 + i * 3) * 1.2)); piano(pista, 0);
    // tracce dei pattini
    for (const p of g.p) if (dt && !p.terra && Math.hypot(p.vx, p.vz) > 90) { const l = p._l; if (!l || Math.hypot(l[0] - p.x, l[1] - p.z) > 26) { if (l && Math.hypot(l[0] - p.x, l[1] - p.z) < 90) segni.push([l[0], l[1], p.x, p.z, 3]); p._l = [p.x, p.z]; } }
    segni = segni.filter(q => (q[4] -= dt) > 0); if (segni.length > 160) segni.splice(0, segni.length - 160); c.lineWidth = 1.5; for (const q of segni) { c.strokeStyle = `rgba(70,120,190,${Math.min(.22, q[4] * .12)})`; c.beginPath(); c.moveTo(X(q[0], q[1]) - 5 * k, Y(q[1])); c.lineTo(X(q[2], q[3]) - 5 * k, Y(q[3])); c.moveTo(X(q[0], q[1] + 14), Y(q[1] + 14)); c.lineTo(X(q[2], q[3] + 14), Y(q[3] + 14)); c.stroke(); }
    if (film) { c.fillStyle = `rgba(31,17,64,${.55 * clamp((film.t - .45) / .3, 0, 1)})`; c.fillRect(-20, -20, W + 40, H + 40); }
    onde = onde.filter(q => (q.t += dt) < .5); for (const q of onde) { const u = q.t / .5; for (const [w, col] of [[14, INK], [8, '#ff8a00']]) { c.globalAlpha = 1 - u; c.strokeStyle = col; c.lineWidth = w * (1 - u * .5); c.beginPath(); c.ellipse(X(q.x, q.z), Y(q.z), 290 * u * k, 290 * .5 * u * k, 0, 0, 7); c.stroke(); } } c.globalAlpha = 1;
    vernice(g, dt); for (const v of [-1, 1]) porta(v, false);
    giri = giri.filter(q => (q.t += dt) < .4); 
    const io = g.auto ? null : g.p[g.attivo], cose = [...g.p.map(p => ({ z: p.z, f: () => giocatore(g, p, p === io, dt) })), ...g.portieri.map(q => ({ z: q.z, f: () => portiere(g, q, dt) })), { z: g.disco.di && !g.disco.di.portiere ? g.disco.di.z - 1 : g.disco.z, f: () => disco(g) }, ...[0, 1].filter(s => g.muro[s] > 0).map(s => ({ z: R.centro + 1, f: () => { if (g.muro[s] > .7 || Math.sin(tempo * 30) > 0) muro(s); } })), ...[-1, 1].map(v => ({ z: R.centro - R.porta, f: () => porta(v, true) }))];
    cose.sort((a, b) => b.z - a.z).forEach(q => q.f()); segnaDisco(); mira(g, o);
    foto = foto.filter(q => (q.t += dt) < q.d); for (const q of foto) { const u = q.t / q.d, w = q.w * k * (.55 + .6 * Math.sqrt(u)), i = img[q.n]; c.save(); c.globalAlpha = Math.min(1, (1 - u) * 2); c.translate(X(q.x, q.z), Y(q.z, q.y)); c.rotate(q.a); c.drawImage(i, -w / 2, -w / 2, w, w * i.height / i.width); c.restore(); }
    neve = neve.filter(q => (q.t -= dt) > 0); for (const q of neve) { q.vy -= 900 * dt; q.x += q.vx * dt; q.z += q.vz * dt; q.y = Math.max(0, q.y + q.vy * dt); c.globalAlpha = Math.min(1, q.t * 4); c.fillStyle = q.col; c.beginPath(); c.arc(X(q.x, q.z), Y(q.z, q.y), q.r * k, 0, 7); c.fill(); } c.globalAlpha = 1;
    if (g.fase === 'ingaggio' && !g.auto) { const m = (W - 78) / 2, x = m + Math.sin(tempo * 9) * 8, y = base + 68; testo(tr(g.oro ? 'Golden goal!' : 'Attack this way'), m, base + 38, 23, '#ffe100'); via(c, [[x - 46, y - 9], [x + 14, y - 9], [x + 14, y - 22], [x + 48, y], [x + 14, y + 22], [x + 14, y + 9], [x - 46, y + 9]]); c.closePath(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); c.fillStyle = '#ffe100'; c.fill(); }
    scritte = scritte.filter(q => (q.t += dt) < q.d); for (const q of scritte) { const z = 1.5 - Math.min(1, q.t / .12) * .5; c.globalAlpha = Math.min(1, (q.d - q.t) * 4); const x = q.x === null ? W / 2 : X(q.x, q.z), l = q.s.length * q.g * .34 + 14; testo(q.s, clamp(x, l, W - l), (q.x === null ? alto + prof * .35 : Math.max(84, Y(q.z, 200))) - q.t * 24, q.g * z, q.col); } c.globalAlpha = 1;
    if (film) testo(film.s, (W - 78) / 2, base + 62, Math.min(34, W / 24), film.col); c.restore();
  }
  // qualcuno che conta sta sotto il punteggio: il punteggio si fa trasparente
  const sottoPunti = g => [g.p[g.attivo], g.disco.di].some(p => p && Math.abs(X(p.x, p.z) - W / 2) < 115 && Y(p.z, testa(p)) < 82);
  const palla = g => { const d = g.disco, q = d.di || d.per || (Math.hypot(d.vx, d.vz) > 420 ? d.ultimo : null); return g.fase === 'gioco' && q ? q.sq : -1; };
  let acceso = [0, 0];
  // segnali come vernice sulla pista: area della porta più piena, frecce a terra e scritta sulla sponda di fondo. Niente luci
  function vernice(g, dt) {
    const s = palla(g), quad = (pts, col) => { via(c, pts); c.closePath(); c.fillStyle = col; c.fill(); };
    for (const i of [0, 1]) {
      acceso[i] += ((s === 1 - i ? 1 : 0) - acceso[i]) * (1 - Math.exp(-dt * 7)); const a = acceso[i]; if (a < .03 || g.auto) continue; const v = i ? 1 : -1; c.save(); c.globalAlpha = a;
      quad(Array.from({ length: 21 }, (_, n) => P(v * (746 - Math.cos((n - 10) * Math.PI / 20) * 105), R.centro + Math.sin((n - 10) * Math.PI / 20) * 118)), i ? '#ffe08ae0' : '#e0454f55');
      if (i) for (const x of [440, 495, 550]) quad([P(x, 160), P(x + 26, 220), P(x, 280), P(x + 18, 280), P(x + 44, 220), P(x + 18, 160)], '#f2b81fb0');
      const t = tr(i ? 'SCORE HERE' : 'DEFEND'), q = 15 * clamp(k / .61, .8, 1.6), y = Y(R.largo, 25); c.font = `${q * .84}px ${CARTELLO}`; const l = c.measureText(t).width / 2 + (i ? 22 : 12), x = clamp(X(v * 520, R.largo), l + 14, W - l - 14), h = 20 * k * .8 + 1;
      quad([[x - l + 4, y - h], [x + l + 4, y - h], [x + l - 4, y + h], [x - l - 4, y + h]], i ? '#ffd23f' : '#d8434a'); c.fillStyle = i ? INK : '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x - (i ? 8 : 0), y + 1); c.textBaseline = 'alphabetic'; if (i) quad([[x + l - 18, y - 5], [x + l - 8, y], [x + l - 18, y + 5]], INK); c.restore();
    }
  }
  function testo(s, x, y, g, col) { g *= clamp(k / .47, 1, 1.5); c.font = `${g * .84}px ${CARTELLO}`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = Math.max(3.5, g * .24); c.strokeStyle = INK; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }
  return { chiaveFig, libera: tieni => { for (const f in img) if (f.startsWith('h-') && !tieni.includes(f)) delete img[f]; }, get occupata() { return !!film; }, carica, misura, disegna, sottoPunti, scegliStadio, miniatura, get stadio() { return quale; }, sullo: (x, z, y = 0) => [X(x, z), Y(z, y)], img, effetto, spruzzo, cambio: p => { giri = [{ p, t: 0 }]; }, get vista() { return { X, Y, S, k, G, W, get scarto() { return scarto; } }; }, onda: (x, z) => onde.push({ x, z, t: 0 }), cinema: (s, col) => { film = { s, col, t: .8 }; }, festeggia: t => { gioia = t; }, scuoti: n => { scossa = Math.max(scossa, Effetti.scossa ? n : 0); },
    scrivi: (s, x, z, g = 24, col = '#fff', d = .9) => scritte.push({ s, x, z, g, col, d, t: 0 }), pulisci: () => { neve = []; scritte = []; foto = []; scia = []; onde = []; segni = []; giri = []; film = null; gioia = 0; } };
})();
