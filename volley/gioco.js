// Schermate, comandi, suoni e ciclo del gioco.
{
  const $ = i => document.getElementById(i), radice = $('g');
  const salva = (k, v) => { try { localStorage.setItem('volley-' + k, v); } catch {} };
  const leggi = (k, d) => { try { return localStorage.getItem('volley-' + k) ?? d; } catch { return d; } };
  const NOMI = { facile: ['Facile'], medio: ['Medio'], difficile: ['Difficile'] };
  let aiuti = leggi('aiuti', '1') === '1', suoni = leggi('suoni', '1') === '1';
  let lezione = -1, fatte = 0, ritenta = 0, stato = 'menu', g = nuovaPartita(), gara = null, velo = false, girato = false, pronto = false, fermo = 0;
  const inp = { x: 0, y: 0 }, tasti = {}, una = {}, giu = {};

  // testi scritti nella pagina, fuori dalle schermate
  function fissi() { document.documentElement.lang = lingua; document.title = tr('Volley 2 contro 2'); $('pausa').setAttribute('aria-label', tr('Pausa')); $('esci').textContent = tr('Esci'); $('carico').textContent = tr('Carico le immagini'); $('salta').dataset.tasto = tr('Spazio'); $('speciale').dataset.tasto = tr('B o U'); $('morbido').dataset.tasto = tr('V o L'); $('tuffo').dataset.tasto = tr('F o I'); $('colpisci').dataset.tasto = tr('X o J'); }
  fissi();

  // --- schermo: col telefono in verticale il gioco si disegna girato ---
  function misura() {
    const w = innerWidth, h = innerHeight; girato = h > w && matchMedia('(pointer:coarse)').matches;
    const a = girato ? h : w, b = girato ? w : h;
    radice.style.cssText = `width:${a}px;height:${b}px;transform-origin:0 0;transform:${girato ? `translateX(${w}px) rotate(90deg)` : 'none'}`;
    const z = Math.min(a / 844, b / 390); $('cop').style.setProperty('--x', (a - 844 * z) / 2 + 300 * z + 'px'); $('palco').style.transform = `translate(${(a - 844 * z) / 2}px,${(b - 390 * z) / 2}px) scale(${z})`;
    Scena.misura(a, b); posaLeva();
  }
  const locale = e => girato ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY];

  // --- leva ---
  let dito = null, cx = 0, cy = 0;
  const metti = (el, x, y) => { el.style.left = x + 'px'; el.style.top = y - 56 + 'px'; };
  const riposo = () => (h => h - (h < 340 ? 45 : h < 480 ? 56 : 78))(radice.clientHeight), giuBase = () => Math.max(cy, riposo());      // la leva si disegna sempre in basso: non copre i piedi di chi gioca
  function posaLeva() { cx = 92; cy = riposo(); metti($('base'), cx, cy); metti($('pomo'), cx, cy); $('base').style.opacity = $('pomo').style.opacity = .7; }
  function muovi(e) {
    const [x, y] = locale(e); let dx = x - cx, dy = y - cy; const d = Math.hypot(dx, dy), m = 46;
    if (d > m) { dx *= m / d; dy *= m / d; }
    metti($('pomo'), cx + dx, giuBase() + dy);
    const z = v => Math.abs(v) < .16 ? 0 : clamp(v * 1.25, -1, 1); inp.x = z(dx / m); inp.y = z(-dy / m);
  }
  $('leva').addEventListener('pointerdown', e => {
    if (dito !== null) return; dito = e.pointerId; try { $('leva').setPointerCapture(dito); } catch {}
    [cx, cy] = locale(e); cx = Math.max(62, cx); cy = Math.min(radice.clientHeight - 50, cy);
    metti($('base'), cx, giuBase()); $('base').style.opacity = $('pomo').style.opacity = 1; muovi(e); audio();
  });
  $('leva').addEventListener('pointermove', e => { if (e.pointerId === dito) muovi(e); });
  const lascia = e => { if (e.pointerId === dito) { dito = null; inp.x = inp.y = 0; posaLeva(); } };
  $('leva').addEventListener('pointerup', lascia); $('leva').addEventListener('pointercancel', lascia);

  // --- tasti ---
  for (const n of ['salta', 'colpisci', 'morbido', 'tuffo', 'speciale']) {
    const b = $(n);
    b.addEventListener('pointerdown', e => { e.preventDefault(); una[n] = true; giu[n] = true; b.classList.add('giu'); audio(); });
    for (const t of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(t, () => { b.classList.remove('giu'); giu[n] = false; });
  }
  const MAPPA = { ArrowLeft: 'sx', KeyA: 'sx', ArrowRight: 'dx', KeyD: 'dx', ArrowUp: 'su', KeyW: 'su', ArrowDown: 'giu', KeyS: 'giu', Space: 'salta', KeyX: 'colpisci', KeyJ: 'colpisci', KeyV: 'morbido', KeyL: 'morbido', KeyF: 'tuffo', KeyI: 'tuffo', KeyC: 'salta', KeyK: 'salta', KeyB: 'speciale', KeyU: 'speciale' };
  // con mouse e tastiera si vedono i tasti e sparisce la leva; al primo tocco sullo schermo torna tutto da telefono
  const pc = v => radice.classList.toggle('pc', v);
  pc(matchMedia('(hover:hover) and (pointer:fine)').matches);
  addEventListener('pointerdown', e => { if (e.pointerType === 'touch') pc(false); }, true);
  addEventListener('keydown', e => {
    if (MAPPA[e.code]) pc(true);
    if (e.code === 'Escape' && !e.repeat) return stato === 'gioca' ? (lezione >= 0 || guida ? esci() : pausa()) : stato === 'pausa' && riprendi();
    const m = MAPPA[e.code]; if (!m || stato !== 'gioca') return; e.preventDefault(); if (e.repeat) return; tasti[m] = 1; if (m.length > 3) { una[m] = giu[m] = true; $(m).classList.add('giu'); } audio();
  });
  addEventListener('keyup', e => { const m = MAPPA[e.code]; if (m) { tasti[m] = giu[m] = 0; if (m.length > 3) $(m).classList.remove('giu'); } });
  for (const t of ['contextmenu', 'gesturestart', 'dblclick']) document.addEventListener(t, e => e.preventDefault());

  // --- suoni ---
  let ac;
  function audio() { if (!suoni) return; try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume().catch(() => {}); } catch {} }
  function suona(f, d, tipo = 'sine', v = .2, a = f, dopo = 0) {
    if (!suoni || !ac || stato !== 'gioca') return; const t = ac.currentTime + dopo, o = ac.createOscillator(), n = ac.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(a, t + d); n.gain.setValueAtTime(v, t); n.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(n).connect(ac.destination); o.start(t); o.stop(t + d);
  }

  // --- cosa succede quando succede qualcosa ---
  function evento(e) {
    if (guida) eventoGuida(e); else if (lezione >= 0 && (e.tipo === 'servizio' || e.tipo === 'mancata')) giudica(e);
    const S = Scena, mio = e.p && e.p.sq === 0;
    switch (e.tipo) {
      case 'salto': S.sabbia(e.x, 0, 5); suona(260, .12, 'sine', .07, 480); break;
      case 'atterra': S.sabbia(e.x, 0, 4); break;
      case 'tuffo': S.effetto('sabbia', e.x, 8, 130, .4); S.sabbia(e.x, 0, 14, undefined, 1.2); suona(180, .22, 'sine', .14, 420); break;
      case 'lancio': suona(300, .3, 'sine', .1, 620); break;
      case 'servizio':
        if (e.salto) { if (e.buona) S.effetto('stella', e.x, e.y, 130, .22); suona(150, .2, 'square', .18, 45); S.scuoti(e.buona ? 13 : 6); S.sabbia(e.x, e.y, e.buona ? 16 : 6, '#fff', 1.1, .3); if (e.buona) { S.scrivi(tr('Bomba!'), e.x, 400, 32, '#ffe100'); fermo = .07; } }
        else { suona(210, .12, 'triangle', .3, 90); if (e.buona && lezione < 0) S.scrivi(tr('Bella battuta!'), e.x, 300, 22, '#ffe100'); } break;
      case 'mancata': if (lezione < 0) S.scrivi(tr('Mancata!'), e.x, 330, 26); break;
      case 'carica': suona(200, .25, 'sawtooth', .1, 800); S.sabbia(e.x, e.y + 80, 14, '#ffe100', .9, -.3); break;
      case 'tripla': suona(500, .3, 'sine', .2, 1500); suona(700, .3, 'sine', .15, 1900, .06); suona(160, .25, 'square', .16, 50); S.scuoti(12); S.sabbia(e.x, e.y, 20, '#5ff0d0', 1.4, .1); S.cinema(tr('Tripla!'), '#5ff0d0', e.x, e.y); fermo = .3; break;
      case 'murone': suona(80, .35, 'square', .2, 200); S.scuoti(8); S.cinema(tr('Muro gigante!'), '#ffe100', e.x, 330); fermo = .16; break;
      case 'svanita': S.sabbia(e.x, e.y, 12, '#5ff0d0', .8, -.1); suona(900, .15, 'sine', .08, 300); break;
      case 'tocco': if (e.alzata) e.y += 90; suona(e.perfetto ? 420 : 300, .1, 'triangle', .28, 170); if (e.tuffo) { S.sabbia(e.x, 0, 16, '#ffe2a0', 1.3); S.scrivi(tr('Presa!'), e.x, e.y + 70, 26, '#5ff0d0'); } if (e.perfetto && mio) { S.scrivi(tr('Perfetto!'), e.x, e.y + 100, 22, '#ffe100'); S.sabbia(e.x, e.y, 6, '#fff', .7, .3); } break;
      case 'schiacciata': if (e.q > .8 || e.acro) S.effetto('stella', e.x, e.y, e.acro ? 170 : 125, .22, Math.random()); suona(170, .16, 'square', .16, 50); S.scuoti(e.q > .8 ? 11 : 5); S.sabbia(e.x, e.y, e.q > .8 ? 12 : 5, '#fff', 1, .3); if (e.acro) { S.scuoti(14); S.sabbia(e.x, e.y, 14, '#ffe100', 1.3, .3); } if (e.q > .8 || e.acro) { S.scrivi(e.acro ? tr('Acrobazia!') : tr('Schiacciata!'), e.x, e.y + 60, 27, '#ffe100'); fermo = .05; } break;
      case 'pallonetto': suona(520, .16, 'sine', .15, 380); S.scrivi(tr('Pallonetto'), e.x, e.y + 50, 22); break;
      case 'capriola': suona(420, .22, 'sine', .13, 980); S.sabbia(e.x, e.y + 20, 8, '#fff', .7, .1); break;
      case 'cometa': suona(140, .2, 'square', .2, 60); suona(400, .6, 'sine', .2, 2200, .05); S.scuoti(14); S.sabbia(e.x, e.y, 24, '#8fe3ff', 1.5, .1); S.cinema(tr('Cometa!'), '#8fe3ff', e.x, e.y); fermo = .3; break;
      case 'picchiata': suona(2000, .5, 'sine', .16, 160); S.scuoti(5); break;
      case 'furia': suona(70, 1.1, 'sawtooth', .3, 35); suona(140, .9, 'square', .16, 60, .1); S.scuoti(26); S.sabbia(e.x, 10, 30, '#ff8a00', 1.6, .3); S.scrivi(tr('Oni si infuria!'), null, 0, 42, '#ff8a00', 1.5); break;
      case 'terremoto': suona(60, .7, 'sawtooth', .28, 28); suona(110, .4, 'square', .2, 40); S.scuoti(24); S.sabbia(e.x, e.y, 22, '#ff8a00', 1.5, .3); S.cinema(tr('Terremoto!'), '#ff8a00', e.x, e.y); fermo = .3; break;
      case 'stordito': S.effetto('stella', e.x, 190, 110, .4); suona(240, .3, 'triangle', .14, 90); if (mio) S.scrivi(tr('Stordito!'), e.x, 260, 22, '#ff8a00'); break;
      case 'grido': suona(150, .55, 'sawtooth', .24, 420); suona(300, .45, 'square', .13, 620, .05); suona(75, .5, 'square', .2, 50); S.scuoti(14); S.sabbia(e.x, 20, 22, '#ffb13d', 1.4, .2); S.cinema(tr('Grido di guerra!'), '#ffb13d', e.x, e.y + 130); fermo = .2; break;
      case 'salda': S.effetto('sabbia', e.x, 14, 110, .3); suona(120, .15, 'square', .14, 80); if (mio) S.scrivi(tr('Non si muove!'), e.x, 270, 24, '#ffb13d'); break;
      case 'clone': S.effetto('fumo', e.x, 80, 190, .45); suona(420, .22, 'sine', .18, 900); S.scrivi(tr('Clone!'), e.x, 230, 26, '#fff'); break;
      case 'lingua': suona(260, .16, 'square', .14, 760); suona(760, .16, 'sine', .14, 300, .16); S.scrivi(tr('Lingua!'), e.p.x, e.p.y + 250, 28, '#ff8fb0'); break;
      case 'fuoco': suona(90, .5, 'sawtooth', .25, 700); suona(160, .3, 'square', .2, 40); S.scuoti(18); S.sabbia(e.x, e.y, 26, '#ff7a1a', 1.6, .2); S.cinema(tr('Vite di fuoco!'), '#ff7a1a', e.x, e.y); fermo = .3; break;
      case 'scatto': S.effetto('fumo', e.x, 80, 190, .5); S.effetto('fumo', e.a, 80, 170, .4); suona(300, .2, 'sine', .2, 1300); for (let i = 0; i <= 8; i++) S.sabbia(e.x + (e.a - e.x) * i / 8, 60, 2, '#5ff0d0', .4, 0); S.scrivi(tr('Scatto!'), e.a, 210, 24, '#5ff0d0'); break;
      case 'muro': S.effetto('stella', e.x, e.y, 170, .25, Math.random()); suona(140, .2, 'square', .22, 60); S.scuoti(12); S.sabbia(e.x, e.y, 18, mio ? '#ffe100' : '#fff', 1.4, .3); S.scrivi(mio ? tr('Muro!') : tr('Murata! Riprendila'), e.x - (mio ? 0 : 150), 350, mio ? 34 : 30, mio ? '#ffe100' : '#ff7a1a'); fermo = .13; break;
      case 'addosso': S.effetto('stella', e.x, e.y, 120, .22, Math.random()); S.sabbia(e.x, e.y, 10, '#fff', 1.1, .4); suona(130, .18, 'square', .2, 55); S.scuoti(9); if (mio) S.scrivi(tr('Ti ha colpito!'), e.x, e.y + 90, 26); fermo = .05; break;
      case 'smorzata': suona(200, .12, 'triangle', .2, 100); S.scrivi(tr('Toccata dal muro'), e.x, 330, 22); break;
      case 'sfonda': suona(110, .3, 'sawtooth', .2, 40); S.scuoti(12); S.scrivi(tr('Muro sfondato!'), e.x, 330, 26, '#ff7a1a'); break;
      case 'travolto': suona(120, .3, 'sawtooth', .15, 60); S.scrivi(tr('Travolto!'), e.x, e.y + 60, 26, '#ff7a1a'); break;
      case 'rete': suona(120, .15, 'sine', .2, 80); break;
      case 'punto': {
        if (lezione >= 0 || guida) { S.sabbia(e.x, 0, 14); S.effetto('sabbia', e.x, 6, 130, .4); break; }
        S.pulisci();
        const f = g.palla.fuoco, blu = g.palla.cometa; S.sabbia(e.x, 0, 22, '#ffe2a0', 1.4); S.scuoti(f ? 20 : 7); S.effetto(f ? 'scoppio' : 'sabbia', e.x, 6, f ? 330 : 150, f ? .7 : .45); if (f) { S.sabbia(e.x, 10, 34, blu ? '#8fe3ff' : '#ff7a1a', 2, .5); S.sabbia(e.x, 10, 16, '#ffe100', 1.6, .4); suona(70, .5, 'sawtooth', .22, 30); }
        S.scrivi({ battuta: tr('Battuta sbagliata'), fuori: tr('Palla fuori'), ace: tr('Ace!'), terra: e.sq ? tr('Punto al computer') : tr('Punto tuo!') }[e.motivo], null, 0, 40, e.sq ? '#fff' : '#ffe100', 1.4);
        (e.sq ? [330, 247] : [523, 659, 784]).forEach((f, i) => suona(f, .2, 'triangle', .18, f, .1 + i * .1)); if (!e.sq && stato === 'gioca') Effetti.colpo(40); break;
      }
    }
  }

  // --- schermate ---
  // --- lezione di battuta: quattro prove, prima al rallentatore e poi alla velocità vera ---
  const PROVE = [
    { t: 'Battuta normale, al rallentatore', d: 'Premi Batti quando la lineetta bianca è sul giallo.', lento: .45, serve: 1, ok: e => !e.salto && e.buona },
    { t: 'Battuta normale, velocità vera', d: 'Stessa cosa: sul giallo. Fanne due buone.', lento: 1, serve: 2, ok: e => !e.salto && e.buona },
    { t: 'Battuta in salto, al rallentatore', d: 'Premi Lancia. Poi premi Batti quando il cerchio si chiude sulla palla.', lento: .4, serve: 1, salto: true, ok: e => e.salto && /buona|perfetta/.test(e.esito) },
    { t: 'Battuta in salto, velocità vera', d: 'Lancia, poi Batti a cerchio chiuso. Fanne due buone.', lento: 1, serve: 2, salto: true, ok: e => e.salto && /buona|perfetta/.test(e.esito) },
  ];
  function prova(n) { lezione = n; fatte = 0; const p = PROVE[n]; g.scuola = p; g.lento = p.lento; ritenta = 0; preparaBattuta(g); $('esito').textContent = ''; $('tit').textContent = tr('{0} di {1}. {2}', n + 1, PROVE.length, tr(p.t)); $('cosa').textContent = tr(p.d); $('conta').textContent = '○'.repeat(p.serve); $('salta').hidden = !p.salto; $('tuffo').hidden = $('morbido').hidden = true; }
  async function impara() { await inizia({ livello: 'facile', tipi: [mia, altri] }); $('alto').hidden = $('pausa').hidden = $('speciale').hidden = true; $('lezione').hidden = $('esci').hidden = false; prova(0); }
  function esci() { if (guida) return fineGuida(); fineLezione(); home(); }
  // --- prima partita: tre azioni con la palla che aspetta, poi si gioca davvero ---
  const PASSI = [['Ricevi', 'Vai con la leva sotto la palla.', 'Vai sotto la palla con le frecce.'], ['Ricevi', 'Premi Morbido quando il cerchio tocca la palla.'], ['Salta', 'Premi Salta quando il cerchio tocca la palla.'], ['Schiaccia', 'Ora sei in aria: premi Schiaccia.']];
  let guida = null;      // { n: azione, dopo: cosa fare alla fine, pausa, finita }
  async function allenati(tipi, dopo) {
    if (!await inizia({ livello: 'facile', tipi }, true)) return;
    $('alto').hidden = $('pausa').hidden = $('speciale').hidden = true; $('lezione').hidden = $('esci').hidden = false; $('esci').textContent = tr('Salta la guida'); $('lezione').classList.add('guida');
    guida = { dopo, n: 0 }; g.scuola = { guida: true }; g.aiuti = true; palleggio();
  }
  function palleggio() {      // prepara la palla per l'azione di adesso
    const s = g.squadre[0], b = g.palla, [d, r] = s.g, G = R.gravitaPalla; preparaBattuta(g); g.fase = 'gioco'; g.t = 0; guida.pausa = 0; guida.pronto = false;
    if (guida.n < 2) { guida.n = 0; r.x = -640; d.x = -150; s.attivo = s.prima = 1; const T = 1.35; Object.assign(b, { x: -60, y: 400, vx: -330 / T, sq: 1, tocchi: 3, ultimo: g.squadre[1].g[0], attacco: false, eta: 1 }); b.vy = (108 - b.y + G * T * T / 2) / T; guida.ferma = { x: b.x, y: b.y, vx: b.vx, vy: b.vy }; }
    else { guida.n = 2; d.x = -170; r.x = -480; s.attivo = s.prima = 0; const h = quota(d), v = Math.sqrt(2 * G * 170); Object.assign(b, { x: -120, y: h, vx: 0, vy: v, sq: 0, tocchi: 2, ultimo: r, attacco: false, eta: 1 }); guida.ferma = null; }
    b.volo++; mostraPasso();
  }
  function mostraPasso() { const p = PASSI[guida.n]; $('tit').textContent = tr('{0} di {1}. {2}', Math.max(1, guida.n), 3, tr(p[0])); $('cosa').textContent = tr(radice.classList.contains('pc') && p[2] || p[1]); $('conta').textContent = '●'.repeat(Math.max(0, guida.n - 1)) + '○'.repeat(3 - Math.max(0, guida.n - 1)); $('esito').textContent = ''; }
  function bravo(t) { $('esito').textContent = t; $('esito').className = 'bene'; }
  function eventoGuida(e) {
    if (e.tipo === 'tocco' && guida.n === 1) { guida.n = 2; guida.pausa = 1.1; $('conta').textContent = '●○○'; bravo(tr('Presa! Adesso si attacca.')); }
    else if (e.tipo === 'salto' && guida.n === 2) { guida.n = 3; guida.pronto = false; mostraPasso(); }
    else if ((e.tipo === 'schiacciata' || e.tipo === 'pallonetto') && guida.n === 3) { guida.n = 4; guida.pausa = 1.5; $('conta').textContent = '●●●'; bravo(tr('Così! Ora si gioca davvero.')); }
    else if (e.tipo === 'punto' && !guida.pausa) guida.pausa = .8;
  }
  // quanto scorre il tempo nella guida e quali tasti contano: la palla aspetta chi impara
  function ritmo(dt) {
    if (guida.pausa > 0 && (guida.pausa -= dt) <= 0) { if (guida.n === 4) { fineGuida(); return 0; } palleggio(); return 0; }
    const s = g.squadre[0], p = s.g[s.attivo], premuto = {}; if (guida.pausa > 0) { for (const n in una) delete una[n]; return .8; }
    if (guida.n === 0) { for (const n in una) delete una[n]; if (Math.abs(p.x + 390) < 45) { Object.assign(g.palla, guida.ferma); guida.ferma = null; guida.n = 1; mostraPasso(); } return 1; }
    const a = aiuto(g, s), v = ['', 'morbido', 'salta', 'colpisci'][guida.n]; guida.pronto = !!a && a.tasto === v && a.manca < .14;
    if (guida.pronto) premuto[v] = una[v]; for (const n in una) if (!premuto[n]) delete una[n];
    return una[v] || p.colpo > 0 ? 1 : a && a.tasto === v && a.manca < .03 ? 0 : guida.n === 3 ? .5 : .6;
  }
  function fineGuida() { const d = guida.dopo; guida = null; salva('guida', 1); $('lezione').classList.remove('guida'); $('lezione').hidden = $('esci').hidden = true; $('speciale').hidden = false; $('esci').textContent = tr('Esci'); Scena.pulisci(); d(); }
  const partita = o => leggi('guida', '0') === '1' ? inizia(o) : allenati([mia, o.tipi[1]], () => inizia(o));
  function fineLezione() { lezione = -1; $('lezione').hidden = $('esci').hidden = true; for (const n of ['speciale', 'salta', 'tuffo', 'morbido']) $(n).hidden = false; Scena.pulisci(); }
  function giudica(e) {
    const p = PROVE[lezione], ok = e.tipo === 'servizio' && p.ok(e), ms = e.scarto ? tr('di {0} secondi', Math.abs(e.scarto).toFixed(2).replace('.', lingua === 'it' ? ',' : '.')) : '';
    let s;
    if (e.tipo === 'mancata') s = tr('Non hai battuto: premi Batti mentre la palla scende.');
    else if (e.salto) s = { fuori: tr('Troppo presto {0}: palla lunga, fuori.', ms), rete: tr('Troppo tardi {0}: palla in rete.', ms), buona: tr('Buona! Ancora più precisa diventa una bomba.'), perfetta: tr('Perfetta! È la battuta più difficile da ricevere.') }[e.esito];
    else s = { rete: tr('Troppo corta: nel rosso a sinistra finisce in rete.'), fuori: tr('Troppo lunga: nel rosso a destra va fuori.'), debole: tr('Valida, ma facile da ricevere. Cerca il giallo.'), perfetta: tr('Perfetta, sul giallo!') }[e.esito];
    if (ok) fatte++;
    $('esito').textContent = s; $('esito').className = ok ? 'bene' : 'male'; $('conta').textContent = '●'.repeat(fatte) + '○'.repeat(Math.max(0, p.serve - fatte)); ritenta = 2.1;
  }
  function avanti(dt) {      // dopo ogni battuta si riprova, o si passa alla prova dopo
    if (ritenta <= 0 || (ritenta -= dt) > 0) return;
    if (fatte < PROVE[lezione].serve) { g.serve = 0; g.vincitore = null; preparaBattuta(g); return; }
    if (lezione + 1 < PROVE.length) return prova(lezione + 1);
    salva('lezione', 1); fineLezione(); stato = 'menu';
    schermo(S9.avviso({ titolo: tr('Sai battere!'), sotto: tr('In partita puoi anche mirare: leva su lunga, leva giù corta.'), vinto: true, mia, tasti: [['home', tr('Avanti')]] }));
  }
  // --- schermate ---
  const S9 = Schermate, eroi = v => Array.isArray(v) && v.length === 2 && v[0] !== v[1] && v.every(k => EROI.includes(k));
  const dati = (k, d) => { try { return JSON.parse(leggi(k, 'null')) ?? d; } catch { return d; } };
  let mia = dati('coppia'), altri, livello = NOMI[leggi('livello', '')] ? leggi('livello') : 'facile', torneo = dati('torneo'), posto = 0, guarda, perTorneo = false, isola = 0, ultima = null;
  if (!eroi(mia)) mia = ['argo', 'ares']; if (!Torneo.valido(torneo)) torneo = null;
  const aCaso = () => { const l = EROI.filter(k => !mia.includes(k)), i = Math.random() * l.length | 0, a = l.splice(i, 1)[0]; const m = l.filter(k => TIPI[k].ruolo !== TIPI[a].ruolo); altri = [a, m[Math.random() * m.length | 0]]; }; aCaso();
  // partita libera: ogni volta un luogo diverso dal precedente, tra quelli che non sono tappe del torneo (più la riva)
  const FUORI = ['baia', 'lanterne', 'giungla', 'terme', 'scuola', 'cielo']; let luogo = 'baia';
  const sorteggia = () => { const l = FUORI.filter(n => n !== luogo); luogo = l[Math.random() * l.length | 0]; };
  let turno = 0, ancora = null;
  const segna = () => salva('torneo', torneo ? JSON.stringify(torneo) : 'null');
  function schermo(html, trasparente = false) { velo = trasparente; $('cop').hidden = true; $('palco').innerHTML = html; S9.disegnaPose($('palco'), Scena.img); $('menu').hidden = false; for (const i of ['tasti', 'alto', 'pausa', 'leva']) $(i).hidden = true; ridisegna = null; }
  let ridisegna = null;
  const fuoco = f => { const id = document.activeElement?.id; f(); if (id) $(id)?.focus({ preventScroll: true }); ridisegna = () => fuoco(f); };
  const anticipa = (a, b, dove) => { Scena.squadre([a, b], undefined, dove).catch(() => {}); };      // carica in silenzio chi sta per giocare
  function home() { stato = 'menu'; torneo ? anticipa(torneo.coppia, torneo.nemici[Torneo.possibili(torneo)[0]], ISOLE[Torneo.possibili(torneo)[0]].luogo) : anticipa(mia, altri); fuoco(() => { schermo(S9.home({ torneo, nuovo: leggi('lezione', '0') === '0' })); $('cop').hidden = false; }); }
  function conferma() {      // ricominciare cancella i progressi: prima si dice che cosa si perde
    const i = torneo.vinte.length;
    schermo(S9.avviso({ titolo: tr('Ricominciare il torneo?'), sotto: i ? tr('Perdi: {0}. Non si può annullare.', i === 1 ? tr('1 isola vinta') : tr('{0} isole vinte', i)) : tr('Riparti dalla prima isola con 3 vite.'), mia: torneo.coppia, tasti: [['riprenditorneo', tr('Continua il torneo')], ['azzera', tr('Ricomincia da zero'), 'scuro'], ['home', tr('Indietro'), 'scuro']] }));
  }
  function comandi() { const vedi = () => fuoco(() => schermo(S9.guida({ pc: radice.classList.contains('pc'), coppia: mia, aiuti, suoni }))); vedi(); Scena.squadre([mia, []]).then(() => stato === 'menu' && $('allenati') && vedi(), () => {}); }
  function scelta(t) { perTorneo = t; guarda = mia[posto]; if (altri.some(k => mia.includes(k))) aCaso(); vediScelta(); }
  const vediScelta = () => { anticipa(mia, perTorneo ? [] : altri, perTorneo ? 'baia' : luogo); fuoco(() => schermo(S9.scelta({ torneo: perTorneo, mia, guarda, posto, altri, livello, NOMI }))); };
  async function mappa() { ancora = mappa; const io = ++turno; if (!await prepara([torneo.coppia, []]) || io !== turno) return; stato = 'menu'; const v = Torneo.possibili(torneo); if (!v.includes(isola)) isola = v[0]; vediMappa(); }
  const vediMappa = () => { anticipa([], torneo.nemici[isola], ISOLE[isola].luogo); fuoco(() => schermo(S9.mappa({ t: torneo, scelta: isola }))); };
  function nuovoTorneo() { torneo = Torneo.nuovo(mia); isola = 0; segna(); mappa(); }
  const AZIONI = {
    home, torneo: () => torneo && (torneo.vinte.length || torneo.vite < 3) ? conferma() : scelta(true), azzera: () => scelta(true), libera: () => { sorteggia(); scelta(false); }, riprenditorneo: mappa, impara, guida: comandi, allenati: () => allenati([mia, altri], home), riprovacarico: () => ancora?.(),
    lingua: () => { cambiaLingua(lingua === 'it' ? 'en' : 'it'); fissi(); ridisegna?.(); },
    aiuti: () => { aiuti = !aiuti; salva('aiuti', +aiuti); ridisegna?.(); }, vibra: () => { Effetti.vibrazione = !Effetti.vibrazione; Effetti.colpo(40); ridisegna?.(); }, scossa: () => { Effetti.scossa = !Effetti.scossa; ridisegna?.(); }, suono: () => { suoni = !suoni; salva('suoni', +suoni); ridisegna?.(); audio(); },
    // tocchi un personaggio libero: entra al posto indicato; tocchi uno già scelto: resta, e si cambia l'altro
    eroe: k => { const i = mia.indexOf(k); if (i >= 0) posto = 1 - i; else { mia = [...mia]; mia[posto] = k; salva('coppia', JSON.stringify(mia)); if (altri.includes(k)) aCaso(); } guarda = k; vediScelta(); if (i < 0) posto = 1 - posto; },
    liv: k => { livello = k; salva('livello', k); vediScelta(); },
    pronti: () => perTorneo ? nuovoTorneo() : partita({ livello, tipi: [mia, altri], luogo }),
    isola: n => { isola = +n; vediMappa(); }, gioca: () => partita({ ...Torneo.gara(torneo, isola), isola }),
    
    riprendi, rivincita: () => inizia(gara), cambia: () => { aCaso(); sorteggia(); scelta(false); }, mappa, lascia: () => gara.isola === undefined ? home() : mappa(),
  };
  $('palco').addEventListener('click', e => { const b = e.target.closest('[data-fa]'); if (!b) return; audio(); AZIONI[b.dataset.fa](b.dataset.arg); });
  $('pausa').addEventListener('click', pausa); $('esci').addEventListener('click', esci);
  // carica le figure di chi gioca; false se la rete non va. La schermata compare solo se c'è davvero da aspettare
  const DRITTE = ['Il cerchio si stringe attorno alla palla: premi quando la tocca.', 'Forte manda subito la palla di là, Morbido la passa al compagno.', 'In aria: Forte schiaccia, Morbido fa il pallonetto. Leva su per tirare lungo.', 'La palla è lontana? Premi Tuffo.', 'Premi Salta due volte: capriola e schiacciata più forte.', 'Se la palla sta uscendo, lasciala cadere.', 'La lineetta bianca sul giallo: battuta perfetta.'];
  let dritta = Math.random() * DRITTE.length | 0;
  async function prepara(tipi, dove) {
    const tutti = tipi.flatMap((l, i) => l.map(k => [k, i])), nome = ([k, i]) => `${FIGURA(k)}-${i ? 'viola' : 'rosso'}`; let finita = false, scade, no; if (tutti.every(t => Scena.img[nome(t)]) && (!dove || Scena.img[Scena.fondale(dove)])) return true;
    const quota = () => tutti.filter(t => Scena.img[nome(t)]).length / tutti.length;
    const vesti = () => {      // ritratti e consiglio dentro la schermata comune di Go Sports
      const e = document.getElementById('attesa'), d = e?.querySelector('.in'); if (!d || finita) return;
      if (!d.querySelector('.chi')) { e.classList.add('eroi'); e.classList.toggle('basso', Math.min(innerWidth, innerHeight) < 350); d.insertAdjacentHTML('beforeend', `<div class="chi">${tutti.map(([k, i], n) => S9.faccia(k, i, 52, `--c:var(--${i ? 'viola' : 'rosso'})`).replace('class="fa"', `class="fa${i && !tutti[n - 1]?.[1] && n ? ' poi' : ''}"`)).join('')}</div><p class="dritta">${tr(DRITTE[dritta])}</p>`); }
      d.querySelectorAll('.chi .fa').forEach((f, n) => f.classList.toggle('su', !!Scena.img[nome(tutti[n])]));
    };
    const rinvia = () => { clearTimeout(scade); scade = setTimeout(() => no(new Error('attesa')), 25000); };      // rete morta senza errore: dopo 25 secondi fermi si dice
    Attesa.mostra({ testo: tr('Carico i personaggi'), quota: quota(), ritardo: 150, gira: true }); const t = setTimeout(vesti, 170);
    try { await Promise.race([Scena.squadre(tipi, () => { if (finita) return; rinvia(); Attesa.quota(quota()); vesti(); }, dove), new Promise((_, n) => { no = n; rinvia(); })]); return true; }
    catch { Scena.scorda(); stato = 'menu'; schermo(S9.avviso({ titolo: tr('Non riesco a caricare i personaggi'), sotto: tr('Controlla la connessione e riprova.'), mia: [], tasti: [['riprovacarico', tr('Riprova')], ['home', tr('Torna al menu'), 'scuro']] })); return false; }
    finally { finita = true; clearTimeout(t); clearTimeout(scade); Attesa.togli(); dritta = (dritta + 1) % DRITTE.length; }
  }
  function vista() { $('menu').hidden = true; for (const i of ['tasti', 'alto', 'pausa', 'leva']) $(i).hidden = false; stato = 'gioca'; for (const n in una) delete una[n]; for (const n in giu) giu[n] = false; for (const n in tasti) tasti[n] = 0; }
  async function inizia(o, solo) {
    if (!solo) ancora = () => inizia(o); const io = ++turno; if (!await prepara(o.tipi, o.luogo) || io !== turno) return false;
    gara = { livello: o.livello, tipi: o.tipi, set: o.set, isola: o.isola, luogo: o.luogo };
    g = nuovaPartita({ dx: o.livello, aiuti, tipi: o.tipi, set: o.set, punti: o.punti, serve: o.serve });
    Scena.luogo(o.luogo); Scena.libera([[...o.tipi[0], ...mia], o.tipi[1]]); Scena.pulisci(); Scena.dimentica(); resto = fermo = 0; vista(); prec = {};
    $('facce0').innerHTML = o.tipi[0].map(k => S9.faccia(k, 0, 38)).join(''); $('facce1').innerHTML = o.tipi[1].map(k => S9.faccia(k, 1, 38)).join(''); return true;
  }
  function pausa() {
    if (stato !== 'gioca') return; stato = 'pausa'; const t = gara.isola !== undefined;
    fuoco(() => schermo(S9.avviso({ velo: true, titolo: tr('Pausa'), sotto: tr('Sei {0} a {1}, si arriva a {2}.', ...g.punti, g.set) + (t ? tr(' Se esci adesso non perdi vite, ma questa partita ricomincia da zero.') : ''), tasti: [['riprendi', tr('Riprendi')], ['rivincita', tr('Ricomincia'), 'scuro'], ['lascia', t ? tr('Torna alla mappa') : tr('Esci dalla partita'), 'scuro']], aiuti, suoni }), true));
  }
  function riprendi() { g.aiuti = aiuti; vista(); }
  function fine() {
    const s = g.squadre[0].stat, v = g.vincitore === 0, p = tr('{0} a {1}', ...g.punti), i = gara.isola; stato = 'fine'; ultima = { v, punti: [...g.punti] };
    if (i === undefined) return schermo(S9.avviso({ titolo: v ? tr('Hai vinto!') : tr('Ha vinto il computer'), sotto: tr('{0}. Schiacciate {1}, muri {2}, tocchi perfetti {3}.', p, s.schiacciate, s.muri, s.perfetti), vinto: v, mia: gara.tipi[0], tasti: [['rivincita', tr('Rivincita')], ['cambia', tr('Cambia coppia'), 'scuro'], ['home', tr('Menu'), 'scuro']] }));
    if (v) {
      Torneo.vinta(torneo, i);
      if (ISOLE[i].capo) { schermo(S9.avviso({ titolo: tr('Campioni delle isole!'), sotto: tr(torneo.vite === 1 ? 'Hai battuto Oni {0}, con una vita rimasta. La prossima volta cambia coppia: gli avversari saranno diversi.' : 'Hai battuto Oni {0}, con {1} vite rimaste. La prossima volta cambia coppia: gli avversari saranno diversi.', p, torneo.vite), vinto: true, mia: gara.tipi[0], tasti: [['torneo', tr('Nuovo torneo')], ['home', tr('Menu'), 'scuro']] })); torneo = null; segna(); return; }
      segna(); const n = torneo.vinte.length;
      return schermo(S9.avviso({ titolo: tr('Isola vinta!'), sotto: tr(n === 1 ? '{0}. Hai vinto 1 isola.' : '{0}. Hai vinto {1} isole.', p, n) + (ISOLE[i].premio === 'vita' ? tr(' Guadagni una vita.') : ''), vinto: true, mia: gara.tipi[0], tasti: [['mappa', tr('Prossima isola')], ['home', tr('Menu'), 'scuro']] }));
    }
    torneo.vite--;
    if (torneo.vite > 0) { segna(); return schermo(S9.avviso({ titolo: tr('Persa'), sotto: tr(torneo.vite === 1 ? '{0}. Ti resta una vita. Puoi riprovare questa isola.' : '{0}. Ti restano {1} vite. Puoi riprovare questa isola.', p, torneo.vite), mia: gara.tipi[0], tasti: [['gioca', tr('Riprova')], ['mappa', tr('Torna alla mappa'), 'scuro']] })); }
    const n = torneo.vinte.length; torneo = null; segna();
    schermo(S9.avviso({ titolo: tr('Torneo finito'), sotto: tr("{0}. Isole vinte: {1} di 6. Riparti con la stessa coppia o provane un'altra.", p, n), mia: gara.tipi[0], tasti: [['torneo', tr('Nuovo torneo')], ['home', tr('Menu'), 'scuro']] }));
  }
  document.addEventListener('visibilitychange', () => document.hidden && lezione < 0 && !guida && pausa());
  addEventListener('resize', () => { if (pronto) misura(); });

  // --- barra in alto e tasti ---
  let prec = {};
  const cambia = (k, v, f) => { if (prec[k] !== v) { prec[k] = v; f(v); } };
  const tacche = document.querySelectorAll('.en b');
  // le parole larghe si stringono per stare nel tasto: conta la larghezza vera, non il numero di lettere
  const righello = document.createElement('canvas').getContext('2d');
  const scritta = (id, v) => { const e = $(id); e.textContent = v; righello.font = '100px ' + getComputedStyle(e).fontFamily; e.style.setProperty('--f', Math.min(1, 343 / Math.max(...v.split(' ').map(p => righello.measureText(p).width)))); };
  function pannello() {
    [0, 1].forEach(i => cambia('p' + i, g.punti[i], v => $('punti' + i).textContent = v));
    g.squadre.forEach((s, i) => [0, 1].forEach(n => cambia('e' + i + n, Math.round(clamp(s.energia - n, 0, 1) * 100), v => tacche[i * 2 + n].style.width = v + '%')));
    const s = g.squadre[0], p = s.g[s.attivo], aria = p.y > 30, e = s.energia, m = mossa(g, s, p), batte = g.fase === 'battuta' && g.serve === 0;
    cambia('at', s.attivo, v => [...$('facce0').children].forEach((f, i) => f.classList.toggle('ora1', i === v)));
    if (m) cambia('s', tr(m.nome), v => $('speciale').setAttribute('aria-label', v));
    cambia('an', Math.round(clamp(e / m.costo, 0, 1) * 50) * 2, v => $('speciale').style.setProperty('--e', v + '%'));      // l'anello mostra quanta energia manca
    cambia('sc', e >= m.costo - .001 ? 'si' : 'no', v => { $('speciale').classList.toggle('si', v === 'si'); $('speciale').classList.toggle('no', v === 'no'); });
    cambia('l', batte && !g.lancio ? tr('Lancia') : g.fase === 'gioco' && p.y > 40 && !p.doppio && nostra(g, s) ? tr('Capriola') : tr('Salta'), v => scritta('salta', v));
    cambia('c', batte ? tr('Batti') : aria && nostra(g, s) ? tr('Schiaccia') : tr('Forte'), v => scritta('colpisci', v));
    cambia('mo', aria && nostra(g, s) ? tr('Pallonetto') : tr('Morbido'), v => scritta('morbido', v));
    cambia('tu', tr('Tuffo'), v => scritta('tuffo', v));
    cambia('mv', g.fase === 'battuta', v => $('morbido').classList.toggle('via', v));
    // il tasto si accende solo a palla in gioco: in battuta si guarda la barra, che lampeggia prima
    const ora = guida ? (guida.pronto && !guida.pausa ? ['', 'morbido', 'salta', 'colpisci'][guida.n] || '' : '') : aiuti && g.fase === 'gioco' ? consiglio(g, s) : '';
    cambia('o', ora, v => { for (const n of ['salta', 'colpisci', 'morbido', 'tuffo']) $(n).classList.toggle('ora', v === n); });
  }

  // la palla non deve sparire dietro punteggio e ritratti: quando ci passa, si velano
  function velati() { const [x, y] = Scena.palla, w = radice.clientWidth, alta = y < 84; cambia('v0', alta && x < 270, v => document.querySelector('.sq').classList.toggle('velato', v)); cambia('v1', alta && x > w - 330, v => document.querySelectorAll('.sq')[1].classList.toggle('velato', v)); cambia('vc', alta && Math.abs(x - w / 2) < 110, v => $('conto').classList.toggle('velato', v)); }

  // --- ciclo ---
  const DT = 1 / 120; let ultimo = 0, resto = 0;
  function quadro(ms) {
    requestAnimationFrame(quadro);
    const dt = Math.min(.05, (ms - ultimo) / 1000 || 0); ultimo = ms;
    if (dito === null) { inp.x = (tasti.dx || 0) - (tasti.sx || 0); inp.y = (tasti.su || 0) - (tasti.giu || 0); }
    if (stato === 'gioca') {
      if (fermo > 0) fermo -= dt; else resto += dt * (guida ? ritmo(dt) : lezione >= 0 && g.fase !== 'punto' ? g.lento : 1);
      if (lezione >= 0) avanti(dt);
      while (resto >= DT) {
        resto -= DT;
        passo(g, { ...inp, ...(guida?.n ? { x: 0, y: 0 } : {}), ...una, tieni: !!(giu.colpisci || giu.morbido) }, DT);      // nella guida, una volta sotto la palla, ci resta
        for (const n in una) delete una[n]; if (guida?.ferma && guida.n === 0) Object.assign(g.palla, guida.ferma);
        for (const e of g.eventi) evento(e); g.eventi = [];
      }
      if (lezione < 0 && !guida && g.vincitore !== null && g.t > 1.6) fine();
    }
    if (stato === 'gioca') { pannello(); velati(); }
    if (stato === 'gioca' || velo) Scena.disegna(g, stato === 'pausa' ? 0 : dt, { ...inp, aiuti: aiuti || !!guida });
  }
  async function avvia(d = {}) {
    const c = $('carico');
    let rotto = false; c.onclick = null; c.textContent = tr('Carico le immagini');
    const cop = $('cop'); cop.src = 'img-3f40e9f4/copertina.' + (window.GO_AVIF ? 'avif' : 'webp'); const pronta = Promise.race([cop.decode(), new Promise(r => setTimeout(r, 6000))]).catch(() => {});      // se tarda, il menu si apre lo stesso
    try { await Scena.carica(u => { if (!rotto) c.textContent = tr('Carico le immagini: {0}%', Math.round(u * 100)); }); }
    catch { rotto = true; c.innerHTML = `<span>${tr('Non riesco a caricare le immagini. Controlla la connessione.')}<br><button class="bt t" id="riprovacarico" style="margin-top:20px;padding:14px 26px">${tr('Riprova')}</button></span>`; $('riprovacarico').onclick = () => { Scena.scorda(); avvia(d); }; return; }
    await pronta; pronto = true; c.hidden = true; misura(); if (!torneo && Torneo.valido(d.torneo)) torneo = d.torneo; home();
    if (d.gara && d.gara.tipi && (d.gara.isola === undefined ? d.gara.tipi.every(eroi) && NOMI[d.gara.livello] : torneo)) { await inizia({ ...(d.gara.isola === undefined ? d.gara : { ...Torneo.gara(torneo, d.gara.isola), isola: d.gara.isola }), punti: d.punti, serve: d.serve }); pausa(); }
    requestAnimationFrame(quadro);
  }
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => ({ torneo, ...(lezione < 0 && !guida && (stato === 'gioca' || stato === 'pausa') ? { gara, punti: g.punti, serve: g.serve } : {}) }));
  hot?.ready ? hot.ready(avvia) : avvia(hot?.data ?? {});
  // tasto Indietro del telefono: un passo indietro. false = siamo già nel menu del volley
  window.volleyIndietro = () => {
    if (stato === 'gioca') { if (guida) { guida.dopo = home; fineGuida(); } else lezione >= 0 ? esci() : pausa(); return true; }
    const attesa = Attesa.aperta || !$('carico').hidden; if (!pronto || !attesa && $('titolo') && $('guida')) return false;
    turno++; home(); return true;
  };
  window.volleyProva = { evento, avvia: o => inizia(o), indietro: () => volleyIndietro(), get guida() { return guida; }, get g() { return g; }, get stato() { return stato; }, get torneo() { return torneo; }, get gara() { return gara; } };
}
