// Aggiunto da Go Sports, fuori dai file del volley: pulsante per tornare al menu degli sport.
{
  const italiano = () => { try { return localStorage.getItem('go-lingua') === 'it'; } catch { return false; } };
  const casa = Schermate.home;
  Schermate.home = o => casa(o) + '<a class="bt t piccolo" id="altrisport" href="../" style="left:22px;top:309px;width:285px;height:46px;display:grid;place-items:center;text-decoration:none"><span>' + (italiano() ? 'Altri sport' : 'All sports') + '</span></a>';
}
// Cominciata la prima partita, scarica con calma le figure che mancano: le partite dopo partono subito, anche senza rete.
{
  const FIGURE = ["img-3f40e9f4/ares-rosso", "img-3f40e9f4/ares-viola", "img-3f40e9f4/argo-rosso", "img-3f40e9f4/argo-viola", "img-3f40e9f4/baia", "img-3f40e9f4/bao-rosso", "img-3f40e9f4/bao-viola", "img-3f40e9f4/cometa", "img-3f40e9f4/copertina", "img-3f40e9f4/dako-rosso", "img-3f40e9f4/dako-viola", "img-3f40e9f4/facce", "img-3f40e9f4/flora-rosso", "img-3f40e9f4/flora-viola", "img-3f40e9f4/fumo", "img-3f40e9f4/fuoco", "img-3f40e9f4/grande-ares-rosso.webp", "img-3f40e9f4/grande-ares-viola.webp", "img-3f40e9f4/grande-argo-rosso.webp", "img-3f40e9f4/grande-argo-viola.webp", "img-3f40e9f4/grande-bao-rosso.webp", "img-3f40e9f4/grande-bao-viola.webp", "img-3f40e9f4/grande-dako-rosso.webp", "img-3f40e9f4/grande-dako-viola.webp", "img-3f40e9f4/grande-flora-rosso.webp", "img-3f40e9f4/grande-flora-viola.webp", "img-3f40e9f4/grande-kora-rosso.webp", "img-3f40e9f4/grande-kora-viola.webp", "img-3f40e9f4/grande-lulu-rosso.webp", "img-3f40e9f4/grande-lulu-viola.webp", "img-3f40e9f4/grande-luna-rosso.webp", "img-3f40e9f4/grande-luna-viola.webp", "img-3f40e9f4/grande-mia-rosso.webp", "img-3f40e9f4/grande-mia-viola.webp", "img-3f40e9f4/grande-milo-rosso.webp", "img-3f40e9f4/grande-milo-viola.webp", "img-3f40e9f4/grande-oni-rosso.webp", "img-3f40e9f4/grande-oni-viola.webp", "img-3f40e9f4/grande-otto-rosso.webp", "img-3f40e9f4/grande-otto-viola.webp", "img-3f40e9f4/grande-rio-rosso.webp", "img-3f40e9f4/grande-rio-viola.webp", "img-3f40e9f4/grande-rosa-rosso.webp", "img-3f40e9f4/grande-rosa-viola.webp", "img-3f40e9f4/grande-tara-rosso.webp", "img-3f40e9f4/grande-tara-viola.webp", "img-3f40e9f4/grande-tiko-rosso.webp", "img-3f40e9f4/grande-tiko-viola.webp", "img-3f40e9f4/grande-vega-rosso.webp", "img-3f40e9f4/grande-vega-viola.webp", "img-3f40e9f4/grande-zuri-rosso.webp", "img-3f40e9f4/grande-zuri-viola.webp", "img-3f40e9f4/kora-rosso", "img-3f40e9f4/kora-viola", "img-3f40e9f4/lulu-rosso", "img-3f40e9f4/lulu-viola", "img-3f40e9f4/luna-rosso", "img-3f40e9f4/luna-viola", "img-3f40e9f4/luogo-canyon", "img-3f40e9f4/luogo-cielo", "img-3f40e9f4/luogo-ciliegi", "img-3f40e9f4/luogo-ghiaccio", "img-3f40e9f4/luogo-giungla", "img-3f40e9f4/luogo-lanterne", "img-3f40e9f4/luogo-pescatori", "img-3f40e9f4/luogo-scuola", "img-3f40e9f4/luogo-tempio", "img-3f40e9f4/luogo-terme", "img-3f40e9f4/luogo-vento", "img-3f40e9f4/luogo-vulcano", "img-3f40e9f4/mano", "img-3f40e9f4/mia-rosso", "img-3f40e9f4/mia-viola", "img-3f40e9f4/milo-rosso", "img-3f40e9f4/milo-viola", "img-3f40e9f4/oni-rosso", "img-3f40e9f4/oni-viola", "img-3f40e9f4/otto-rosso", "img-3f40e9f4/otto-viola", "img-3f40e9f4/palla", "img-3f40e9f4/rio-rosso", "img-3f40e9f4/rio-viola", "img-3f40e9f4/rosa-rosso", "img-3f40e9f4/rosa-viola", "img-3f40e9f4/sabbia", "img-3f40e9f4/scoppio", "img-3f40e9f4/stella", "img-3f40e9f4/tara-rosso", "img-3f40e9f4/tara-viola", "img-3f40e9f4/tiko-rosso", "img-3f40e9f4/tiko-viola", "img-3f40e9f4/vega-rosso", "img-3f40e9f4/vega-viola", "img-3f40e9f4/zuri-rosso", "img-3f40e9f4/zuri-viola"], risparmio = navigator.connection?.saveData;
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
