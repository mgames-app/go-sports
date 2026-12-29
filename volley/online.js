// Aggiunto da Go Sports, fuori dai file del volley: pulsante per tornare al menu degli sport.
{
  const casa = Schermate.home;
  Schermate.home = o => casa(o) + '<a class="bt t piccolo" id="altrisport" href="../" style="left:304px;top:316px;width:84px;height:48px;display:grid;place-items:center;text-decoration:none"><span>Altri sport</span></a>';
}
// Cominciata la prima partita, scarica con calma le figure che mancano: le partite dopo partono subito, anche senza rete.
{
  const FIGURE = ["img-fc81a06f/baia.webp", "img-fc81a06f/blu-rosso.webp", "img-fc81a06f/blu-viola.webp", "img-fc81a06f/cometa.webp", "img-fc81a06f/coniglio-rosso.webp", "img-fc81a06f/coniglio-viola.webp", "img-fc81a06f/facce.webp", "img-fc81a06f/fumo.webp", "img-fc81a06f/fuoco.webp", "img-fc81a06f/gatto-rosso.webp", "img-fc81a06f/gatto-viola.webp", "img-fc81a06f/gorilla-rosso.webp", "img-fc81a06f/gorilla-viola.webp", "img-fc81a06f/grande-blu-rosso.webp", "img-fc81a06f/grande-blu-viola.webp", "img-fc81a06f/grande-coniglio-rosso.webp", "img-fc81a06f/grande-coniglio-viola.webp", "img-fc81a06f/grande-gatto-rosso.webp", "img-fc81a06f/grande-gatto-viola.webp", "img-fc81a06f/grande-gorilla-rosso.webp", "img-fc81a06f/grande-gorilla-viola.webp", "img-fc81a06f/grande-ninja-rosso.webp", "img-fc81a06f/grande-ninja-viola.webp", "img-fc81a06f/grande-panda-rosso.webp", "img-fc81a06f/grande-panda-viola.webp", "img-fc81a06f/grande-rana-rosso.webp", "img-fc81a06f/grande-rana-viola.webp", "img-fc81a06f/grande-volpe-rosso.webp", "img-fc81a06f/grande-volpe-viola.webp", "img-fc81a06f/mano.webp", "img-fc81a06f/ninja-rosso.webp", "img-fc81a06f/ninja-viola.webp", "img-fc81a06f/oni.webp", "img-fc81a06f/palla.webp", "img-fc81a06f/panda-rosso.webp", "img-fc81a06f/panda-viola.webp", "img-fc81a06f/rana-rosso.webp", "img-fc81a06f/rana-viola.webp", "img-fc81a06f/sabbia.webp", "img-fc81a06f/scoppio.webp", "img-fc81a06f/stella.webp", "img-fc81a06f/volpe-rosso.webp", "img-fc81a06f/volpe-viola.webp"], risparmio = navigator.connection?.saveData;
  const t = setInterval(async () => {
    if (window.volleyProva?.stato !== 'gioca') return;
    clearInterval(t); if (risparmio || !navigator.serviceWorker?.controller) return;
    for (const f of FIGURE) try { await (await fetch(f, { priority: 'low' })).blob(); } catch { return; }
  }, 2000);
}
