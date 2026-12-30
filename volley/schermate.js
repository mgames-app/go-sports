// Disegno delle schermate (stile Sfida) in un palco di 844 x 390, ingrandito o rimpicciolito per stare nello schermo.
const Schermate = (() => {
  const box = (x, y, w, h, s = '') => `left:${x}px;top:${y}px;width:${w}px;height:${h}px;${s}`;
  const ordine = Object.keys(FOTO), STAT = ['Velocità', 'Salto', 'Potenza', 'Mira', 'Difesa'];
  const faccia = (k, viola, w, stile = '') => `<i class="fa" style="width:${w}px;height:${w}px;background-size:${w * ordine.length}px ${w * 2}px;background-position:${-ordine.indexOf(k) * w}px ${viola ? -w : 0}px;${stile}"></i>`;
  const coppia = c => c.map(k => tr(TIPI[k].nome)).join(' + ');
  const bt = (id, testo, x, y, w, h, extra = '', arg = '') => `<button class="bt t ${extra}" id="${id}" data-fa="${id}" data-arg="${arg}" style="${box(x, y, w, h)}"><span>${testo}</span></button>`;
  const fascia = (x, w, col, extra = '') => `<div class="fascia" style="left:${x}px;width:${w}px;background:${col};${extra}"></div>`;
  const righe = 'repeating-linear-gradient(90deg,#fff0 0 30px,#ffffff12 30px 35px)';
  // figura in piedi: x a sinistra, piedi = dove poggia, h = altezza di un personaggio di misura normale; gli altri in proporzione
  const grande = (k, viola, x, piedi, h, stile = '') => { const a = h * rispetto(k, 'scheda2'); return `<img src="img-0d49d996/grande-${k}-${viola ? 'viola' : 'rosso'}.webp" alt="" style="left:${x}px;top:${(piedi - a).toFixed(1)}px;height:${a.toFixed(1)}px;${stile}">`; };
  const barre = v => [0, 1, 2, 3, 4].map(j => `<i class="tacca${j < v ? ' piena' : ''}"></i>`).join('');
  // figura presa dai fotogrammi già caricati
  function posa(k, n, x, y, h, stile = '') { const f = FOTO[k][n], z = h / f.h; return `<canvas class="posa" data-k="${k}" data-n="${n}" width="${f.w}" height="${f.h}" style="left:${x - f.w * z / 2}px;top:${y - h}px;width:${f.w * z}px;height:${h}px;${stile}"></canvas>`; }

  function home({ torneo, coppia: c, aiuti, suoni, nuovo }) {
    return `${fascia(-900, 1330, '#e02b2b')}${fascia(-900, 1330, righe)}${fascia(430, 1500, '#5a2bb0')}${fascia(424, 12, '#ffe100')}
    ${grande(c[1], 0, 636, 446, 390)}${grande(c[0], 0, 462, 446, 390)}
    <h1 class="t" id="titolo" style="left:24px;top:14px;font-size:40px;line-height:1">${tr('Volley<br>2 contro 2')}</h1>
    ${torneo ? bt('riprenditorneo', tr('Riprendi il torneo'), 24, 104, 330, 58) + bt('torneo', tr('Ricomincia'), 24, 170, 160, 48, 'scuro') + bt('libera', tr('Partita libera'), 194, 170, 190, 48, 'scuro') : bt('torneo', tr('Torneo delle isole'), 24, 104, 330, 58) + bt('libera', tr('Partita libera'), 24, 170, 250, 48, 'scuro')}
    ${bt('impara', tr('Impara la battuta'), 24, 226, 230, 48, nuovo ? 'bianco' : 'scuro')}${bt('guida', tr('Comandi'), 264, 226, 130, 48, 'scuro')}
    ${opzioni(24, 288, aiuti, suoni)}`;
  }
  const opzioni = (x, y, aiuti, suoni) => bt('aiuti', tr(aiuti ? 'Aiuti: sì' : 'Aiuti: no'), x, y, 114, 44, 'piccolo ' + (aiuti ? 'acceso' : ''), '').replace('data-fa', `aria-pressed="${aiuti}" data-fa`) + bt('suono', tr(suoni ? 'Suoni: sì' : 'Suoni: no'), x + 121, y, 114, 44, 'piccolo ' + (suoni ? 'acceso' : '')).replace('data-fa', `aria-pressed="${suoni}" data-fa`) + bt('lingua', tr('Lingua: IT'), x + 242, y, 114, 44, 'piccolo lingua')
    + [...(Effetti.vibra ? [['vibra', Effetti.vibrazione ? 'Vibrazione: sì' : 'Vibrazione: no', Effetti.vibrazione]] : []), ['scossa', Effetti.scossa ? 'Scossa schermo: sì' : 'Scossa schermo: no', Effetti.scossa]].map(([id, n, v], i) => bt(id, tr(n), x + i * 181, y + 51, 175, 44, 'piccolo ' + (v ? 'acceso' : '')).replace('data-fa', `aria-pressed="${v}" data-fa`)).join('');

  function scelta({ torneo, mia, guarda, posto, altri, livello, NOMI }) {
    const T = TIPI[guarda], M = MOSSE[T.mossa];
    return `${fascia(-900, 1310, '#e02b2b')}${fascia(-900, 1310, righe)}${fascia(410, 130, '#17131f')}${fascia(540, 1400, '#5a2bb0')}${fascia(540, 1400, righe)}
    ${grande(mia[1], 0, 176, 392, 340, `${posto === 1 ? '' : 'filter:brightness(.8)'}`)}${grande(mia[0], 0, 14, 392, 340, `${posto === 0 ? '' : 'filter:brightness(.8)'}`)}
    ${torneo ? `<img src="img-0d49d996/grande-oni-viola.webp" alt="" style="left:560px;top:30px;width:330px">` : grande(altri[1], 1, 706, 392, 330, 'transform:scaleX(-1);filter:brightness(.8)') + grande(altri[0], 1, 600, 392, 330, 'transform:scaleX(-1)')}
    <h2 class="t" id="titolo" style="left:18px;top:6px;font-size:23px">${coppia(mia)}</h2>
    <div class="t" style="right:16px;top:8px;font-size:18px;-webkit-text-stroke:6px #17131f;paint-order:stroke fill">${torneo ? tr('Torneo delle isole') : coppia(altri)}</div>
    <div class="t vs" style="left:384px;top:30px">VS</div>
    <div style="${box(336, 102, 220, 142)}">${EROI.map((k, i) => { const n = mia.indexOf(k); return `<button class="casella${k === guarda ? ' vista' : n >= 0 ? ' presa' : ''}" id="eroe-${k}" data-fa="eroe" data-arg="${k}" aria-label="${tr(TIPI[k].nome)}" style="${box(((i % 4) + (i >> 2 === EROI.length - 1 >> 2 ? (3 - (EROI.length - 1) % 4) / 2 : 0)) * 55 + 10 - (i >> 2) * 7, (i >> 2) * 47, 52, 44, `background:${TIPI[k].col}`)}">${faccia(k, 0, 52, 'left:-3px;top:-5px;transform:skewX(8deg)')}${n >= 0 ? `<b class="t">${n + 1}</b>` : ''}</button>`; }).join('')}</div>
    <div class="banda" style="top:248px"></div>
    <div class="t" style="left:18px;top:253px;font-size:21px;color:#ffe100">${tr(T.nome)}</div>
    <div style="left:18px;top:284px;font-size:17px;line-height:1.25">${tr('Forte')}: ${tr(T.forte).toLowerCase()}<br>${tr('Debole')}: ${tr(T.debole).toLowerCase()}</div>
    <div style="left:18px;top:330px;width:300px;font-size:17px;line-height:1.15"><b style="color:#ffe100">${tr(M.nome)}</b> (${M.costo === 1 ? tr('1 tacca') : tr('2 tacche')}). ${tr(M.che)}</div>
    <div style="left:334px;top:257px">${STAT.map((n, i) => `<div style="${box(0, i * 25, 190, 22)}font-size:17px"><span style="left:0;top:0">${tr(n)}</span><span style="left:74px;top:4px;white-space:nowrap">${barre(T.barre[i])}</span></div>`).join('')}</div>
    ${torneo ? `<div style="left:556px;top:258px;width:270px;font-size:17px;line-height:1.2">${tr('6 partite a 7 punti, 3 vite. Dopo ogni vittoria scegli un potere.')}</div>` : Object.entries(NOMI).map(([k, n], i) => bt('liv-' + k, tr(n[0]), 548 + i * 92, 256, 90, 46, 'piccolo ' + (k === livello ? 'acceso' : '')).replace(`data-fa="liv-${k}"`, `data-fa="liv" aria-pressed="${k === livello}"`).replace('data-arg=""', `data-arg="${k}"`)).join('')}
    ${bt('home', tr('Indietro'), 552, 318, 118, 54, 'scuro vetro')}${bt('pronti', tr('Pronti'), 682, 318, 146, 54)}`;
  }

  const TINTE = [['#ffcf5a', '#e39a16'], ['#ffcf5a', '#e39a16'], ['#ff5a4d', '#a81c2c'], ['#ff8fb8', '#b8437a'], ['#ffb03a', '#b8620f'], ['#5fd3ff', '#1c78b8'], ['#7fe08a', '#1f8a55']];
  const isola = ({ x, y }, [c, d], on) => `<g transform="translate(${x} ${y})"><path d="M-66 18L-40 40 46 40 70 16 40 52-30 54Z" fill="#fff3"/><path d="M-60 6L-34 38 -8 30 8 44 40 34 62 2Z" fill="${d}"/><path d="M-8 30L8 44 40 34 62 2 14 14Z" fill="#0004"/><path d="M-60 6L-38-14 34-18 62 2 14 14Z" fill="${c}"/><path d="M-38-14L34-18 62 2 20-4Z" fill="#fff5"/>${on ? '<path d="M-60 6L-38-14 34-18 62 2 40 34 8 44-8 30-34 38Z" fill="none" stroke="#fff" stroke-width="4"/>' : ''}</g>`;
  function mappa({ t, scelta: s }) {
    const via = Torneo.possibili(t), qui = t.vinte.length ? t.vinte[t.vinte.length - 1] : -1, I = ISOLE[s], N = t.nemici[s], capo = I.capo;
    const strade = ISOLE.flatMap((i, a) => i.va.map(b => [a, b]));
    return `<div class="pieno" style="background:#2a1f66"></div>${fascia(-900, 1100, '#e02b2b')}${fascia(200, 460, righe)}
    <div class="capo"><img src="img-0d49d996/grande-oni-viola.webp" alt="" style="left:-118px;top:4px;width:440px"></div>
    <svg width="844" height="390" viewBox="0 0 844 390" style="left:0;top:0;overflow:visible"><path d="M785-430L487 825" stroke="#ffe100" stroke-width="6"/>${[[150, 350], [250, 60], [520, 300], [380, 350], [250, 250]].map(([x, y]) => `<path d="M${x} ${y}l16-9 16 9 16-9" stroke="#fff5" stroke-width="4" fill="none"/>`).join('')}
    ${strade.map(([a, b]) => { const A = ISOLE[a], B = b === 7 ? { x: 650, y: 140 } : ISOLE[b], i = t.vinte.indexOf(a), f = i >= 0 && t.vinte[i + 1] === b, ora = a === qui && b === s; return `<path d="M${A.x} ${A.y}L${B.x} ${B.y}" stroke="${f || ora ? '#ffe100' : '#fff'}" stroke-width="${f || ora ? 9 : 5}" ${f ? '' : `stroke-dasharray="12 9" opacity="${ora ? 1 : .7}"`}/>`; }).join('')}
    ${ISOLE.slice(0, 7).map((i, n) => isola(i, TINTE[n], n === s)).join('')}</svg>
    ${ISOLE.slice(0, 7).map((i, n) => t.vinte.includes(n) ? n === qui ? '' : `<div class="t num" style="${box(i.x - 19, i.y - 25, 38, 34)}">${t.vinte.indexOf(n) + 1}</div>`
      : `<button class="isola${n === s ? ' vista' : ''}${via.includes(n) ? '' : ' lontana'}" id="isola-${n}" data-fa="isola" data-arg="${n}" aria-label="${tr(i.nome)}" style="${box(i.x - 54, i.y - 54, 108, 54)}">${t.nemici[n].map((k, j) => faccia(k, 1, 54, `left:${j * 48 - 1}px;top:-3px;transform:skewX(12deg)`)).join('')}</button>`).join('')}
    ${qui >= 0 && qui < 7 ? posa(t.coppia[1], 'corsa1', ISOLE[qui].x - 24, ISOLE[qui].y + 20, 84 * rispetto(t.coppia[1], 'corsa1')) + posa(t.coppia[0], 'corsa1', ISOLE[qui].x + 20, ISOLE[qui].y + 18, 80 * rispetto(t.coppia[0], 'corsa1')) : ''}
    <h2 class="t" id="titolo" style="left:16px;top:8px;font-size:26px">${tr('Le isole')}</h2><div style="left:16px;top:44px;font-size:18px">${tr('Vite')}</div>${[0, 1, 2].map(i => `<i class="tacca grossa${i < t.vite ? ' piena' : ''}" style="position:absolute;left:${58 + i * 24}px;top:48px"></i>`).join('')}
    ${t.poteri.length ? `<div style="left:16px;top:72px;width:150px;font-size:16px;line-height:1.15">${t.poteri.map(k => tr(POTERI[k].nome)).join('<br>')}</div>` : ''}
    <button class="tocca" id="isola-7" data-fa="isola" data-arg="7" aria-label="${tr('Isola del capo')}" style="${box(700, 120, 144, 130)}"></button>
    <div class="t" style="right:18px;top:246px;font-size:34px;color:#ffe100">Oni</div><div style="right:18px;top:284px;font-size:17px">${tr("L'isola del capo")}</div>
    <div class="cartello" style="${box(330, 308, 258, 70)}"></div>
    <div class="t" id="sfidanti" style="left:346px;top:312px;font-size:16px;white-space:nowrap">${capo ? tr('Oni, da solo contro due') : coppia(N)}</div>
    <div style="left:342px;top:334px;font-size:16px;line-height:1.2;color:#ffe100;white-space:nowrap">${capo ? tr('Tocca tre volte di fila e a metà si infuria') : N.map(k => tr(TIPI[k].nome) + ': ' + tr(MOSSE[TIPI[k].mossa].nome)).join(', ')}<br><span style="color:#fff">${capo ? tr('A 9 punti. Dopo ogni tiro è lento') : tr('Premio: {0}', tr(PREMI[I.premio || 'potere']).toLowerCase())}</span></div>
    ${via.includes(s) ? bt('gioca', tr('Gioca'), 600, 316, 120, 54) : `<div style="${box(614, 326, 116, 40)}font-size:17px;line-height:1.1">${tr('Non ci sei<br>ancora arrivato')}</div>`}${bt('home', tr('Esci'), 736, 316, 92, 54, 'scuro vetro')}`;
  }

  const POSE = { roccia: 'salto4', molle: 'salto2', vento: 'corsa1', acciaio: 'salto8', falco: 'salto3', guanti: 'terra4', tuffo: 'terra7', bomba: 'battuta3', furia: 'battuta4', leggera: 'battuta5' };
  function poteri({ t, scelto }) {
    return `<div class="pieno" style="background:#17131f"></div>${t.offerte.map((k, i) => { const p = POTERI[k], e = t.coppia[i % 2], n = POSE[k], f = FOTO[e][n], h = Math.min(146, 200 * f.h / f.w); return `<button class="potere${scelto === k ? '' : ' spento'}" id="potere-${i}" data-fa="scegli" data-arg="${k}" aria-pressed="${scelto === k}" style="${box(8 + i * 266, 58, 296, 256, `background:${p.col}`)}">${posa(e, n, 158, 152, h)}<span class="sotto"></span><span class="t" style="left:36px;top:160px;font-size:18px;white-space:nowrap">${tr(p.nome)}</span><span style="left:30px;top:190px;font-size:18px;width:236px;line-height:1.1;text-align:left">${tr(p.su)}</span><span style="left:22px;top:226px;font-size:17px;color:#ffb3a8;width:236px;text-align:left">${tr('Ma: {0}', tr(p.giu).toLowerCase())}</span></button>`; }).join('')}
    <h2 class="t" id="titolo" style="left:24px;top:10px;font-size:28px">${tr('Vittoria! Prendi un potere')}</h2><div style="right:24px;top:18px;font-size:19px;color:#ffe100">${t.daPrendere > 1 ? tr('Ne prendi due') : tr('Isole vinte: {0} di 6', t.vinte.length)}</div>
    ${bt('prendi', tr('Prendi {0}', tr(POTERI[scelto].nome)), 252, 326, 340, 52)}`;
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
  function guida({ pc, coppia: [a, b] }) {
    const Q = [[tr('Muovi'), a, 'corsa1', 'leva', tr('Frecce'), tr('Il compagno si sposta da solo.')], [tr('Colpisci'), b, 'terra4', 'colpisci', tr('X o J'), tr('Ricevi, alzi, schiacci. Se lo tieni, tiri più forte.')],
      [tr('Salta'), a, 'salto4', 'salta', tr('Spazio'), tr('Per schiacciare o murare. Due volte: capriola.')], [tr('Mossa speciale'), b, 'battuta4', 'mossa', tr('C o K'), tr("Quando il tasto è giallo hai l'energia che serve.")]];
    const tasto = { leva: 'background:#17131f55', colpisci: 'background:#e02b2b', salta: 'background:#17131f', mossa: 'background:#ffe100;color:#17131f;border-color:#17131f' };
    return `<div class="pieno" style="background:#5a2bb0"></div>${fascia(-900, 1330, '#e02b2b')}${fascia(-900, 1330, righe)}
    <h1 class="t" id="titolo" style="left:24px;top:12px;font-size:28px">${tr('Comandi')}</h1>${pc ? `<div style="right:24px;top:20px;font-size:18px">${tr('Esc: pausa. Vanno bene anche i tasti WASD.')}</div>` : ''}
    ${Q.map(([t, k, n, tipo, chiave, s], i) => { const f = FOTO[k][n], h = Math.min(114, 118 * f.h / f.w), x = 20 + i * 204; return `<div class="scheda" style="${box(x + 4, 74, 188, 236)}"></div>
    ${posa(k, n, x + (pc ? 98 : 72), 218, h)}
    ${pc ? `<div class="capotasto t" style="${box(x + 98 - (chiave.length * 10 + 24) / 2, 226, chiave.length * 10 + 24, 32)}"><span>${chiave}</span></div>` : tipo === 'leva' ? `<div class="tondo" style="${box(x + 122, 150, 64, 64, tasto.leva)}"></div><div class="tondo" style="${box(x + 148, 167, 30, 30, 'background:#fff')}"></div>` : `<div class="tondo t" style="${box(x + 122, 150, 64, 64, tasto[tipo] + ';font-size:11px')}"><span>${tipo === 'mossa' ? tr('Mossa') : t}</span></div>`}
    <div class="t" style="left:${x + 26}px;top:81px;font-size:16px;color:#ffe100;white-space:nowrap">${t}</div><div style="left:${x + 16}px;top:${pc ? 263 : 232}px;width:164px;font-size:${pc ? 16 : 17}px;line-height:1.1">${s}</div>`; }).join('')}
    ${bt('allenati', tr('Prova i colpi'), 24, 326, 210, 50)}${bt('impara', tr('Impara la battuta'), 250, 326, 220, 50, 'scuro')}${bt('home', tr('Indietro'), 676, 326, 144, 50, 'scuro')}`;
  }
  function disegnaPose(el, img) { for (const c of el.querySelectorAll('.posa')) { const f = FOTO[c.dataset.k][c.dataset.n], i = img[c.dataset.k + '-rosso']; if (i) c.getContext('2d').drawImage(i, f.x, f.y, f.w, f.h, 0, 0, f.w, f.h); } }
  return { home, scelta, mappa, poteri, avviso, guida, disegnaPose, faccia };
})();
