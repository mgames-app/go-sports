// Disegna una figura coi pattini nell'origine: unità di campo, avanti = x positiva. Pose in figure-hockey.js.
const Figure = (() => {
  for (const t in HOCKEY) HOCKEY[t].q /= MISURE.hockey[t];      // tre grandezze uguali in tutti gli sport: misure.js, copia di go-sports/comuni
  const INK = '#17131f', TINTA = ['#e02b2b', '#7a3fe0'];
  function disegna(c, im, tipo, n, a) { const V = HOCKEY[tipo], f = V.f[n]; if (im) c.drawImage(im, f.x, f.y, f.w, f.h, -f.bx / V.q, -f.by / V.q, f.w / V.q, f.h / V.q); }
  return { disegna, INK, TINTA };
})();
