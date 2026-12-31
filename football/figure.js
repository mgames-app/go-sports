// FIGURE: carica gli atlanti dei personaggi e li disegna. Comune agli sport visti di lato. Serve figure-dati.js (riduci-atlanti.py).
// Le misure sono in "unità" del volley: un personaggio è alto circa 190 unità. scala = pixel dello schermo per unità.
const Figure = (() => {
  // altezza dal gruppo di grandezza (GRANDEZZA), corporatura dal ruolo: i forti più larghi, gli altri più snelli (Marco, 31/12)
  const LARGO = { forte: 1.08, veloce: .95, furbo: .95 }, largo = t => LARGO[REGOLE.CHI[t]] || 1; const mis = t => GRANDEZZA[t], CENTRO = 92;      // tre grandezze come negli altri sport, scritte in figure-dati.js
  const img = {}, PASSO = 38;   // strada in unità per ogni fotogramma di corsa: i piedi non scivolano
  const indirizzo = f => `img-ee2e375d/${f}.${window.GO_AVIF ? 'avif' : 'webp'}`, attese = {}; function una(f) { return img[f] ? Promise.resolve() : attese[f] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => { img[f] = i; delete attese[f]; ok(); }; i.onerror = () => { delete attese[f]; no(new Error(f)); }; i.src = indirizzo(f); }); }
  function carica(nomi, avanti = () => {}) { let n = 0; return Promise.all(nomi.map(f => una(f).then(() => avanti(++n / nomi.length)))); }
  const corsa = (tipo, strada) => 'corsa' + (1 + ((Math.floor(strada / PASSO / mis(tipo)) % 8) + 8) % 8);
  // q: tipo, colore, n (fotogramma), x, y = piedi sullo schermo, scala, f = 1 guarda a destra, -1 a sinistra; facoltativi: gira (radianti), centro (gira intorno alla pancia), su (unità sopra terra), sx, sy, alfa
  function disegna(c, q) {
    const F = FIGURE[q.tipo][q.n], im = q.im || img[q.tipo + '-' + q.colore], m = q.meta || 1;      // im e meta: la stessa figura presa da una copia rimpicciolita
    if (!F || !im) return; const w = F.w / U, h = F.h / U, scala = q.scala * mis(q.tipo);
    c.save(); if (q.alfa !== undefined) c.globalAlpha *= q.alfa; c.translate(q.x, q.y - (q.su || 0) * q.scala); c.scale(q.f * scala * (q.sx || 1) * largo(q.tipo), scala * (q.sy || 1));
    if (q.centro) { c.translate(0, -CENTRO); if (q.gira) c.rotate(q.gira); c.translate(-F.bx, -F.by); } else { if (q.gira) c.rotate(q.gira); c.translate(-F.bx, -h); }
    c.drawImage(im, F.x / m, F.y / m, F.w / m, F.h / m, 0, 0, w, h); c.restore();
  }
  const sfuma = document.createElement('canvas'); sfuma.width = sfuma.height = 64; { const s = sfuma.getContext('2d'), r = s.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#10122a'); r.addColorStop(.45, '#10122acc'); r.addColorStop(1, '#10122a00'); s.fillStyle = r; s.fillRect(0, 0, 64, 64); }
  function ombra(c, x, y, w, h, a = .5) { c.save(); c.globalAlpha *= a; c.drawImage(sfuma, x - w, y - h, w * 2, h * 2); c.restore(); }
  // freccia sopra chi comandi
  function freccia(c, x, y, colore = '#ffe100', r = 13) { c.fillStyle = colore; c.strokeStyle = '#17131f'; c.lineWidth = 6; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - r, y - r * 1.1); c.lineTo(x + r, y - r * 1.1); c.lineTo(x, y + r * .4); c.closePath(); c.stroke(); c.fill(); }
  // traiettoria: bianca, sottile, trasparente dove comincia e piena verso la punta
  function scia(c, l, a = 1, w = 4) { c.save(); c.lineCap = 'butt'; c.strokeStyle = '#fff'; c.lineWidth = w; for (let i = 1; i < l.length; i++) { c.globalAlpha = a * .9 * i / (l.length - 1); c.beginPath(); c.moveTo(...l[i - 1]); c.lineTo(...l[i]); c.stroke(); } c.restore(); }
  const altezza = tipo => FIGURE[tipo].terra1 ? FIGURE[tipo].corsa1.h / U * mis(tipo) : 190;
  return { una, largo, indirizzo, mis, CENTRO, carica, corsa, disegna, ombra, freccia, scia, altezza, img };
})();
