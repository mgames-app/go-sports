// Aggiunto da Go Sports, fuori dai file del volley: pulsante per tornare al menu degli sport.
{
  const italiano = () => { try { return localStorage.getItem('go-lingua') === 'it'; } catch { return false; } };
  const casa = Schermate.home;
  Schermate.home = o => casa(o) + '<a class="bt t piccolo" id="altrisport" href="../" style="left:300px;top:24px;width:120px;height:48px;display:grid;place-items:center;text-decoration:none"><span>' + (italiano() ? 'Altri sport' : 'All sports') + '</span></a>';
}
// Cominciata la prima partita, scarica con calma le figure che mancano: le partite dopo partono subito, anche senza rete.
{
  const FIGURE = ["img-0391e2d0/baia.webp", "img-0391e2d0/blu-rosso.webp", "img-0391e2d0/blu-viola.webp", "img-0391e2d0/cometa.webp", "img-0391e2d0/coniglio-rosso.webp", "img-0391e2d0/coniglio-viola.webp", "img-0391e2d0/facce.webp", "img-0391e2d0/fumo.webp", "img-0391e2d0/fuoco.webp", "img-0391e2d0/gatto-rosso.webp", "img-0391e2d0/gatto-viola.webp", "img-0391e2d0/gorilla-rosso.webp", "img-0391e2d0/gorilla-viola.webp", "img-0391e2d0/grande-blu-rosso.webp", "img-0391e2d0/grande-blu-viola.webp", "img-0391e2d0/grande-coniglio-rosso.webp", "img-0391e2d0/grande-coniglio-viola.webp", "img-0391e2d0/grande-gatto-rosso.webp", "img-0391e2d0/grande-gatto-viola.webp", "img-0391e2d0/grande-gorilla-rosso.webp", "img-0391e2d0/grande-gorilla-viola.webp", "img-0391e2d0/grande-ninja-rosso.webp", "img-0391e2d0/grande-ninja-viola.webp", "img-0391e2d0/grande-oni-viola.webp", "img-0391e2d0/grande-panda-rosso.webp", "img-0391e2d0/grande-panda-viola.webp", "img-0391e2d0/grande-rana-rosso.webp", "img-0391e2d0/grande-rana-viola.webp", "img-0391e2d0/grande-runa-rosso.webp", "img-0391e2d0/grande-runa-viola.webp", "img-0391e2d0/grande-volpe-rosso.webp", "img-0391e2d0/grande-volpe-viola.webp", "img-0391e2d0/mano.webp", "img-0391e2d0/ninja-rosso.webp", "img-0391e2d0/ninja-viola.webp", "img-0391e2d0/oni-viola.webp", "img-0391e2d0/palla.webp", "img-0391e2d0/panda-rosso.webp", "img-0391e2d0/panda-viola.webp", "img-0391e2d0/rana-rosso.webp", "img-0391e2d0/rana-viola.webp", "img-0391e2d0/runa-rosso.webp", "img-0391e2d0/runa-viola.webp", "img-0391e2d0/sabbia.webp", "img-0391e2d0/scoppio.webp", "img-0391e2d0/stella.webp", "img-0391e2d0/volpe-rosso.webp", "img-0391e2d0/volpe-viola.webp"], risparmio = navigator.connection?.saveData;
  const t = setInterval(async () => {
    if (window.volleyProva?.stato !== 'gioca') return;
    clearInterval(t); if (risparmio || !navigator.serviceWorker?.controller) return;
    for (const f of FIGURE) try { await (await fetch(f, { priority: 'low' })).blob(); } catch { return; }
  }, 2000);
}
