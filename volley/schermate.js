// Disegno delle schermate (stile Sfida) in un palco di 844 x 390, ingrandito o rimpicciolito per stare nello schermo.
const Schermate = (() => {
  const box = (x, y, w, h, s = '') => `left:${x}px;top:${y}px;width:${w}px;height:${h}px;${s}`;
  const ordine = EROI, STAT = ['Velocità', 'Salto', 'Potenza', 'Mira', 'Difesa'];
  const faccia = (k, viola, w, stile = '') => `<i class="fa" style="width:${w}px;height:${w}px;background-size:${w * ordine.length}px ${w * 2}px;background-position:${-ordine.indexOf(FIGURA(k)) * w}px ${viola ? -w : 0}px;${stile}"></i>`;
  const coppia = c => c.map(k => tr(TIPI[k].nome)).join(' + ');
  const bt = (id, testo, x, y, w, h, extra = '', arg = '') => `<button class="bt t ${extra}" id="${id}" data-fa="${id}" data-arg="${arg}" style="${box(x, y, w, h)}"><span>${testo}</span></button>`;
  const fascia = (x, w, col, extra = '') => `<div class="fascia" style="left:${x}px;width:${w}px;background:${col};${extra}"></div>`;
  const righe = 'repeating-linear-gradient(90deg,#fff0 0 30px,#ffffff12 30px 35px)';
  // figura in piedi: x a sinistra, piedi = dove poggia, h = altezza di un personaggio di misura normale; gli altri in proporzione
  const grande = (k, viola, x, piedi, h, stile = '') => { const a = h * rispetto(k, 'scheda2'); return `<img src="img-772dc6b3/grande-${k}-${viola ? 'viola' : 'rosso'}.webp" alt="" style="left:${x}px;top:${(piedi - a).toFixed(1)}px;height:${a.toFixed(1)}px;${stile}">`; };
  const barre = v => [0, 1, 2, 3, 4].map(j => `<i class="tacca${j < v ? ' piena' : ''}"></i>`).join('');
  // figura presa dai fotogrammi già caricati
  function posa(k, n, x, y, h, stile = '') { const f = FOTO[k][n], z = h / f.h; return `<canvas class="posa" data-k="${k}" data-n="${n}" width="${f.w}" height="${f.h}" style="left:${x - f.w * z / 2}px;top:${y - h}px;width:${f.w * z}px;height:${h}px;${stile}"></canvas>`; }

  function home({ torneo, nuovo }) {
    // copertina a destra (#cop in index.html), scelte nel pannello. Sotto Lingua resta libera la riga 309-355: il sito ci mette «Altri sport»
    return `<div class="pannello"></div><h1 class="t nome" id="titolo" style="left:32px;top:14px;width:290px;text-align:center">Volley</h1>
    ${torneo ? bt('riprenditorneo', tr('Riprendi il torneo'), 26, 78, 294, 54) + bt('torneo', tr('Ricomincia'), 25, 141, 128, 48, 'scuro stretto') + bt('libera', tr('Partita libera'), 161, 141, 156, 48, 'scuro stretto') : bt('torneo', tr('Torneo delle isole'), 26, 78, 294, 54) + bt('libera', tr('Partita libera'), 25, 141, 292, 48, 'scuro')}
    ${bt('impara', tr('Impara la battuta'), 24, 198, 288, 48, nuovo ? 'bianco' : 'scuro')}
    ${bt('guida', tr('Comandi'), 23, 255, 139, 46, 'piccolo')}${bt('lingua', tr('Lingua: IT'), 169, 255, 139, 46, 'piccolo')}`;
  }
  const opzioni = (x, y, aiuti, suoni) => bt('aiuti', tr(aiuti ? 'Aiuti: sì' : 'Aiuti: no'), x, y, 114, 44, 'piccolo ' + (aiuti ? 'acceso' : ''), '').replace('data-fa', `aria-pressed="${aiuti}" data-fa`) + bt('suono', tr(suoni ? 'Suoni: sì' : 'Suoni: no'), x + 121, y, 114, 44, 'piccolo ' + (suoni ? 'acceso' : '')).replace('data-fa', `aria-pressed="${suoni}" data-fa`) + bt('lingua', tr('Lingua: IT'), x + 242, y, 114, 44, 'piccolo lingua')
    + [...(Effetti.vibra ? [['vibra', Effetti.vibrazione ? 'Vibrazione: sì' : 'Vibrazione: no', Effetti.vibrazione]] : []), ['scossa', Effetti.scossa ? 'Scossa schermo: sì' : 'Scossa schermo: no', Effetti.scossa]].map(([id, n, v], i) => bt(id, tr(n), x + i * 181, y + 51, 175, 44, 'piccolo ' + (v ? 'acceso' : '')).replace('data-fa', `aria-pressed="${v}" data-fa`)).join('');

  function scelta({ torneo, mia, guarda, posto, altri, livello, NOMI }) {
    const T = TIPI[guarda], M = MOSSE[T.mossa];
    return `${fascia(-900, 1310, '#e02b2b')}${fascia(-900, 1310, righe)}${fascia(410, 130, '#17131f')}${fascia(540, 1400, '#5a2bb0')}${fascia(540, 1400, righe)}
    ${grande(mia[1], 0, 118, 392, 322, `${posto === 1 ? '' : 'filter:brightness(.8)'}`)}${grande(mia[0], 0, -24, 392, 322, `${posto === 0 ? '' : 'filter:brightness(.8)'}`)}
    ${torneo ? `<img src="img-772dc6b3/grande-oni-viola.webp" alt="" style="left:590px;top:14px;width:250px;transform:scaleX(-1)">` : grande(altri[1], 1, 712, 392, 318, 'transform:scaleX(-1);filter:brightness(.8)') + grande(altri[0], 1, 606, 392, 318, 'transform:scaleX(-1)')}
    <h2 class="t" id="titolo" style="left:18px;top:6px;font-size:23px">${coppia(mia)}</h2>
    <div class="t" style="right:16px;top:8px;font-size:18px;-webkit-text-stroke:6px #17131f;paint-order:stroke fill">${torneo ? tr('Torneo delle isole') : coppia(altri)}</div>
    <div class="t vs" style="left:384px;top:30px">VS</div>
    <div style="${box(276, 102, 310, 142)}">${EROI.map((k, i) => { const n = mia.indexOf(k); return `<button class="casella${k === guarda ? ' vista' : n >= 0 ? ' presa' : ''}" id="eroe-${k}" data-fa="eroe" data-arg="${k}" aria-label="${tr(TIPI[k].nome)}" style="${box(i % 6 * 49 + 14 - (i / 6 | 0) * 7, (i / 6 | 0) * 47, 46, 44, `background:${TIPI[k].col}`)}">${faccia(k, 0, 46, 'left:-3px;top:-3px;transform:skewX(8deg)')}${n >= 0 ? `<b class="t">${n + 1}</b>` : ''}</button>`; }).join('')}</div>
    <div class="banda" style="top:248px"></div>
    <div class="t" style="left:18px;top:253px;font-size:21px;color:#ffe100">${tr(T.nome)}</div>
    <div style="left:18px;top:284px;font-size:17px;line-height:1.25">${tr('Punto forte')}: ${tr(T.forte).toLowerCase()}<br>${tr('Punto debole')}: ${tr(T.debole).toLowerCase()}</div>
    <div style="left:18px;top:330px;width:300px;font-size:17px;line-height:1.15"><b style="color:#ffe100">${tr(M.nome)}</b> (${M.costo === 1 ? tr('1 tacca') : tr('2 tacche')}). ${tr(M.che)}</div>
    <div style="left:334px;top:257px">${STAT.map((n, i) => `<div style="${box(0, i * 25, 190, 22)}font-size:17px"><span style="left:0;top:0">${tr(n)}</span><span style="left:74px;top:4px;white-space:nowrap">${barre(T.barre[i])}</span></div>`).join('')}</div>
    ${torneo ? `<div style="left:556px;top:258px;width:270px;font-size:17px;line-height:1.2">${tr('6 partite a 7 punti, 3 vite. Avversari diversi a ogni isola.')}</div>` : Object.entries(NOMI).map(([k, n], i) => bt('liv-' + k, tr(n[0]), 548 + i * 92, 256, 90, 46, 'piccolo ' + (k === livello ? 'acceso' : '')).replace(`data-fa="liv-${k}"`, `data-fa="liv" aria-pressed="${k === livello}"`).replace('data-arg=""', `data-arg="${k}"`)).join('')}
    ${bt('home', tr('Indietro'), 552, 318, 118, 54, 'scuro vetro')}${bt('pronti', tr('Pronti'), 682, 318, 146, 54)}`;
  }

  const TINTE = [['#ffcf5a', '#e39a16'], ['#ffcf5a', '#e39a16'], ['#ff5a4d', '#a81c2c'], ['#ff8fb8', '#b8437a'], ['#ffb03a', '#b8620f'], ['#5fd3ff', '#1c78b8'], ['#7fe08a', '#1f8a55']];
  const isola = ({ x, y }, [c, d], on) => `<g transform="translate(${x} ${y})"><path d="M-66 18L-40 40 46 40 70 16 40 52-30 54Z" fill="#fff3"/><path d="M-60 6L-34 38 -8 30 8 44 40 34 62 2Z" fill="${d}"/><path d="M-8 30L8 44 40 34 62 2 14 14Z" fill="#0004"/><path d="M-60 6L-38-14 34-18 62 2 14 14Z" fill="${c}"/><path d="M-38-14L34-18 62 2 20-4Z" fill="#fff5"/>${on ? '<path d="M-60 6L-38-14 34-18 62 2 40 34 8 44-8 30-34 38Z" fill="none" stroke="#fff" stroke-width="4"/>' : ''}</g>`;
  function mappa({ t, scelta: s }) {
    const via = Torneo.possibili(t), qui = t.vinte.length ? t.vinte[t.vinte.length - 1] : -1, I = ISOLE[s], N = t.nemici[s], capo = I.capo;
    const strade = ISOLE.flatMap((i, a) => i.va.map(b => [a, b]));
    return `<div class="pieno" style="background:#2a1f66"></div>${fascia(-900, 1100, '#e02b2b')}${fascia(200, 460, righe)}
    <div class="capo"><img src="img-772dc6b3/grande-oni-viola.webp" alt="" style="left:-8px;top:26px;width:270px"></div>
    <svg width="844" height="390" viewBox="0 0 844 390" style="left:0;top:0;overflow:visible"><path d="M785-430L487 825" stroke="#ffe100" stroke-width="6"/>${[[150, 350], [250, 60], [520, 300], [380, 350], [250, 250]].map(([x, y]) => `<path d="M${x} ${y}l16-9 16 9 16-9" stroke="#fff5" stroke-width="4" fill="none"/>`).join('')}
    ${strade.map(([a, b]) => { const A = ISOLE[a], B = b === 7 ? { x: 650, y: 140 } : ISOLE[b], i = t.vinte.indexOf(a), f = i >= 0 && t.vinte[i + 1] === b, ora = a === qui && b === s; return `<path d="M${A.x} ${A.y}L${B.x} ${B.y}" stroke="${f || ora ? '#ffe100' : '#fff'}" stroke-width="${f || ora ? 9 : 5}" ${f ? '' : `stroke-dasharray="12 9" opacity="${ora ? 1 : .7}"`}/>`; }).join('')}
    ${ISOLE.slice(0, 7).map((i, n) => isola(i, TINTE[n], n === s)).join('')}</svg>
    ${ISOLE.slice(0, 7).map((i, n) => t.vinte.includes(n) ? n === qui ? '' : `<div class="t num" style="${box(i.x - 19, i.y - 25, 38, 34)}">${t.vinte.indexOf(n) + 1}</div>`
      : `<button class="isola${n === s ? ' vista' : ''}${via.includes(n) ? '' : ' lontana'}" id="isola-${n}" data-fa="isola" data-arg="${n}" aria-label="${tr(i.nome)}" style="${box(i.x - 54, i.y - 54, 108, 54)}">${t.nemici[n].map((k, j) => faccia(k, 1, 54, `left:${j * 48 - 1}px;top:-3px;transform:skewX(12deg)`)).join('')}</button>`).join('')}
    ${qui >= 0 && qui < 7 ? posa(t.coppia[1], 'corsa1', ISOLE[qui].x - 24, ISOLE[qui].y + 20, 84 * rispetto(t.coppia[1], 'corsa1')) + posa(t.coppia[0], 'corsa1', ISOLE[qui].x + 20, ISOLE[qui].y + 18, 80 * rispetto(t.coppia[0], 'corsa1')) : ''}
    <h2 class="t" id="titolo" style="left:16px;top:8px;font-size:26px">${tr('Le isole')}</h2><div style="left:16px;top:44px;font-size:18px">${tr('Vite')}</div>${Array.from({ length: Math.max(3, t.vite) }, (_, i) => `<i class="tacca grossa${i < t.vite ? ' piena' : ''}" style="position:absolute;left:${58 + i * 24}px;top:48px"></i>`).join('')}
    <button class="tocca" id="isola-7" data-fa="isola" data-arg="7" aria-label="${tr('Isola del capo')}" style="${box(700, 120, 144, 130)}"></button>
    <div class="t" style="right:18px;top:246px;font-size:34px;color:#ffe100">Oni</div><div style="right:18px;top:284px;font-size:17px">${tr("L'isola del capo")}</div>
    <div class="cartello" style="${box(330, 308, 258, 70)}"></div>
    <div class="t" id="sfidanti" style="left:346px;top:312px;font-size:16px;white-space:nowrap">${capo ? tr('Oni, da solo contro due') : coppia(N)}</div>
    <div style="left:342px;top:334px;font-size:16px;line-height:1.2;color:#ffe100;white-space:nowrap">${capo ? tr('Tocca tre volte di fila e a metà si infuria') : N.map(k => tr(TIPI[k].nome) + ': ' + tr(MOSSE[TIPI[k].mossa].nome)).join(', ')}<br><span style="color:#fff">${capo ? tr('A 9 punti. Dopo ogni tiro è lento') : I.premio ? tr('Premio: una vita') : tr('Partita a 7 punti')}</span></div>
    ${via.includes(s) ? bt('gioca', tr('Gioca'), 600, 316, 120, 54) : `<div style="${box(614, 326, 116, 40)}font-size:17px;line-height:1.1">${tr('Non ci sei<br>ancora arrivato')}</div>`}${bt('home', tr('Esci'), 736, 316, 92, 54, 'scuro vetro')}`;
  }

  // esito o pausa: titolo, frase, pulsanti [id, testo, tipo]
  function avviso({ titolo, sotto, tasti, mia, vinto, velo, aiuti, suoni }) {
    return `${velo ? '<div class="pieno" style="background:#17131fb8"></div>' : `${fascia(-900, 1330, vinto ? '#e02b2b' : '#17131f')}${fascia(-900, 1330, righe)}${fascia(430, 1500, vinto ? '#e39a16' : '#5a2bb0')}${fascia(424, 12, '#ffe100')}`}
    ${velo ? '' : mia.map((k, i) => { const n = vinto ? ['battuta6', 'battuta5'][i] : 'battuta7'; return posa(k, n, 580 + i * 160, 366, (vinto ? 280 : 250) * rispetto(k, n)); }).join('')}
    <h1 class="t" id="titolo" style="left:24px;top:24px;font-size:34px;line-height:1.05;width:${velo ? 780 : 420}px">${titolo}</h1>
    <p id="sotto" style="left:24px;top:${velo ? 70 : 106}px;width:${velo ? 790 : 380}px;font-size:19px;line-height:1.25">${sotto}</p>
    ${tasti.map(([id, s, tipo = ''], i) => bt(id, s, 24, (velo ? 130 : 196) + i * 62, 300, 52, tipo && !vinto && !velo ? tipo + ' vetro' : tipo)).join('')}${velo ? opzioni(360, 132, aiuti, suoni) : ''}`;
  }
  // quattro figure, ognuna con il tasto da premere
  // le opzioni stanno nella pagina dei comandi, in alto a destra
  function interruttori(pc, aiuti, suoni) {
    const L = [['aiuti', aiuti ? 'Aiuti: sì' : 'Aiuti: no', aiuti, 108], ['suono', suoni ? 'Suoni: sì' : 'Suoni: no', suoni, 108], ...(Effetti.vibra ? [['vibra', Effetti.vibrazione ? 'Vibrazione: sì' : 'Vibrazione: no', Effetti.vibrazione, 134]] : []), ['scossa', Effetti.scossa ? 'Scossa schermo: sì' : 'Scossa schermo: no', Effetti.scossa, 164]];
    let x = 826; return L.reverse().map(([id, n, v, w]) => (x -= w + 6, bt(id, tr(n), x, 8, w, 44, 'piccolo ' + (v ? 'acceso' : '')).replace('data-fa', `aria-pressed="${v}" data-fa`))).join('');
  }
  function guida({ pc, coppia: [a, b], aiuti, suoni }) {
    const Q = [[tr('Muovi'), a, 'corsa1', 'leva', tr('Frecce'), tr('Il compagno si sposta da solo.')], [tr('Forte'), b, 'terra4', 'colpisci', tr('X o J'), tr('Schiacci in aria. Da terra tiri subito di là.')], [tr('Morbido'), a, 'terra3', 'morbido', tr('V o L'), tr('Passi al compagno. In aria è un pallonetto.')],
      [tr('Tuffo'), b, 'terra7', 'tuffo', tr('F o I'), tr('Per le palle lontane. La palla va al compagno.')], [tr('Salta'), a, 'salto4', 'salta', tr('Spazio'), tr('Per schiacciare o murare. Due volte: capriola.')], [tr('Mossa speciale'), b, 'battuta4', 'mossa', tr('B o U'), tr("Quando il tasto è giallo hai l'energia che serve.")]];
    const tasto = { leva: 'background:#17131f55', colpisci: 'background:#e02b2b', mossa: 'background:#ffe100;color:#17131f;border-color:#17131f' }, nero = 'background:#17131f';
    return `<div class="pieno" style="background:#5a2bb0"></div>${fascia(-900, 1330, '#e02b2b')}${fascia(-900, 1330, righe)}
    <h1 class="t" id="titolo" style="left:24px;top:12px;font-size:28px">${tr('Comandi')}</h1>${interruttori(pc, aiuti, suoni)}${pc ? `<div style="left:488px;top:331px;width:180px;font-size:17px;line-height:1.15">${tr('Esc: pausa. Vanno bene anche i tasti WASD.')}</div>` : ''}
    ${Q.map(([t, k, n, tipo, chiave, s], i) => { const f = FOTO[k][n], h = Math.min(88, 84 * f.h / f.w), x = 22 + i % 3 * 270, y = 60 + (i / 3 | 0) * 128; return `<div class="scheda" style="${box(x + 4, y, 256, 120)}"></div>
    ${posa(k, n, x + 50, y + 110, h)}
    ${pc ? `<div class="capotasto t" style="${box(x + 100, y + 32, chiave.length * 10 + 24, 28)}"><span>${chiave}</span></div>` : tipo === 'leva' ? `<div class="tondo" style="${box(x + 98, y + 42, 56, 56, tasto.leva)}"></div><div class="tondo" style="${box(x + 113, y + 57, 26, 26, 'background:#fff')}"></div>` : `<div class="tondo t" style="${box(x + 98, y + 42, 56, 56, (tasto[tipo] || nero) + ';font-size:' + (t.length > 6 ? 9 : 11) + 'px')}">${tipo === 'mossa' ? '<svg viewBox="0 0 24 24" width="32" style="position:static" aria-hidden="true"><path d="M13.500 1 4 13.500h6L8.500 23 20 9.500h-6.500L16 1z" fill="currentColor"/></svg>' : `<span>${t}</span>`}</div>`}
    <div class="t" style="left:${x + 100}px;top:${y + 9}px;font-size:16px;color:#ffe100;white-space:nowrap">${t}</div><div style="left:${x + (pc ? 98 : 162)}px;top:${y + (pc ? 68 : 33)}px;width:${pc ? 152 : 92}px;font-size:${pc ? 16 : 15}px;line-height:1.08">${s}</div>`; }).join('')}
    ${bt('allenati', tr('Prova i colpi'), 24, 326, 210, 50)}${bt('impara', tr('Impara la battuta'), 250, 326, 220, 50, 'scuro')}${bt('home', tr('Indietro'), 676, 326, 144, 50, 'scuro')}`;
  }
  function disegnaPose(el, img) { for (const c of el.querySelectorAll('.posa')) { const f = FOTO[c.dataset.k][c.dataset.n], i = img[FIGURA(c.dataset.k) + '-rosso']; if (i) c.getContext('2d').drawImage(i, f.x, f.y, f.w, f.h, 0, 0, f.w, f.h); } }
  return { home, scelta, mappa, avviso, guida, disegnaPose, faccia };
})();
