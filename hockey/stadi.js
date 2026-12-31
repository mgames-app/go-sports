// Stadi: uno per tappa della coppa. Finché manca l'illustrazione il fondale è disegnato qui, a sagome piatte.
// Quando arriva: mettere img/<nome>.webp e scrivere img: '<nome>'. L'immagine riempie la larghezza e il suo bordo basso finisce dietro la sponda.
const STADI = [
  { nome: 'Frozen pond',    img: null, cielo: ['#5fb4e8', '#cfeefa'], neve: '#eaf5fb', fascia: '#1d4a78', ghiaccio: ['#bfe6fb', '#eefaff'], sponda: '#ffd21f', cosa: 'laghetto' },
  { nome: 'Snowy village',  img: null, cielo: ['#e98a6b', '#fbd9a8'], neve: '#f3dfe0', fascia: '#5a2f55', ghiaccio: ['#cfe2f6', '#f8f6ff'], sponda: '#e0454f', cosa: 'villaggio' },
  { nome: 'Icy harbor',     img: null, cielo: ['#12315c', '#3f8f9f'], neve: '#9fc6d8', fascia: '#12304f', ghiaccio: ['#b3dcec', '#e6fbff'], sponda: '#38b6a5', cosa: 'porto' },
  { nome: 'Crystal cave',   img: null, cielo: ['#1c2a66', '#4a6fc0'], neve: '#6f8fd0', fascia: '#1d2560', ghiaccio: ['#bcd4fb', '#eef4ff'], sponda: '#8f7bf0', cosa: 'grotta' },
  { nome: 'Great arena',    img: null, cielo: ['#2a1a5e', '#4a2fa0'], neve: '#2a1a5e', fascia: '#241650', ghiaccio: ['#bfe6fb', '#eefaff'], sponda: '#ffd21f', cosa: 'palazzetto' },
];
const Stadi = {
  // s: tela, W e H: misure, y: dove comincia la sponda, u: unità (1 sul telefono da 390)
  dipingi(s, st, W, H, y, u) {
    const g = s.createLinearGradient(0, 0, 0, y); g.addColorStop(0, st.cielo[0]); g.addColorStop(1, st.cielo[1]); s.fillStyle = g; s.fillRect(0, 0, W, H);
    let seme = 7; const caso = () => (seme = seme * 16807 % 2147483647) / 2147483647, poli = (p, col) => { s.beginPath(); p.forEach((q, i) => s[i ? 'lineTo' : 'moveTo'](q[0], q[1])); s.closePath(); s.fillStyle = col; s.fill(); }, tondo = (x, y, r, col) => { s.beginPath(); s.arc(x, y, r, 0, 7); s.fillStyle = col; s.fill(); }, rett = (x, y, w, h, col) => { s.fillStyle = col; s.fillRect(x, y, w, h); };
    const monti = (alt, passo, col, neve) => { for (let x = -passo; x < W + passo; x += passo * (.62 + caso() * .3)) { const h = alt * (.65 + caso() * .5), l = passo * (.7 + caso() * .3); poli([[x - l, y + 30 * u], [x, y - h], [x + l, y + 30 * u]], col); if (neve) { const t = h * .32, q = l * t / (h + 30 * u); poli([[x, y - h], [x + q, y - h + t], [x + q * .4, y - h + t * .75], [x, y - h + t * 1.1], [x - q * .45, y - h + t * .72], [x - q, y - h + t]], neve); } } };
    const pino = (x, h, col, neve) => { rett(x - h * .04, y - h * .1, h * .08, h * .4, '#4a3b52'); for (const [a, b, l] of [[.1, .52, .3], [.36, .76, .23], [.62, 1, .15]]) { poli([[x - h * l, y - h * a], [x, y - h * b], [x + h * l, y - h * a]], col); poli([[x, y - h * b], [x + h * l * .42, y - h * (b - (b - a) * .42)], [x, y - h * (b - (b - a) * .3)], [x - h * l * .42, y - h * (b - (b - a) * .42)]], neve); } };
    const terra = (dy, col) => { s.beginPath(); s.moveTo(0, H); s.lineTo(0, y - dy); for (let x = 0; x <= W; x += 12) s.lineTo(x, y - dy - Math.sin(x / (90 * u)) * 5 * u - Math.sin(x / (37 * u)) * 2 * u); s.lineTo(W, H); s.fillStyle = col; s.fill(); };
    if (st.cosa === 'laghetto') {
      tondo(W * .72, y - 74 * u, 17 * u, '#fff6d0'); monti(92 * u, 130 * u, '#9cc7e2', '#eef8fd'); monti(58 * u, 95 * u, '#7fb0d4', '#e4f2fa'); terra(12 * u, st.neve);
      for (let x = 20 * u; x < W; x += (34 + caso() * 46) * u) if (Math.abs(x - W * .5) > 62 * u) pino(x, (40 + caso() * 26) * u, caso() < .5 ? '#3f8a86' : '#4f9c93', '#f2fafd');
      const x = W * .5, r = '#d9534f', z = u * 1.1; rett(x - 32 * z, y - 56 * z, 7 * z, 62 * z, r); rett(x + 25 * z, y - 56 * z, 7 * z, 62 * z, r); rett(x - 38 * z, y - 46 * z, 76 * z, 6 * z, r); poli([[x - 50 * z, y - 68 * z], [x + 50 * z, y - 68 * z], [x + 43 * z, y - 57 * z], [x - 43 * z, y - 57 * z]], '#a93a42'); poli([[x - 52 * z, y - 72 * z], [x + 52 * z, y - 72 * z], [x + 50 * z, y - 66 * z], [x - 50 * z, y - 66 * z]], '#f4fbfe');
    } else if (st.cosa === 'villaggio') {
      tondo(W * .3, y - 52 * u, 22 * u, '#ffe9b8'); monti(80 * u, 140 * u, '#d58a86'); monti(52 * u, 100 * u, '#b8707f'); terra(10 * u, st.neve);
      for (let x = 10 * u; x < W; x += (66 + caso() * 34) * u) { const l = (24 + caso() * 9) * u, h = (24 + caso() * 14) * u; pino(x + l * 1.55, h * 1.5, '#6d4a6b', '#f6e4e6'); rett(x - l, y - h, l * 2, h + 12 * u, ['#8a4a55', '#7a4560', '#96554f'][caso() * 3 | 0]); poli([[x - l * 1.3, y - h], [x, y - h - l * .95], [x + l * 1.3, y - h]], '#fbeef0'); poli([[x - l * 1.3, y - h], [x - l * 1.1, y - h + 4 * u], [x + l * 1.1, y - h + 4 * u], [x + l * 1.3, y - h]], '#e3c5cc'); for (const d of [-.5, .28]) rett(x + l * d, y - h * .72, l * .3, l * .36, '#ffd98a'); }
      s.strokeStyle = '#5a2f55'; s.lineWidth = 1.2 * u; for (let x = 0; x < W; x += 120 * u) { s.beginPath(); s.moveTo(x, y - 66 * u); s.quadraticCurveTo(x + 60 * u, y - 46 * u, x + 120 * u, y - 66 * u); s.stroke(); for (let i = 1; i < 6; i++) { const t = i / 6; tondo(x + 120 * u * t, y - 66 * u + 40 * u * t * (1 - t) + 4 * u, 3.6 * u, i % 2 ? '#e0454f' : '#ffd98a'); } }
    } else if (st.cosa === 'porto') {
      for (let i = 0; i < 70; i++) tondo(caso() * W, caso() * y * .7, (.5 + caso() * .8) * u, '#e8fbff');
      for (const [c, a, h] of [['#5fe0b0', 88, 26], ['#58c8d8', 70, 20]]) { s.beginPath(); for (let x = 0; x <= W; x += 14) s.lineTo(x, y - a * u + Math.sin(x / (95 * u) + a) * 11 * u); for (let x = W; x >= -14; x -= 14) s.lineTo(x, y - (a - h) * u + Math.sin(x / (95 * u) + a + .5) * 11 * u); s.closePath(); s.fillStyle = c + '40'; s.fill(); }
      rett(0, y - 30 * u, W, H, '#1f5f80'); for (let x = 40 * u; x < W; x += (95 + caso() * 70) * u) { const l = (26 + caso() * 24) * u, h = (22 + caso() * 34) * u; poli([[x - l, y - 14 * u], [x - l * .6, y - 14 * u - h * .7], [x - l * .1, y - 14 * u - h], [x + l * .5, y - 14 * u - h * .55], [x + l, y - 14 * u]], '#bfe3ee'); poli([[x - l * .1, y - 14 * u - h], [x + l * .5, y - 14 * u - h * .55], [x + l, y - 14 * u], [x + l * .1, y - 14 * u]], '#85bfd4'); }
      const f = W * .8; poli([[f - 11 * u, y], [f - 7 * u, y - 62 * u], [f + 7 * u, y - 62 * u], [f + 11 * u, y]], '#e9f3f5'); poli([[f - 9.6 * u, y - 22 * u], [f - 8.4 * u, y - 40 * u], [f + 8.4 * u, y - 40 * u], [f + 9.6 * u, y - 22 * u]], '#d9534f'); rett(f - 7 * u, y - 74 * u, 14 * u, 12 * u, '#ffe39a'); poli([[f - 10 * u, y - 74 * u], [f, y - 84 * u], [f + 10 * u, y - 74 * u]], '#d9534f'); terra(8 * u, st.neve);
    } else if (st.cosa === 'grotta') {
      const denti = (sotto, alt, passo, a, b) => { for (let x = -10; x < W + passo; x += passo * (.6 + caso() * .6)) { const h = alt * (.5 + caso() * .7), l = passo * (.3 + caso() * .2), y0 = sotto ? y + 14 * u : -2, v = sotto ? -1 : 1; poli([[x - l, y0], [x + l * .1, y0 + v * h], [x + l, y0]], a); poli([[x + l * .1, y0 + v * h], [x + l, y0], [x + l * .2, y0]], b); } };
      denti(false, 58 * u, 44 * u, '#2b3b86', '#24327a'); denti(true, 84 * u, 60 * u, '#5c7fd0', '#4a69ba'); denti(true, 48 * u, 42 * u, '#8fb4f2', '#739ae0'); denti(false, 30 * u, 30 * u, '#3a4f9f', '#314590'); terra(6 * u, st.neve);
    }
  },
};
