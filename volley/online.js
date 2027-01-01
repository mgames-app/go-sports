// Aggiunto da Go Sports, fuori dai file del volley: pulsante per tornare al menu degli sport.
{
  const italiano = () => { try { return localStorage.getItem('go-lingua') === 'it'; } catch { return false; } };
  const casa = Schermate.home;
  Schermate.home = o => casa(o) + '<a class="bt t piccolo" id="altrisport" href="../" style="left:22px;top:309px;width:285px;height:46px;display:grid;place-items:center;text-decoration:none"><span>' + (italiano() ? 'Altri sport' : 'All sports') + '</span></a>';
}
// Cominciata la prima partita, scarica con calma le figure che mancano: le partite dopo partono subito, anche senza rete.
{
  const FIGURE = ["img-772dc6b3/ares-rosso", "img-772dc6b3/ares-viola", "img-772dc6b3/argo-rosso", "img-772dc6b3/argo-viola", "img-772dc6b3/baia", "img-772dc6b3/bao-rosso", "img-772dc6b3/bao-viola", "img-772dc6b3/cometa", "img-772dc6b3/copertina", "img-772dc6b3/dako-rosso", "img-772dc6b3/dako-viola", "img-772dc6b3/facce", "img-772dc6b3/flora-rosso", "img-772dc6b3/flora-viola", "img-772dc6b3/fumo", "img-772dc6b3/fuoco", "img-772dc6b3/grande-ares-rosso.webp", "img-772dc6b3/grande-ares-viola.webp", "img-772dc6b3/grande-argo-rosso.webp", "img-772dc6b3/grande-argo-viola.webp", "img-772dc6b3/grande-bao-rosso.webp", "img-772dc6b3/grande-bao-viola.webp", "img-772dc6b3/grande-dako-rosso.webp", "img-772dc6b3/grande-dako-viola.webp", "img-772dc6b3/grande-flora-rosso.webp", "img-772dc6b3/grande-flora-viola.webp", "img-772dc6b3/grande-kora-rosso.webp", "img-772dc6b3/grande-kora-viola.webp", "img-772dc6b3/grande-lulu-rosso.webp", "img-772dc6b3/grande-lulu-viola.webp", "img-772dc6b3/grande-luna-rosso.webp", "img-772dc6b3/grande-luna-viola.webp", "img-772dc6b3/grande-mia-rosso.webp", "img-772dc6b3/grande-mia-viola.webp", "img-772dc6b3/grande-milo-rosso.webp", "img-772dc6b3/grande-milo-viola.webp", "img-772dc6b3/grande-oni-rosso.webp", "img-772dc6b3/grande-oni-viola.webp", "img-772dc6b3/grande-otto-rosso.webp", "img-772dc6b3/grande-otto-viola.webp", "img-772dc6b3/grande-rio-rosso.webp", "img-772dc6b3/grande-rio-viola.webp", "img-772dc6b3/grande-rosa-rosso.webp", "img-772dc6b3/grande-rosa-viola.webp", "img-772dc6b3/grande-tara-rosso.webp", "img-772dc6b3/grande-tara-viola.webp", "img-772dc6b3/grande-tiko-rosso.webp", "img-772dc6b3/grande-tiko-viola.webp", "img-772dc6b3/grande-vega-rosso.webp", "img-772dc6b3/grande-vega-viola.webp", "img-772dc6b3/grande-zuri-rosso.webp", "img-772dc6b3/grande-zuri-viola.webp", "img-772dc6b3/kora-rosso", "img-772dc6b3/kora-viola", "img-772dc6b3/lulu-rosso", "img-772dc6b3/lulu-viola", "img-772dc6b3/luna-rosso", "img-772dc6b3/luna-viola", "img-772dc6b3/mano", "img-772dc6b3/mia-rosso", "img-772dc6b3/mia-viola", "img-772dc6b3/milo-rosso", "img-772dc6b3/milo-viola", "img-772dc6b3/oni-rosso", "img-772dc6b3/oni-viola", "img-772dc6b3/otto-rosso", "img-772dc6b3/otto-viola", "img-772dc6b3/palla", "img-772dc6b3/rio-rosso", "img-772dc6b3/rio-viola", "img-772dc6b3/rosa-rosso", "img-772dc6b3/rosa-viola", "img-772dc6b3/sabbia", "img-772dc6b3/scoppio", "img-772dc6b3/stella", "img-772dc6b3/tara-rosso", "img-772dc6b3/tara-viola", "img-772dc6b3/tiko-rosso", "img-772dc6b3/tiko-viola", "img-772dc6b3/vega-rosso", "img-772dc6b3/vega-viola", "img-772dc6b3/zuri-rosso", "img-772dc6b3/zuri-viola"], risparmio = navigator.connection?.saveData;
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
    if (!telefono || app || document.fullscreenElement || !['pronti', 'gioca', 'rivincita', 'riprendi', 'impara', 'allenati'].includes(e.target.closest('[data-fa]')?.dataset.fa)) return;
    // su iPhone non esiste: si continua senza
    try { document.documentElement.requestFullscreen?.({ navigationUI: 'hide' })?.then(() => screen.orientation?.lock?.('landscape')).catch(() => {}); } catch {}
  }, true);
  // a schermo intero il primo Indietro di Android chiude solo lo schermo intero: vale come un Indietro
  document.addEventListener('fullscreenchange', () => { const c = !!document.fullscreenElement; if (intero && !c && !document.hidden && !casa()) indietro(); intero = c; });
}
// La schermata di caricamento aperta dalla pagina resta finché il menu del volley è pronto, e segue la percentuale scritta dal gioco.
{
  const c = document.getElementById('carico'), t = setInterval(() => {
    const u = /(\d+)%/.exec(c.textContent), errore = !!document.getElementById('riprovacarico');
    if (errore || document.getElementById('altrisport') || c.hidden) { clearInterval(t); Attesa.togli(); } else if (u) Attesa.quota(u[1] / 100);
  }, 60);
}
