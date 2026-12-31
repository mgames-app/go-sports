// Aggiunto da Go Sports agli sport fatti con comuni/comandi.js (ora hockey e calcio), fuori dai loro file. costruisci.py mette i valori di IO.
// «All sports» nel menu, tasto Indietro (partita, pausa, menu dello sport, menu degli sport) e schermo intero in orizzontale quando si gioca.
{
  const IO = {"prova": "footballProva", "palco": "menu", "posto": "position:absolute;right:14px;top:12px;z-index:3;color:#fff;min-height:44px;padding:0 14px;font-size:16px;", "inizia": ["gioca", "ancora", "riprendi"]}, $ = i => document.getElementById(i), stato = () => window[IO.prova]?.stato, casa = () => stato() === 'menu', palco = $(IO.palco || 'palco');
  const italiano = () => { try { return localStorage.getItem('go-lingua') === 'it'; } catch { return false; } };
  const metti = () => { if (!casa() || $('altrisport')) return; const a = document.createElement('a'); a.id = 'altrisport'; a.className = 'bt t piccolo'; a.href = '../'; a.style.cssText = IO.posto + 'display:grid;place-items:center;text-decoration:none'; a.textContent = italiano() ? 'Altri sport' : 'All sports'; palco.append(a); };
  new MutationObserver(metti).observe(palco, { childList: true }); metti();
  // quante voci di cronologia servono: nel menu dello sport nessuna, in partita due
  const servono = () => casa() ? 0 : stato() === 'gioca' ? 2 : 1, segno = () => history.state?.sport || 0;
  let ora = segno(), attesa = false;
  function allinea() {
    if (attesa || !stato() || /^caric/.test(stato())) return; const n = servono();
    if (n > ora) while (ora < n) history.pushState({ sport: ++ora }, ''); else if (n < ora) { attesa = true; setTimeout(() => attesa = false, 1000); history.go(n - ora); ora = n; }
  }
  addEventListener('popstate', () => {
    const n = segno(), mio = attesa && n === ora; attesa = false;
    if (mio) return; const prima = ora; ora = n; if (n < prima) window.sportIndietro?.(); allinea();
  });
  setInterval(allinea, 250);
  // «All sports» torna alla pagina di prima, se era il menu, invece di aggiungerne un'altra
  document.addEventListener('click', e => { if (e.target.closest('#altrisport') && ora === 0 && history.length > 1 && document.referrer === new URL('../', location.href).href) { e.preventDefault(); history.back(); } });
  const telefono = matchMedia('(pointer:coarse)').matches, app = ['fullscreen', 'standalone'].some(m => matchMedia(`(display-mode:${m})`).matches) || navigator.standalone === true;
  let intero = false;
  (IO.palco ? $('g') : palco).addEventListener('click', e => {
    const b = e.target.closest('[data-fa],[data-a]'); if (!telefono || app || document.fullscreenElement || !b || !IO.inizia.includes(b.dataset.fa || b.dataset.a)) return;
    try { document.documentElement.requestFullscreen?.({ navigationUI: 'hide' })?.then(() => screen.orientation?.lock?.('landscape')).catch(() => {}); } catch {}
  }, true);
  // a schermo intero il primo Indietro di Android chiude solo lo schermo intero: vale come un Indietro
  document.addEventListener('fullscreenchange', () => { const c = !!document.fullscreenElement; if (intero && !c && !document.hidden && !casa()) window.sportIndietro?.(); intero = c; });
}
