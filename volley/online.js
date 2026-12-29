// Aggiunto da Go Sports, fuori dai file del volley: pulsante per tornare al menu degli sport.
{
  const casa = Schermate.home;
  Schermate.home = o => casa(o) + '<a class="bt t piccolo" id="altrisport" href="../" style="left:304px;top:316px;width:84px;height:48px;display:grid;place-items:center;text-decoration:none"><span>Altri sport</span></a>';
}
// Cominciata la prima partita, scarica con calma le figure che mancano: le partite dopo partono subito, anche senza rete.
{
  const FIGURE = ["img-5487704a/baia.webp", "img-5487704a/blu-rosso.webp", "img-5487704a/blu-viola.webp", "img-5487704a/cometa.webp", "img-5487704a/coniglio-rosso.webp", "img-5487704a/coniglio-viola.webp", "img-5487704a/facce.webp", "img-5487704a/fumo.webp", "img-5487704a/fuoco.webp", "img-5487704a/gatto-rosso.webp", "img-5487704a/gatto-viola.webp", "img-5487704a/gorilla-rosso.webp", "img-5487704a/gorilla-viola.webp", "img-5487704a/grande-blu-rosso.webp", "img-5487704a/grande-blu-viola.webp", "img-5487704a/grande-coniglio-rosso.webp", "img-5487704a/grande-coniglio-viola.webp", "img-5487704a/grande-gatto-rosso.webp", "img-5487704a/grande-gatto-viola.webp", "img-5487704a/grande-gorilla-rosso.webp", "img-5487704a/grande-gorilla-viola.webp", "img-5487704a/grande-ninja-rosso.webp", "img-5487704a/grande-ninja-viola.webp", "img-5487704a/grande-oni-viola.webp", "img-5487704a/grande-panda-rosso.webp", "img-5487704a/grande-panda-viola.webp", "img-5487704a/grande-rana-rosso.webp", "img-5487704a/grande-rana-viola.webp", "img-5487704a/grande-volpe-rosso.webp", "img-5487704a/grande-volpe-viola.webp", "img-5487704a/mano.webp", "img-5487704a/ninja-rosso.webp", "img-5487704a/ninja-viola.webp", "img-5487704a/oni-viola.webp", "img-5487704a/palla.webp", "img-5487704a/panda-rosso.webp", "img-5487704a/panda-viola.webp", "img-5487704a/rana-rosso.webp", "img-5487704a/rana-viola.webp", "img-5487704a/sabbia.webp", "img-5487704a/scoppio.webp", "img-5487704a/stella.webp", "img-5487704a/volpe-rosso.webp", "img-5487704a/volpe-viola.webp"], risparmio = navigator.connection?.saveData;
  const t = setInterval(async () => {
    if (window.volleyProva?.stato !== 'gioca') return;
    clearInterval(t); if (risparmio || !navigator.serviceWorker?.controller) return;
    for (const f of FIGURE) try { await (await fetch(f, { priority: 'low' })).blob(); } catch { return; }
  }, 2000);
}
