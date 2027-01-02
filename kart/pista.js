// PISTA: forma del tracciato e misure. Nessuna grafica qui. Unità: metri.
// Direzioni: avanti = (sin a, cos a) su (x, z). Destra del pilota = (-cos a, sin a).
// Ogni pista: punti [x, z, altezza] e i suoi pezzi. Nel vulcano le posizioni sono numeri di punto (12.5 = a metà fra il 12 e il 13), nella baia frazioni del giro.
const DISEGNI = {
  baia: { scala: .84,
    punti: [[0,-60,0],[0,10,0],[0,80,0],[10,145,2],[55,188,5],[115,172,9],[138,112,11],[108,60,9],[128,8,6],[185,-8,4],[226,42,4],
      [232,112,7],[285,152,10],[338,108,8],[328,30,3],[288,-40,1],[302,-108,0],[255,-165,0],[182,-152,2],[142,-98,5],[92,-92,5],[68,-145,2],[24,-172,0],[0,-125,0]],
    pezzi: S => ({ rampe: [{ da: S(.905), a: S(.905) + 12, alt: 2.3, lat: 0, mezza: 5 }], piastre: [{ s: S(.10), lat: 3.5 }, { s: S(.425), lat: -3.5 }, { s: S(.655), lat: 0 }, { s: S(.89), lat: 0 }],
      pacchi: [S(.155), S(.385), S(.60), S(.83)], tunnel: { da: S(.665), a: S(.725) }, tratti: [] }) },
  vulcano: { scala: .80,
    punti: [[0,-95,7],[0,-40,7],[0,20,8],[8,85,10],[38,132,13],[85,152,18],[135,150,24],[185,136,29],[235,118,32],[290,100,33],[345,82,34],[400,64,36],[438,26,38],[438,-26,41],
      [422,-72,38],[402,-118,31],[362,-160,26],[300,-172,22],[232,-166,18],[182,-136,14],[176,-84,10],[192,-30,8],[214,30,7],[236,90,7],[238,150,9],[204,198,14],[150,214,20],[94,212,26],[38,216,31],[-22,206,36],[-62,168,40],[-76,116,43],[-80,62,45],[-82,8,47],
      [-84,-48,38],[-84,-104,23],[-82,-150,13],[-62,-186,10],[-28,-186,8],[-4,-150,7]],
    pezzi: (S, K) => ({ rampe: [{ da: K(13) - 18, a: K(13), alt: 3.4, lat: 0, mezza: 8, largo: true }, { da: K(25.6), a: K(25.6) + 12, alt: 2.4, lat: 0, mezza: 4.5 }, { da: K(33) - 18, a: K(33), alt: 3.6, lat: 0, mezza: 8, largo: true }],
      piastre: [{ s: K(1.9), lat: -3.5 }, { s: K(9.3), lat: 0 }, { s: K(12.35), lat: 3 }, { s: K(12.35), lat: -3 }, { s: K(22), lat: 3.5 }, { s: K(32.1), lat: 0 }, { s: K(38.6), lat: 3 }],
      pacchi: [K(3.3), K(12.0), K(19.2), K(27)],
      tratti: [{ tipo: 'galleria', n: 1, da: K(5.3), a: K(7.15) }, { tipo: 'ponte', mezza: 4.6, da: K(7.45), a: K(10.75) }, { tipo: 'salto', da: K(13), a: K(14.75) }, { tipo: 'galleria', n: 2, da: K(31.25), a: K(32.6) }, { tipo: 'salto', da: K(33), a: K(35.35) }] }) } };
const VOLO = { min: 32, max: 38, g: [20, 17] };   // velocità in volo nei salti giganti: nessuno può cadere di sotto
function creaPista(id) {
  const D = DISEGNI[id], SCALA = D.scala, MEZZA = 8, BORDO = MEZZA + 6, PUNTI = D.punti;          // mezza larghezza strada, distanza dei paletti
  const wrap = a => { a = (a + Math.PI) % (2 * Math.PI); if (a < 0) a += 2 * Math.PI; return a - Math.PI; };
  const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  // curva fitta, poi punti a distanza costante
  const fitti = [], n = PUNTI.length;
  for (let i = 0; i < n; i++) { const q = [-1, 0, 1, 2].map(k => PUNTI[(i + k + n) % n]);
    for (let j = 0; j < 80; j++) fitti.push([0, 1, 2].map(c => cr(q[0][c], q[1][c], q[2][c], q[3][c], j / 80) * (c < 2 ? SCALA : 1))); }
  let L = 0; const cum = [0];
  for (let i = 0; i < fitti.length; i++) { const a = fitti[i], b = fitti[(i + 1) % fitti.length]; L += Math.hypot(b[0] - a[0], b[1] - a[1]); cum.push(L); }
  const N = Math.round(L / 2), PASSO = L / N, P = [];
  for (let i = 0, j = 0; i < N; i++) { const s = i * PASSO; while (cum[j + 1] < s) j++; const t = (s - cum[j]) / (cum[j + 1] - cum[j]), a = fitti[j], b = fitti[(j + 1) % fitti.length];
    P.push({ x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, y: a[2] + (b[2] - a[2]) * t }); }
  const at = i => P[((i % N) + N) % N];
  P.forEach((p, i) => { const a = at(i - 1), b = at(i + 1), l = Math.hypot(b.x - a.x, b.z - a.z); p.tx = (b.x - a.x) / l; p.tz = (b.z - a.z) / l; p.a = Math.atan2(p.tx, p.tz); });
  P.forEach((p, i) => { let c = 0; for (let k = -3; k < 3; k++) c += wrap(at(i + k + 1).a - at(i + k).a); p.curva = -c / 6 / PASSO; }); // + = curva a destra
  const S = f => f * L; // posizione come frazione del giro
  const K = i => cum[Math.round(i * 80)]; // posizione del punto i del disegno (anche con la virgola)
  // rampe {da, a, alt}, piastre turbo {s, lat}, file di pacchi [s], tunnel = viale dei portali rossi, tratti speciali {tipo: galleria, ponte o salto}
  const { rampe, piastre, pacchi, tunnel, tratti } = D.pezzi(S, K);
  // limite di lato per i kart: in galleria, sul ponte e nei salti la strada è chiusa ai bordi, e prima si stringe piano
  P.forEach((p, i) => { const s = i * PASSO; p.tipo = 'terra'; let d = 1e9; for (const t of tratti) { const da = t.tipo === 'salto' ? t.da - 20 : t.da; if (s >= t.da && s < t.a) p.tipo = t.tipo; d = Math.min(d, s >= da && s <= t.a ? 0 : Math.min((da - s + L) % L, (s - t.a + L) % L)); }
    // il ponte è più stretto della strada: le sponde accompagnano all'imbocco, poi sul ponte niente sponde e si può cadere
    p.mezza = MEZZA; for (const t of tratti) if (t.mezza) { const f = s >= t.da && s <= t.a ? 0 : Math.min((t.da - s + L) % L, (s - t.a + L) % L) / 26; p.mezza = Math.min(p.mezza, t.mezza + (MEZZA - t.mezza) * Math.min(1, f) ** 1.3); }
    p.lim = p.tipo === 'ponte' ? 99 : p.mezza + .4 + Math.min(1, d / 22) * (BORDO - 1.5 - MEZZA); });
  const salti = tratti.filter(t => t.tipo === 'salto');
  function trova(x, z, idx) { // punto più vicino, cercato attorno all'ultimo noto
    let best = 1e9, bi = idx; const r = idx == null ? N : 14, c = idx == null ? 0 : idx;
    for (let k = idx == null ? 0 : -r; k <= r; k++) { const p = at(c + k), d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < best) { best = d; bi = ((c + k) % N + N) % N; } }
    const p = P[bi], dx = x - p.x, dz = z - p.z, lungo = dx * p.tx + dz * p.tz;
    return { idx: bi, s: ((bi * PASSO + lungo) % L + L) % L, lat: -dx * p.tz + dz * p.tx };
  }
  function centro(s, lat = 0) { const f = ((s % L) + L) % L / PASSO, i = Math.floor(f), t = f - i, a = at(i), b = at(i + 1);
    const x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t, an = a.a + wrap(b.a - a.a) * t;
    return { x: x - Math.cos(an) * lat, z: z + Math.sin(an) * lat, y: a.y + (b.y - a.y) * t, a: an, curva: a.curva, idx: ((i % N) + N) % N }; }
  function suolo(s, lat) { const c = centro(s); let y = c.y; const q = P[c.idx]; if (q.tipo === 'ponte' && Math.abs(lat) > q.mezza + .5) return -300; const f = Math.abs(lat) - MEZZA; if (f > 0) y -= f * .04;
    for (const r of rampe) if (s >= r.da && s <= r.a && Math.abs(lat - r.lat) < r.mezza) y += r.alt * ((s - r.da) / (r.a - r.da)) ** 1.4;
    for (const t of salti) if (s >= t.da + .01 && s < t.a) return -300;
    return y; }
  // spinta di ogni salto: a velocità minima si atterra 4 metri dopo il bordo
  salti.forEach((t, i) => { const T = (t.a - t.da + 4) / VOLO.min, g = VOLO.g[i], y0 = suolo(t.da, 0), y1 = centro(t.a + 4).y; Object.assign(t, { g, y0, vy: (y1 - y0 + .5 * g * T * T) / T, T }); });
  return { id, P, N, L, PASSO, MEZZA, BORDO, at, wrap, trova, centro, suolo, rampe, piastre, pacchi, tunnel, tratti, salti };
}
const PISTE = { baia: null, vulcano: null }, pista = id => PISTE[id] ||= creaPista(id in PISTE ? id : 'baia');
if (typeof module !== 'undefined') module.exports = Object.assign(pista('baia'), { pista });
