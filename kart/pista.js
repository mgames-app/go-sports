// PISTA: forma del tracciato e misure. Nessuna grafica qui. Unità: metri.
// Direzioni: avanti = (sin a, cos a) su (x, z). Destra del pilota = (-cos a, sin a).
const Pista = (() => {
  const SCALA = 0.84, MEZZA = 8, BORDO = MEZZA + 6;          // mezza larghezza strada, distanza dei paletti
  const PUNTI = [ // x, z, altezza
    [0,-60,0],[0,10,0],[0,80,0],[10,145,2],[55,188,5],[115,172,9],[138,112,11],[108,60,9],[128,8,6],[185,-8,4],[226,42,4],
    [232,112,7],[285,152,10],[338,108,8],[328,30,3],[288,-40,1],[302,-108,0],[255,-165,0],[182,-152,2],[142,-98,5],[92,-92,5],[68,-145,2],[24,-172,0],[0,-125,0]];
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
  // tunnel = viale dei portali rossi
  // rampe {da, a, alt}, piastre turbo {s, lat}, file di pacchi [s]
  const rampe = [{ da: S(.905), a: S(.905) + 12, alt: 2.3, lat: 0, mezza: 5 }];
  const piastre = [{ s: S(.10), lat: 3.5 }, { s: S(.425), lat: -3.5 }, { s: S(.655), lat: 0 }, { s: S(.89), lat: 0 }];
  const pacchi = [S(.155), S(.385), S(.60), S(.83)];
  const tunnel = { da: S(.665), a: S(.725) };
  function trova(x, z, idx) { // punto più vicino, cercato attorno all'ultimo noto
    let best = 1e9, bi = idx; const r = idx == null ? N : 14, c = idx == null ? 0 : idx;
    for (let k = idx == null ? 0 : -r; k <= r; k++) { const p = at(c + k), d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < best) { best = d; bi = ((c + k) % N + N) % N; } }
    const p = P[bi], dx = x - p.x, dz = z - p.z, lungo = dx * p.tx + dz * p.tz;
    return { idx: bi, s: ((bi * PASSO + lungo) % L + L) % L, lat: -dx * p.tz + dz * p.tx };
  }
  function centro(s, lat = 0) { const f = ((s % L) + L) % L / PASSO, i = Math.floor(f), t = f - i, a = at(i), b = at(i + 1);
    const x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t, an = a.a + wrap(b.a - a.a) * t;
    return { x: x - Math.cos(an) * lat, z: z + Math.sin(an) * lat, y: a.y + (b.y - a.y) * t, a: an, curva: a.curva, idx: ((i % N) + N) % N }; }
  function suolo(s, lat) { const c = centro(s); let y = c.y; const f = Math.abs(lat) - MEZZA; if (f > 0) y -= f * .04;
    for (const r of rampe) if (s >= r.da && s <= r.a && Math.abs(lat - r.lat) < r.mezza) y += r.alt * ((s - r.da) / (r.a - r.da)) ** 1.4;
    return y; }
  return { P, N, L, PASSO, MEZZA, BORDO, at, wrap, trova, centro, suolo, rampe, piastre, pacchi, tunnel };
})();
if (typeof module !== 'undefined') module.exports = Pista;
