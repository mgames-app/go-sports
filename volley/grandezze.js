// GRANDEZZE: applica le tre misure dei personaggi (misure.js) ai fotogrammi. Cambia solo la figura: le mani restano alla quota e alla
// distanza di prima, quindi la palla si tocca nello stesso punto e regole.js non cambia. f.s = quanto è ingrandita la figura.
{
  const PIENO = { salto4: 1, salto8: 1, terra6: 1, salto2: .6, salto3: .6, salto5: .6 };      // quanto contano le mani rispetto ai piedi, come in monta-personaggi.py
  for (const tipo in FOTO) for (const n in FOTO[tipo]) {
    const f = FOTO[tipo][n], s = f.s = (n === 'scheda2' ? MISURE.scheda : MISURE.volley)[tipo] ?? 1, m = MANI[tipo][n];
    if (f.ty !== undefined) { const piedi = s * (f.ty + 130) - 130, mani = m ? f.ty + m[1] * (s - 1) : piedi; f.ty = piedi + (mani - piedi) * (PIENO[n] ?? (m && n[0] === 's' ? .3 : 0)); }
    if (f.ax !== undefined && m) f.ax += (m[0] - f.bx) * (1 - s);
    f.bx *= s; f.by *= s; f.tx *= s;
  }
  for (const tipo in CENTRO) CENTRO[tipo] *= MISURE.volley[tipo] ?? 1;
}
// misure in unità di campo, già alla grandezza giusta
const largo = f => f.w / PXU * f.s, alto = f => f.h / PXU * f.s;
// quanto è alta la figura rispetto a un personaggio di misura normale nella stessa posa: serve dove le figure stanno affiancate nei menu
const rispetto = (tipo, n) => { const N = Object.keys(FOTO).filter(k => MISURE.categoria[k] === 'normale'); return alto(FOTO[tipo][n]) * N.length / N.reduce((t, k) => t + alto(FOTO[k][n]), 0); };
