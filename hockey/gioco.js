// Schermate, tasti, suoni e ciclo.
const tr = Lingua.tr;
{
  const $ = i => document.getElementById(i), radice = $('g'), salva = (n, v) => { try { localStorage.setItem('hockey-' + n, v); } catch {} }, leggi = (n, d) => { try { return localStorage.getItem('hockey-' + n) ?? d; } catch { return d; } };
  // menu: maschi sopra, femmine sotto; tre colonne per ruolo (forti, veloci, furbi)
  const ORDINE = 'dako otto argo ares tiko oni milo rio bao tara kora rosa vega mia zuri luna lulu flora'.split(' '), POSTO = Object.fromEntries(ORDINE.map((t, i) => [t, i])), RUOLO = { forte: 'Strong', veloce: 'Fast', furbo: 'Clever' };
  const NOME = { dako: 'Dako', otto: 'Otto', argo: 'Argo', ares: 'Ares', tiko: 'Tiko', oni: 'Oni', milo: 'Milo', rio: 'Rio', bao: 'Bao', tara: 'Tara', kora: 'Kora', rosa: 'Rosa', vega: 'Vega', mia: 'Mia', zuri: 'Zuri', luna: 'Luna', lulu: 'Lulu', flora: 'Flora' }, TASTO = { fuoco: 'Fire shot', terremoto: 'Earthquake', muro: 'Ice wall', scatto: 'Dash', tripla: 'Triple shot', lingua: 'Tongue', grido: 'War cry', gelo: 'Freeze' };
  const SPIEGA = { fuoco: 'Fire shot: very fast, with the puck.', terremoto: 'Earthquake: knocks down rivals nearby.', muro: 'Ice wall: closes your goal for 4 seconds.', scatto: 'Dash: a leap that can steal the puck.', tripla: 'Triple shot: three pucks, only one is real.', lingua: 'Tongue: grabs the puck from far away.', grido: 'War cry: 5 seconds faster, nobody falls.', gelo: 'Freeze: slows down rivals nearby.' }, LIV = { facile: 'Easy', medio: 'Medium', difficile: 'Hard' };
  let coppia = leggi('coppia', 'argo,ares').split(',').filter(x => TIPI[x]).slice(0, 2), guarda = coppia[0], livello = LIV[leggi('livello', '')] ? leggi('livello', '') : 'facile', suoni = leggi('suoni', '1') === '1', aiuti = leggi('aiuti', '1') === '1'; if (coppia.length < 2 || coppia[0] === coppia[1]) { coppia = ['argo', 'ares']; guarda = 'argo'; }
  let stato = 'carica', g = nuovaPartita({ auto: true }), una = {}, fermo = 0, resto = 0, ultimo = 0, prec = {}, comandiDa = 'menu', inCoppa = false, festa = false, passi = 0;
  let coppa = null; try { coppa = JSON.parse(leggi('coppa', 'null')); } catch {} coppa = Coppa.aggiorna(coppa); if (!Coppa.valida(coppa)) coppa = null;
  const salvaCoppa = () => salva('coppa', JSON.stringify(coppa));
  // avversari della partita libera: due a caso, si vedono nel menu e cambiano dopo ogni partita. Oni aspetta in finale di coppa
  let rivali = []; const altri = () => { if (rivali.length < 2) { const l = ORDINE.filter(t => t !== 'oni' && !coppia.includes(t)); rivali = [0, 1].map(() => l.splice(Math.random() * l.length | 0, 1)[0]); } return rivali; };
  const figure = (c, n) => [...c.map(t => Scena.chiaveFig(t, 0)), ...n.map(t => Scena.chiaveFig(t, 1))], ultimi = () => nuovaPartita({ tipi: [coppia, altri()] }).portieri.map(q => Scena.chiaveFig('p-' + q.tipo, q.sq));

  const K = Comandi.crea({ radice, zona: $('leva'), base: $('base'), pomo: $('pomo'), attivo: () => stato === 'gioca', fascia: 96,
    tasti: { tira: { el: $('tira'), codici: ['KeyX', 'KeyJ', 'Space'] }, passa: { el: $('passa'), codici: ['KeyC', 'KeyK'] }, sponda: { el: $('sponda'), codici: ['KeyV', 'KeyU'] }, scatta: { el: $('scatta'), codici: ['ShiftLeft', 'ShiftRight', 'KeyI'] }, mossa: { el: $('mossa'), codici: ['KeyB', 'KeyL'] } },
    giu: n => { una[n] = true; audio(); }, pausa: () => stato === 'gioca' ? pausa() : stato === 'pausa' && riprendi(), misura: (w, h) => adatta(w, h) });
  function adatta(w, h) { const z = Math.min(w / 844, h / 390); $('palco').style.transform = `translate(${(w - 844 * z) / 2}px,${(h - 390 * z) / 2}px) scale(${z})`; $('cop').style.setProperty('--x', (w - 844 * z) / 2 + 300 * z + 'px'); if (Scena.img.facce) Scena.misura(w, h, 96); }
  const back = Comandi.indietro(() => { if (stato === 'gioca') { pausa(); return true; } if (stato === 'comandi') { chiudi(); return true; } if (stato === 'pausa' || stato === 'fine' || stato === 'coppa' || stato === 'squadra') { home(); return true; } return false; });

  // --- suoni ---
  let ac; function audio() { if (!suoni) return; try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume().catch(() => {}); } catch {} }
  function suona(f, d, tipo = 'sine', v = .2, a = f, dopo = 0) { if (!suoni || !ac || stato !== 'gioca' && !festa) return; const t = ac.currentTime + dopo, o = ac.createOscillator(), n = ac.createGain(); o.type = tipo; if (tipo !== 'sawtooth') o.detune.value = Math.random() * 140 - 70; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(a, t + d); n.gain.setValueAtTime(v, t); n.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(n).connect(ac.destination); o.start(t); o.stop(t + d); }
  let rumoreB; function fruscio(d, v, freq, q = 1) { if (!suoni || !ac || stato !== 'gioca') return; if (!rumoreB) { rumoreB = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const x = rumoreB.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), n = ac.createGain(), t = ac.currentTime; s.buffer = rumoreB; s.loop = true; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; n.gain.setValueAtTime(v, t); n.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f).connect(n).connect(ac.destination); s.start(t); s.stop(t + d); }

  // pubblico: un brusio continuo che cresce quando il disco è vicino a una porta e ai gol
  let folla, follaV = 0; function pubblico(v) {
    if (!ac || !suoni) v = 0; if (!folla) { if (!v) return; const b = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate), x = b.getChannelData(0); let y = 0; for (let i = 0; i < x.length; i++) { y = y * .96 + (Math.random() * 2 - 1) * .2; x[i] = y * Math.min(1, i / 4000, (x.length - i) / 4000) * (.8 + .2 * Math.sin(i / x.length * Math.PI * 6)); } const s = ac.createBufferSource(), f = ac.createBiquadFilter(); folla = ac.createGain(); folla.gain.value = 0; s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = .5; s.connect(f).connect(folla).connect(ac.destination); s.start(); }
    if (Math.abs(v - follaV) > .008 || !v && follaV) { follaV = v; folla.gain.setTargetAtTime(v, ac.currentTime, v ? .35 : .06); }
  }

  function evento(e) {
    const M = Scena, p = e.p, mio = p && p.sq === 0;
    switch (e.tipo) {
      case 'cambio': if (stato === 'gioca') M.cambio(e.p); break;
      case 'via': suona(1900, .16, 'square', .05, 1700); suona(1900, .3, 'square', .05, 1700, .2); break;
      case 'prende': suona(330, .05, 'triangle', .16, 240); if (e.volo && mio) M.scrivi(tr('Perfect pass!'), p.x, p.z, 18, '#8fe3ff', .7); break;
      case 'tiro': suona(210, .13, 'square', .18, 60); fruscio(.12, .3, 2400); M.spruzzo(e.x, e.z, 8 + 10 * e.forza); if (e.forza > .8) { M.effetto('stella', e.x, e.z, 14, 120, .2); M.scuoti(7); fermo = .04; } break;
      case 'passa': suona(420, .07, 'triangle', .22, 260); M.spruzzo(p.x + p.f * 40, p.z, 4); if (e.sponda && mio) M.scrivi(tr('Off the boards!'), p.x, p.z, 20, '#8fe3ff'); break;
      case 'spallata': fruscio(.16, .18, 900); M.spruzzo(p.x, p.z, 10); break;
      case 'allungo': fruscio(.1, .16, 1800); M.spruzzo(p.x + p.f * 70, p.z, 4); break;
      case 'botta': suona(120, .2, 'square', .24, 40); fruscio(.18, .4, 500); M.effetto('stella', (p.x + e.o.x) / 2, e.o.z, 95, 170, .25); M.spruzzo(e.o.x, e.o.z, 14); M.scuoti(10); fermo = .06; M.scrivi(tr('Crash!'), e.o.x, e.o.z, 24, mio ? '#ffe100' : '#fff'); if (mio) Effetti.colpo(30); break;
      case 'ruba': suona(500, .08, 'triangle', .2, 700); if (mio) M.scrivi(tr('Stolen!'), p.x, p.z, 20, '#ffe100'); M.spruzzo(p.x, p.z, 6); break;
      case 'frena': fruscio(.22, .22, 3800, 2); M.spruzzo(p.x, p.z, 12, '#fff', .9, p.vx * .6); break;
      case 'sponda': { const v = Math.min(1, e.forza / 900); suona(e.corpo ? 90 : 150, .1, 'square', .05 + .16 * v, 55); M.spruzzo(e.x, e.z, 3 + 5 * v); break; }
      case 'palo': suona(1250, .5, 'triangle', .3, 1180); suona(1870, .4, 'sine', .15, 1800); M.scrivi(tr('Post!'), e.x, e.z, 30, '#ffe100'); M.scuoti(8); fermo = .06; break;
      case 'parata': suona(160, .12, 'square', .18, 80); M.spruzzo(e.k.x, e.k.z, 10); if (e.forte > 700) { M.effetto('stella', e.k.x, e.k.z, 70, 110, .2); M.scrivi(tr('Saved!'), e.k.x, e.k.z, 24, e.k.sq ? '#d9c4ff' : '#ffe100'); } break;
      case 'murato': suona(260, .3, 'triangle', .25, 120); M.spruzzo(e.x, e.z, 18, '#9fe4ff', 1.2); M.scrivi(tr('Blocked!'), e.x, e.z, 26, '#9fe4ff'); break;
      case 'mossa': suona(140, .4, 'sawtooth', .2, 700); M.cinema(tr(TASTO[e.m]) + '!', { fuoco: '#ff8a3a', terremoto: '#ff8a00', muro: '#9fe4ff', scatto: '#5ff0d0', tripla: '#b98cff', lingua: '#ff8fa8', grido: '#ffb21a', gelo: '#9fe4ff' }[e.m]); fermo = .22; if (e.m === 'terremoto') { M.onda(p.x, p.z); M.scuoti(22); suona(60, .7, 'sawtooth', .28, 28); M.spruzzo(p.x, p.z, 30, '#fff', 1.7); } if (e.m === 'scatto') { M.effetto('fumo', e.da.x, e.da.z, 70, 180, .5); M.effetto('fumo', p.x, p.z, 70, 160, .4); } if (e.m === 'fuoco' || e.m === 'tripla') M.scuoti(14); if (e.m === 'grido') { suona(180, .6, 'sawtooth', .2, 320); suona(240, .6, 'sawtooth', .14, 420, .05); M.scuoti(9); } if (e.m === 'gelo') { M.onda(p.x, p.z); fruscio(.6, .25, 5200, 3); suona(1400, .5, 'triangle', .14, 500); M.spruzzo(p.x, p.z, 26, '#bfeaff', 1.6); } if (e.m === 'lingua') { suona(260, .18, 'sine', .3, 900); M.scrivi(tr('Stolen!'), p.x, p.z, 20, '#ffe100'); } break;
      case 'niente': suona(170, .09, 'square', .08, 140); M.scrivi(tr(e.manca ? 'Not ready yet' : COL_DISCO.includes(p.T.mossa) ? 'You need the puck' : 'Too far'), p.x, p.z, 18); break;
      case 'gol': M.pulisci(); M.scuoti(e.fuoco ? 22 : 14); M.festeggia(e.sq ? .6 : 2.6); M.spruzzo(e.x, e.z, 34, e.sq ? '#b79bff' : '#ffe100', 1.8); M.effetto(e.fuoco ? 'fuoco' : 'stella', e.x, e.z, 50, 220, .4); M.scrivi(tr(e.sq ? 'Goal for the computer' : 'Goal!'), null, 0, e.sq ? 32 : 54, e.sq ? '#fff' : '#ffe100', 1.8); fruscio(e.sq ? .8 : 2, e.sq ? .12 : .3, 700, .6); (e.sq ? [330, 247] : [233, 233, 311, 392]).forEach((f, i) => suona(f, .3, 'sawtooth', .13, f, i * .17)); if (!e.sq) Effetti.colpo([50, 40, 80]); fermo = .1; break;
      case 'fine': case 'oro': suona(1900, .5, 'square', .06, 1600); break;
    }
  }

  // --- schermate ---
  const box = (x, y, w, h) => `left:${x}px;top:${y}px;width:${w}px;height:${h}px;`, bt = (a, t, x, y, w, h, c = '') => `<button class="bt t ${c}" data-fa="${a}" style="${box(x, y, w, h)}">${t}</button>`, fascia = (x, w, col) => `<div class="fascia" style="left:${x}px;width:${w}px;background:${col}"></div>`;
  const faccia = (t, v, w) => `<i class="fa" style="width:${w}px;height:${w}px;background-size:${w * 18}px ${w * 2}px;background-position:${-POSTO[t] * w}px ${v ? -w : 0}px"></i>`, tacche = n => [1, 2, 3, 4, 5].map(i => `<i class="tacca${i <= n ? ' piena' : ''}"></i>`).join(''), grande = (t, v, posa, x, y, h, gira) => { const V = HOCKEY[t], f = V.f[posa], im = Scena.img[Scena.chiaveFig(t, v)], z = h / 215 / V.q; return im ? `<i style="left:${x - (gira ? f.w - f.bx : f.bx) * z}px;top:${y - f.by * z}px;width:${f.w * z}px;height:${f.h * z}px;background:url(${im.src}) ${-f.x * z}px ${-f.y * z}px/${im.naturalWidth * z}px ${im.naturalHeight * z}px no-repeat;pointer-events:none;${gira ? 'transform:scaleX(-1);' : ''}"></i>` : ''; };
  const mostra = (h, velo) => { $('palco').innerHTML = h; $('cop').hidden = true; $('menu').hidden = false; $('menu').classList.toggle('velo', !!velo); radice.classList.toggle('coperto', !!velo); }, partita = v => { for (const i of ['alto', 'conto', 'pausa', 'tasti', 'leva']) $(i).hidden = !v; if (!v) $('dritta').hidden = true; };
  const effetti = () => { const v = Effetti.vibra; return opzioni(v ? 133 : 196, 338) + bt('scossa', tr(Effetti.scossa ? 'Shake: on' : 'Shake: off'), v ? 481 : 544, 338, 108, 44, 'piccolo' + (Effetti.scossa ? ' acceso' : '')) + (v ? bt('vibrazione', tr(Effetti.vibrazione ? 'Vibration: on' : 'Vibration: off'), 597, 338, 130, 44, 'piccolo' + (Effetti.vibrazione ? ' acceso' : '')) : ''); };
  const opzioni = (x, y) => bt('suoni', tr(suoni ? 'Sound: on' : 'Sound: off'), x, y, 104, 44, 'piccolo' + (suoni ? ' acceso' : '')) + bt('aiuti', tr(aiuti ? 'Tips: on' : 'Tips: off'), x + 112, y, 98, 44, 'piccolo' + (aiuti ? ' acceso' : '')) + bt('lingua', tr('Language: EN'), x + 218, y, 122, 44, 'piccolo');
  // prima schermata: la copertina e le scelte principali. La squadra si cambia nella pagina dopo
  function home() {
    stato = 'menu'; festa = inCoppa = false; pubblico(0); partita(false); Scena.pulisci(); document.title = tr('Ice Hockey 2 vs 2'); document.documentElement.lang = Lingua.ora; const servono = figure(coppia, altri());
    if (servono.some(f => !Scena.img[f])) Scena.carica(servono).catch(() => {});
    mostra(`<div class="pannello"></div><h1 class="t nome" style="left:32px;top:14px;width:290px;text-align:center">${tr('Hockey')}</h1>
    ${bt('coppa', tr(coppa && !intatta(coppa) ? 'Resume cup' : 'Cup'), 26, 78, 294, 54)}${bt('gioca', tr('Quick match'), 25, 141, 292, 48, 'scuro grosso')}
    ${Object.keys(LIV).map((l, i) => bt('livello:' + l, tr(LIV[l]), 24 + i * 98, 198, 92, 46, 'piccolo' + (l === livello ? ' acceso' : ''))).join('')}
    <button class="bt t scuro" data-fa="squadra" style="${box(22, 253, 288, 52)}display:flex;align-items:center;justify-content:center;gap:14px;overflow:hidden">${tr('Team')}<span style="display:flex;gap:4px;transform:skewX(10deg)">${coppia.map(t => `<span style="background:#e02b2b">${faccia(t, 0, 46)}</span>`).join('')}</span></button>
    ${bt('comandi', tr('Controls'), 21, 314, 139, 46, 'piccolo')}${bt('lingua', tr('Language: EN'), 167, 314, 139, 46, 'piccolo')}`); $('cop').hidden = false;
  }
  const intatta = c => c.tappa === 0 && c.vite === Coppa.VITE;
  function squadra() {
    if (stato !== 'squadra') back.arma(); stato = 'squadra'; festa = inCoppa = false; pubblico(0); partita(false); Scena.pulisci(); document.title = tr('Ice Hockey 2 vs 2'); document.documentElement.lang = Lingua.ora; const [a, b] = altri(), T = TIPI[guarda], servono = figure(coppia, [a, b]);
    if (servono.some(f => !Scena.img[f])) Scena.carica(servono).then(() => stato === 'squadra' && squadra(), () => {});
    mostra(`${fascia(-1200, 1650, '#e02b2b')}${fascia(450, 1700, '#5a2bb0')}${fascia(444, 12, '#ffe100')}
    ${grande(b, 1, 'attesa', 775, 330, 200, 1)}${grande(a, 1, 'attesa', 722, 378, 200, 1)}${grande(coppia[0], 0, 'carica', 566, 322, 200)}${grande(coppia[1], 0, 'attesa', 488, 378, 200)}
    <h1 class="t" style="left:26px;top:10px;font-size:31px;line-height:1.15;white-space:nowrap">${tr('Pick two')}</h1>${opzioni(492, 10)}
    ${ORDINE.map((t, i) => `<button class="casella${coppia.includes(t) ? ' presa' : ''}" data-fa="scegli" data-arg="${t}" aria-label="${NOME[t]}" aria-pressed="${coppia.includes(t)}" style="${box(28 + i % 9 * 42 + (i % 9 / 3 | 0) * 3, 72 + (i / 9 | 0) * 49, 39, 45)}"><span style="position:absolute;left:-3px;top:0">${faccia(t, 0, 40)}</span></button>`).join('')}
    ${Object.values(RUOLO).map((n, i) => `<b class="t" style="left:${28 + i * 129}px;top:53px;width:123px;text-align:center;font-size:13px;line-height:17px">${tr(n)}</b>`).join('')}<div class="scheda" style="${box(28, 172, 381, 72)}"></div><p style="left:40px;top:175px;width:366px;font-size:17px;white-space:nowrap"><b style="color:#ffe100;font-size:19px">${NOME[guarda]}</b><br>${tr(SPIEGA[T.mossa])}</p>
    <div style="left:42px;top:222px;width:360px;display:flex;justify-content:space-between;font-size:15px">${['Speed', 'Shot', 'Strength'].map((n, i) => `<span>${tr(n)} ${tacche(T.stat[i])}</span>`).join('')}</div>
    ${Object.keys(LIV).map((l, i) => bt('livello:' + l, tr(LIV[l]), 30 + i * 127, 250, 120, 46, 'piccolo' + (l === livello ? ' acceso' : ''))).join('')}
    ${bt('gioca', tr('Play'), 32, 308, 138, 64)}${bt('coppa', tr('Cup'), 178, 308, 112, 64)}${bt('menu', tr('Menu'), 298, 308, 108, 64, 'scuro')}`);
  }
  // nella partita libera lo stadio cambia ogni volta; nella coppa ce n'è uno per tappa
  let giroStadi = Math.random() * 5 | 0; function inizia() { giroStadi = (giroStadi + 1) % 5; avviaPartita({ tipi: [coppia, altri()], livello, stadio: giroStadi }); }
  async function avviaPartita(dati) {
    audio(); const n = nuovaPartita(dati), servono = [...n.p, ...n.portieri].map(q => Scena.chiaveFig((q.portiere ? 'p-' : '') + q.tipo, q.sq));
    if (servono.some(f => !Scena.img[f])) { stato = 'carica'; Attesa.mostra({ testo: tr('Loading the rink'), quota: 0, gira: true, ritardo: 200 }); try { await Scena.carica(servono, Attesa.quota); } catch { Attesa.togli(); return errore(() => avviaPartita(dati)); } Attesa.togli(); }
    await Scena.scegliStadio(dati.stadio ?? 4); Scena.libera([...servono, ...figure(coppia, altri())]); g = n; Scena.pulisci(); prec = {}; resto = fermo = 0; for (const i of [0, 1]) $('facce' + i).innerHTML = dati.tipi[i].map(t => faccia(t, i, 40)).join(''); vai(); }

  // --- coppa: cinque partite, tre vite, un potere dopo ogni vittoria ---
  const nomeTappa = i => i === 4 ? tr('Final') : tr('Match {0}', i + 1);
  const cuori = n => `<span role="img" aria-label="${tr('Lives: {0}', n)}">${[1, 2, 3].map(i => `<svg width="30" height="28" viewBox="0 0 32 30" style="margin-left:4px"><path d="M16 28Q2 18 3 10q2-7 9-5 3 1 4 4 1-3 4-4 7-2 9 5 1 8-13 18z" fill="${i <= n ? '#ffe100' : '#ffffff40'}" stroke="#17131f" stroke-width="2.5"/></svg>`).join('')}</span>`;
  const sfondo = `${fascia(-1200, 2050, '#e02b2b')}${fascia(850, 1300, '#5a2bb0')}${fascia(844, 12, '#ffe100')}`;
  function schermoCoppa() {
    const nuova = stato !== 'coppa'; stato = 'coppa'; festa = false; inCoppa = false; pubblico(0); partita(false); Scena.pulisci(); if (nuova) back.arma(); if (!coppa || intatta(coppa) && coppa.coppia.join() !== coppia.join()) { coppa = Coppa.nuova(coppia); salvaCoppa(); }
    const c = coppa;
    mostra(`${sfondo}<h1 class="t" style="left:30px;top:14px;font-size:28px">${tr('Ice Cup')}</h1><div style="left:560px;top:16px;display:flex">${c.coppia.map(t => faccia(t, 0, 48)).join('')}</div><div style="right:34px;top:24px">${cuori(c.vite)}</div>
    ${c.nemici.map((n, i) => `<div class="tappa${i < c.tappa ? ' fatta' : i === c.tappa ? ' ora' : ''}" style="${box(32 + i * 158, 80, 146, 112)};background:linear-gradient(#17131fd0,#17131f20 45%,#17131fd8),url(${Scena.miniatura(i)}) center/cover"><b class="t" style="font-size:12.5px;line-height:26px;white-space:nowrap">${tr(STADI[i].nome)}</b><span>${n.map(t => faccia(t, 1, 54)).join('')}</span><em>${i < c.tappa ? tr('Won') : i === c.tappa ? tr('Next') : nomeTappa(i)}</em></div>`).join('')}
    <div class="scheda" style="${box(32, 208, 778, 78)}"></div><p style="left:50px;top:217px;width:744px;font-size:19px;line-height:1.35"><b style="color:#ffe100;font-size:21px">${nomeTappa(c.tappa)}: ${tr(STADI[c.tappa].nome)}</b> &nbsp; ${tr('Against {0} and {1}', ...c.nemici[c.tappa].map(t => NOME[t]))}<br>${tr(intatta(c) ? 'Five matches, harder and harder. Every loss costs a life.' : c.tappa === 4 ? 'Oni is bigger, faster and almost impossible to move.' : 'If you lose, you can try this match again.')}</p>
    ${bt('partitaCoppa', tr('Play'), 32, 308, 260, 64)}${bt('menu', tr('Menu'), 306, 308, 126, 64, 'scuro')}${intatta(c) ? '' : bt('azzera', tr('Start over'), 590, 308, 200, 64, 'scuro')}`);
  }
  function fineCoppa(v, riga) {
    if (v) {
      const n = coppa.tappa; if (Coppa.vinta(coppa) === 'coppa') {
        const chi = [...coppa.coppia]; coppa = null; salvaCoppa(); festa = true; [262, 330, 392, 523, 392, 523].forEach((f, i) => suona(f, i > 4 ? .8 : .22, 'sawtooth', .13, f, i * .17)); fruscio(3, .25, 700, .6); Effetti.colpo([60, 50, 60, 50, 160]);
        return mostra(`${sfondo}${grande(chi[1], 0, 'esulta', 545, 372, 215)}${grande(chi[0], 0, 'esulta', 700, 384, 215)}<svg width="150" height="150" viewBox="0 0 100 100" style="left:180px;top:14px"><path d="M26 22H8q0 28 24 30M74 22h18q0 28-24 30" fill="none" stroke="#17131f" stroke-width="13"/><path d="M26 22H8q0 28 24 30M74 22h18q0 28-24 30" fill="none" stroke="#ffe100" stroke-width="6"/><path d="M24 10h52q0 44-20 52v14h14v14H30V76h14V62Q24 54 24 10z" fill="#ffe100" stroke="#17131f" stroke-width="4" stroke-linejoin="round"/><path d="M36 20q1 20 8 30" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg><h1 class="t" style="left:30px;width:460px;top:172px;text-align:center;font-size:32px;line-height:1.1">${tr('The cup is yours!')}</h1><p style="left:30px;width:460px;top:210px;text-align:center;font-size:20px">${riga}</p>${bt('menu', tr('Menu'), 160, 300, 200, 62)}`);
      }
      salvaCoppa(); return avviso(tr(n === 3 ? 'You are in the final!' : 'You win!'), riga, bt('partitaCoppa', tr('Next match'), 222, 242, 190, 60) + bt('coppa', tr('Cup'), 432, 242, 190, 60, 'scuro'));
    }
    const vivo = Coppa.persa(coppa), v2 = coppa.vite; if (!vivo) coppa = null; salvaCoppa();
    if (vivo) avviso(tr('The computer wins'), riga, bt('partitaCoppa', tr('Try again'), 222, 254, 190, 56) + bt('menu', tr('Menu'), 432, 254, 190, 56, 'scuro'), `<div style="left:172px;width:500px;top:216px;text-align:center">${cuori(v2)}</div>`);
    else avviso(tr('The cup ends here'), riga, bt('rifai', tr('New cup'), 222, 242, 190, 60) + bt('menu', tr('Menu'), 432, 242, 190, 60, 'scuro'));
  }
  function vai() { $('menu').hidden = true; radice.classList.remove('coperto'); partita(true); una = {}; stato = 'gioca'; back.arma(); }
  const avviso = (titolo, sotto, tasti, altro = '') => mostra(`<div class="scheda" style="${box(172, 62, 500, 266)}"></div><h2 class="t" style="left:172px;width:500px;top:84px;text-align:center;font-size:32px">${titolo}</h2><p style="left:192px;width:460px;top:134px;text-align:center;font-size:20px">${sotto}</p>${tasti}${altro}`, true);
  function pausa() { stato = 'pausa'; pubblico(0); K.lascia(); avviso(tr('Pause'), tr('You are {0} to {1}.', ...g.punti), bt('riprendi', tr('Resume'), 212, 174, 200, 58) + bt('comandi', tr('Controls'), 432, 174, 200, 58, 'scuro') + (inCoppa ? bt('menu', tr('Quit match'), 322, 246, 200, 50, 'scuro') : bt('gioca', tr('Restart'), 212, 246, 200, 50, 'scuro') + bt('menu', tr('Quit match'), 432, 246, 200, 50, 'scuro')), effetti()); }
  function riprendi() { vai(); }
  function fine() { stato = 'fine'; if (!inCoppa) rivali = []; pubblico(0); K.lascia(); const v = g.vincitore === 0, s = g.stat[0], riga = `<span class="t" style="font-size:40px;line-height:1.1;color:#ffe100">${g.punti[0]} - ${g.punti[1]}</span><br>${tr('Shots {0}, saves {1}, checks {2}, passes {3}.', s.tiri, s.parate, s.spallate, s.passaggi)}`; if (inCoppa) return fineCoppa(v, riga); avviso(tr(v ? 'You win!' : 'The computer wins'), riga, bt('gioca', tr('Rematch'), 222, 242, 190, 60) + bt('menu', tr('Menu'), 432, 242, 190, 60, 'scuro')); }
  function comandi() { comandiDa = stato; stato = 'comandi'; if (comandiDa === 'menu') back.arma(); const r = [[K.pc ? 'Arrows' : 'Stick', 'Skate. You slide when you turn, so turn early.'], ['Shoot / Check', 'Hold for power, stick up or down picks the corner. Without the puck, knocks down the nearest rival.', 'X'], ['Pass / Switch', 'Straight to your teammate. Without the puck, changes the player you control.', 'C'], ['Bounce / Poke', 'Passes off the boards. Without the puck, reaches out with the stick to steal it.', 'V'], ['Sprint', 'Hold to skate faster. The ring shows how much breath is left.', 'Shift'], ['Special', 'When the yellow bar is full.', 'B']];
    mostra(`<div class="scheda" style="${box(62, 20, 720, 350)}"></div><h2 class="t" style="left:100px;top:34px;font-size:26px">${tr('Controls')}</h2><div id="righe" style="left:96px;top:82px;width:660px">${r.map(([a, b, t]) => `<div><b class="t">${a.split(' / ').map(q => tr(q)).join(' / ')}${K.pc && t ? ` (${t})` : ''}</b><span>${tr(b)}</span></div>`).join('')}</div>${bt('chiudi', tr('Close'), 560, 306, 180, 52)}`, comandiDa !== 'menu'); }
  function chiudi() { if (comandiDa === 'pausa') pausa(); else home(); }
  $('palco').addEventListener('click', e => {
    const b = e.target.closest('[data-fa]'); if (!b) return; audio(); const [a, x] = b.dataset.fa.split(':'), di = () => comandiAggiorna();
    if (a === 'gioca') inizia(); else if (a === 'coppa') schermoCoppa(); else if (a === 'azzera' && !b.dataset.sicuro) { b.dataset.sicuro = 1; b.textContent = tr('Lose it all?'); b.classList.remove('scuro'); } else if (a === 'rifai' || a === 'azzera') { coppa = Coppa.nuova(coppia); salvaCoppa(); stato = 'rifai'; schermoCoppa(); } else if (a === 'partitaCoppa') { inCoppa = true; avviaPartita(Coppa.gara(coppa)); }
    else if (a === 'scossa') { Effetti.scossa = !Effetti.scossa; di(); if (Effetti.scossa) Scena.scuoti(10); } else if (a === 'vibrazione') { Effetti.vibrazione = !Effetti.vibrazione; Effetti.colpo(40); di(); } else if (a === 'menu') home(); else if (a === 'riprendi') riprendi(); else if (a === 'squadra') squadra(); else if (a === 'comandi') comandi(); else if (a === 'chiudi') chiudi();
    else if (a === 'livello') { livello = x; salva('livello', x); di(); } else if (a === 'suoni') { suoni = !suoni; salva('suoni', +suoni); di(); } else if (a === 'aiuti') { aiuti = !aiuti; salva('aiuti', +aiuti); di(); } else if (a === 'lingua') { Lingua.cambia(Lingua.ora === 'it' ? 'en' : 'it'); prec = {}; di(); }
    else if (a === 'scegli') { const t = b.dataset.arg; guarda = t; if (!coppia.includes(t)) { coppia = [coppia[1], t]; salva('coppia', coppia); } squadra(); }
  });
  const comandiAggiorna = () => stato === 'pausa' ? pausa() : stato === 'squadra' ? squadra() : home();
  $('pausa').addEventListener('click', () => stato === 'gioca' && pausa()); document.addEventListener('visibilitychange', () => document.hidden && stato === 'gioca' && pausa());

  // --- barra in alto, tasti, dritte ---
  const cambia = (n, v, f) => { if (prec[n] !== v) { prec[n] = v; f(v); } }, barre = document.querySelectorAll('.en b'); let visto = {}, dritta = '', drittaT = 0, sbuffo = 0;
  function pannello(dt) {
    const p = io(g), d = g.disco, tuo = d.di === p || d.per === p, s = Math.max(0, Math.ceil(g.tempo));
    for (const i of [0, 1]) { cambia('p' + i, g.punti[i], v => $('punti' + i).textContent = v); cambia('e' + i, Math.round(g.energia[i] * 50), v => { barre[i].style.transform = `scaleX(${v / 50})`; if (!i) $('mossa').style.setProperty('--q', v * 2); }); }
    cambia('t', g.oro ? tr('GOLD') : `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`, v => $('tempo').textContent = v); cambia('tp', g.oro || s <= 15, v => $('tempo').classList.toggle('poco', v)); cambia('a', g.attivo, v => [...$('facce0').children].forEach((f, i) => f.classList.toggle('ora1', i === v)));
    cambia('sp', Scena.sottoPunti(g), v => $('conto').classList.toggle('via', v));
    cambia('f', Math.round(g.fiato[0] * 50), v => $('scatta').style.setProperty('--q', v * 2)); cambia('fv', g.fiato[0] < R.scatto.minimo && !p.scatta, v => $('scatta').classList.toggle('vuoto', v)); K.etichetta('scatta', tr('Sprint')); if (p.scatta && g.fase === 'gioco' && (sbuffo -= dt) <= 0) { sbuffo = .09; Scena.spruzzo(p.x - p.dx * 26, p.z - p.dz * 26, 2, '#fff', .45, -p.vx * .3); }
    K.etichetta('tira', tr(tuo ? 'Shoot' : 'Check'), tuo ? 'attacca' : 'difende'); K.etichetta('passa', tr(tuo ? 'Pass' : 'Switch'), tuo ? 'attacca' : 'difende'); cambia('ch', tuo && d.di === p && p.carica === null && g.fase === 'gioco' && altro(g, p).terra <= 0 && ingombro(g, 0, d, altro(g, p).x, altro(g, p).z) < 46, v => $('sponda').classList.toggle('ora', v)); K.etichetta('sponda', tr(tuo ? 'Bounce' : 'Poke'), tuo ? 'attacca' : 'difende'); K.etichetta('mossa', tr(TASTO[p.T.mossa]), g.energia[0] >= 1 && (!COL_DISCO.includes(p.T.mossa) || d.di === p) ? 'si' : 'no');
    // il tasto che copre te o il disco si fa trasparente
    const punti = [Scena.sullo(p.x, p.z, 60), Scena.sullo(d.x, d.z)]; for (const n of ['tira', 'passa', 'sponda', 'scatta', 'mossa']) { const e = $(n), r = e.offsetWidth / 2, x = e.offsetLeft + r, y = e.offsetTop + r; cambia('s' + n, punti.some(q => Math.hypot(q[0] - x, q[1] - y) < r + 14), v => e.classList.toggle('sopra', v)); }
    // una dritta per volta, finché quella cosa non è stata fatta tre volte
    let q = ''; if (aiuti && g.fase === 'gioco') { const n = g.p.filter(o => o.sq && o.terra <= 0), v = n.reduce((m, o) => Math.min(m, dist(o, p)), 999); q = d.di === p ? (R.lungo - p.x < 470 ? 'Hold Shoot, release to fire' : v < 105 ? (ingombro(g, 0, d, altro(g, p).x, altro(g, p).z) < 46 ? 'Way closed: pass off the boards' : 'Under pressure: pass the puck') : g.energia[0] >= 1 ? 'Your special move is ready' : 'Skate to the right goal') : d.di && d.di.sq && !d.di.portiere ? (dist(p, d.di) < 170 ? 'Press Check to knock the puck away' : '') : !d.di && !d.per ? 'Get the puck: skate over it' : ''; if ((visto[q] || 0) >= 3) q = ''; }
    drittaT -= dt; if (Scena.occupata) q = ''; if (tuo !== prec.tuo) { prec.tuo = tuo; drittaT = 0; } if (q !== dritta && (drittaT <= 0 || Scena.occupata)) { if (q) { visto[q] = (visto[q] || 0) + 1; drittaT = 1.4; } dritta = q; $('dritta').hidden = !q; if (q) $('dritta').textContent = tr(q); }
  }

  const DT = 1 / 120, RITMO = .92;      // un filo più lento del tempo vero, per dare il tempo di leggere l'azione
  function quadro(ms) {
    requestAnimationFrame(quadro); const dt = Math.min(.05, (ms - ultimo) / 1000 || 0); ultimo = ms; if (stato === 'carica' || stato === 'menu' || stato === 'squadra' || stato === 'coppa') return; const gira = stato === 'gioca';
    const inp = { x: K.x, z: -K.y };
    if (gira) {
      if (fermo > 0) fermo -= dt; else resto += dt * RITMO;
      while (resto >= DT) { resto -= DT; passo(g, { ...inp, tieni: K.tenuti.tira !== undefined, scatta: K.tenuti.scatta !== undefined, preme: una.tira, passa: una.passa, sponda: una.sponda, mossa: una.mossa }, DT); una = {}; const ev = g.eventi; g.eventi = []; ev.forEach(evento); if (fermo > 0) { resto = 0; break; } }
      { const p = io(g), v = Math.hypot(p.vx, p.vz); passi -= dt * v / 260; if (passi <= 0 && v > 90 && p.terra <= 0) { passi = .36; fruscio(.13, .02 + v / 9000, 3000 + Math.random() * 1400, 1.4); } pubblico(g.fase === 'gol' ? .5 : .1 + .16 * Math.max(0, Math.abs(g.disco.x) - 350) / 450); }
      pannello(dt); if (g.fase === 'fine' && g.t > 1.4) fine();
    }
    if (stato !== 'comandi' || comandiDa !== 'menu') Scena.disegna(g, gira ? dt : 0, inp);
  }
  function errore(ancora) { mostra(`<div class="scheda" style="${box(172, 90, 500, 200)}"></div><p style="left:200px;width:444px;top:122px;text-align:center;font-size:22px">${tr('Cannot load the images. Check the connection.')}</p><button class="bt t" id="riprova" style="${box(322, 200, 200, 60)}">${tr('Try again')}</button>`); $('riprova').onclick = ancora; }
  async function avvia() {
    partita(false); $('menu').hidden = true; Attesa.mostra({ testo: tr('Loading the rink'), quota: 0, gira: true });
    try { await Scena.carica(['copertina', 'facce', 'stella', 'fumo', 'fuoco', ...figure(coppia, altri()), ...ultimi()], Attesa.quota); try { await Promise.race([document.fonts.load('20px "Dela Gothic One"'), new Promise(r => setTimeout(r, 2500))]); } catch {} }
    catch { Attesa.togli(); return errore(avvia); }
    $('cop').src = Scena.img.copertina.src; Attesa.togli(); K.misura(); home(); requestAnimationFrame(quadro);
    // le altre figure arrivano mentre si sta nel menu, una alla volta, solo nella memoria del browser
    await new Promise(r => setTimeout(r, 1500)); if (navigator.connection?.saveData) return; while (window.hockeyProva?.stato !== 'gioca') await new Promise(r => setTimeout(r, 2000)); for (const s of [1, 0]) for (const t of ORDINE) if (!Scena.img[Scena.chiaveFig(t, s)]) try { await (await fetch(`img-718fa0c8/${Scena.chiaveFig(t, s)}.${window.GO_AVIF ? 'avif' : 'webp'}`)).blob(); } catch { return; }
  }
  avvia();
  window.hockeyIndietro = () => window.sportIndietro(); window.hockeyProva = { K, evento, get g() { return g; }, set g(v) { g = v; }, get coppa() { return coppa; }, get stato() { return stato; } };
}
