// Aggiunto da Go Sports, fuori dai file del volley: pulsante per tornare al menu degli sport.
{
  const italiano = () => { try { return localStorage.getItem('go-lingua') === 'it'; } catch { return false; } };
  const casa = Schermate.home;
  Schermate.home = o => casa(o) + '<a class="bt t piccolo" id="altrisport" href="../" style="left:300px;top:24px;width:120px;height:48px;display:grid;place-items:center;text-decoration:none"><span>' + (italiano() ? 'Altri sport' : 'All sports') + '</span></a>';
}
// Cominciata la prima partita, scarica con calma le figure che mancano: le partite dopo partono subito, anche senza rete.
{
  const FIGURE = ["img-0d49d996/baia", "img-0d49d996/blu-rosso", "img-0d49d996/blu-viola", "img-0d49d996/cometa", "img-0d49d996/coniglio-rosso", "img-0d49d996/coniglio-viola", "img-0d49d996/facce", "img-0d49d996/fumo", "img-0d49d996/fuoco", "img-0d49d996/gatto-rosso", "img-0d49d996/gatto-viola", "img-0d49d996/gorilla-rosso", "img-0d49d996/gorilla-viola", "img-0d49d996/grande-blu-rosso.webp", "img-0d49d996/grande-blu-viola.webp", "img-0d49d996/grande-coniglio-rosso.webp", "img-0d49d996/grande-coniglio-viola.webp", "img-0d49d996/grande-gatto-rosso.webp", "img-0d49d996/grande-gatto-viola.webp", "img-0d49d996/grande-gorilla-rosso.webp", "img-0d49d996/grande-gorilla-viola.webp", "img-0d49d996/grande-ninja-rosso.webp", "img-0d49d996/grande-ninja-viola.webp", "img-0d49d996/grande-oni-viola.webp", "img-0d49d996/grande-panda-rosso.webp", "img-0d49d996/grande-panda-viola.webp", "img-0d49d996/grande-rana-rosso.webp", "img-0d49d996/grande-rana-viola.webp", "img-0d49d996/grande-runa-rosso.webp", "img-0d49d996/grande-runa-viola.webp", "img-0d49d996/grande-volpe-rosso.webp", "img-0d49d996/grande-volpe-viola.webp", "img-0d49d996/mano", "img-0d49d996/ninja-rosso", "img-0d49d996/ninja-viola", "img-0d49d996/oni-viola", "img-0d49d996/palla", "img-0d49d996/panda-rosso", "img-0d49d996/panda-viola", "img-0d49d996/rana-rosso", "img-0d49d996/rana-viola", "img-0d49d996/runa-rosso", "img-0d49d996/runa-viola", "img-0d49d996/sabbia", "img-0d49d996/scoppio", "img-0d49d996/stella", "img-0d49d996/volpe-rosso", "img-0d49d996/volpe-viola"], risparmio = navigator.connection?.saveData;
  const t = setInterval(async () => {
    if (window.volleyProva?.stato !== 'gioca') return;
    clearInterval(t); if (risparmio || !navigator.serviceWorker?.controller) return;
    for (const f of FIGURE) try { await (await fetch(/\.webp$/.test(f) ? f : f + (window.GO_AVIF ? '.avif' : '.webp'), { priority: 'low' })).blob(); } catch { return; }
  }, 2000);
}
