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
// Tasto Indietro: partita, poi pausa, poi menu del volley, poi menu degli sport. Schermo intero in orizzontale quando si gioca dal browser del telefono.
{
  const $ = i => document.getElementById(i), stato = () => window.volleyProva?.stato, casa = () => stato() === 'menu' && !!$('altrisport');
  const indietro = () => {
    if (window.volleyIndietro) return volleyIndietro();
    if (stato() === 'gioca') return $($('esci').hidden ? 'pausa' : 'esci').click();
    if (!casa()) { const b = document.createElement('button'); b.dataset.fa = 'home'; b.hidden = true; $('palco').append(b); b.click(); }
  };
  // quante voci di cronologia servono: nel menu del volley nessuna, in partita due. Si aggiungono tutte dopo un tocco, altrimenti Chrome le salta.
  const servono = () => !stato() || casa() ? 0 : stato() === 'gioca' ? 2 : 1, segno = () => history.state?.volley || 0;
  let ora = segno(), attesa = false;
  function allinea() {
    if (attesa || !stato()) return; const n = servono();
    if (n > ora) while (ora < n) history.pushState({ volley: ++ora }, ''); else if (n < ora) { attesa = true; setTimeout(() => attesa = false, 1000); history.go(n - ora); ora = n; }
  }
  addEventListener('popstate', () => {
    const n = segno(), mio = attesa && n === ora; attesa = false;
    if (mio) return; const prima = ora; ora = n; if (n < prima) indietro(); allinea();
  });
  setInterval(allinea, 250);
  // «All sports» torna alla pagina di prima, se era il menu, invece di aggiungerne un'altra
  document.addEventListener('click', e => { if (e.target.closest('#altrisport') && ora === 0 && history.length > 1 && document.referrer === new URL('../', location.href).href) { e.preventDefault(); history.back(); } });

  const telefono = matchMedia('(pointer:coarse)').matches, app = ['fullscreen', 'standalone'].some(m => matchMedia(`(display-mode:${m})`).matches) || navigator.standalone === true;
  let intero = false;
  $('palco').addEventListener('click', e => {
    if (!telefono || app || document.fullscreenElement || !['pronti', 'gioca', 'rivincita', 'riprendi', 'impara'].includes(e.target.closest('[data-fa]')?.dataset.fa)) return;
    // su iPhone non esiste: si continua senza
    try { document.documentElement.requestFullscreen?.({ navigationUI: 'hide' })?.then(() => screen.orientation?.lock?.('landscape')).catch(() => {}); } catch {}
  }, true);
  // a schermo intero il primo Indietro di Android chiude solo lo schermo intero: vale come un Indietro
  document.addEventListener('fullscreenchange', () => { const c = !!document.fullscreenElement; if (intero && !c && !document.hidden && !casa()) indietro(); intero = c; });
}
// La schermata di caricamento aperta dalla pagina resta finché il menu del volley è pronto, e segue la percentuale scritta dal gioco.
{
  const c = document.getElementById('carico'), t = setInterval(() => {
    const u = /(\d+)%/.exec(c.textContent), errore = window.volleyProva && !u && !c.hidden && c.textContent.length > 40;
    if (errore || document.getElementById('altrisport') || c.hidden) { clearInterval(t); Attesa.togli(); } else if (u) Attesa.quota(u[1] / 100);
  }, 60);
}
