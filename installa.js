// Popup «Installa l'app» nel menu. Solo su telefono e tablet, mai dentro l'app né su computer.
// «Non ora» lo fa tornare dopo 7 giorni, al massimo 3 volte; dopo l'installazione, o «L'ho già installata», non torna più.
{
  const K = 'gosports-installa', leggi = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch { return {}; } }, scrivi = o => { try { localStorage.setItem(K, JSON.stringify(o)); } catch {} };
  const mela = /iPhone|iPad|iPod/.test(navigator.userAgent) || /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
  const app = () => navigator.standalone === true || ['standalone', 'fullscreen'].some(m => matchMedia(`(display-mode:${m})`).matches && !document.fullscreenElement);
  const puo = () => { const o = leggi(); return !app() && (mela || /Android/.test(navigator.userAgent)) && !o.si && (o.n || 0) < 3 && Date.now() - (o.t || 0) > 6048e5 && (mela || !!invito); };
  const CONDIVIDI = '<svg viewBox="0 0 22 26" role="img" aria-hidden="true"><path d="M7 9H3V24H19V9H15M11 17V2M6 7L11 2L16 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const T = (en, it) => Lingua.di(en, it);
  let invito = null;      // Chrome: la finestra di installazione del telefono, da aprire al tocco
  const d = document.createElement('dialog'); d.id = 'installa'; d.setAttribute('aria-labelledby', 'inst-t'); document.body.append(d);
  const segna = si => scrivi(si ? { si: 1 } : { n: (leggi().n || 0) + 1, t: Date.now() });
  const chiudi = si => { segna(si); d.close(); };
  async function mostra() {
    if (d.open || !puo()) return;
    try { if (navigator.getInstalledRelatedApps && (await navigator.getInstalledRelatedApps()).length) return segna(true); } catch {}
    const i = new Image(); i.src = 'home/copertina.webp'; i.alt = ''; try { await i.decode(); } catch {}
    if (d.open || !puo()) return;
    d.innerHTML = `<div class="testo"><h2 id="inst-t">${T('Install Go Sports', 'Installa Go Sports')}</h2>${mela
      ? `<ol>${T(`<li>Tap Share ${CONDIVIDI} in your browser. If you can't see it, open the three dots menu.</li><li>Choose “Add to Home Screen”.</li><li>Tap “Add”.</li>`, `<li>Tocca Condividi ${CONDIVIDI} nel browser. Se non lo vedi, è dentro il tasto con i tre puntini.</li><li>Scegli «Aggiungi alla schermata Home».</li><li>Tocca «Aggiungi».</li>`)}</ol><button class="si" data-i="no">${T('Got it', 'Ho capito')}</button><button class="no" data-i="gia">${T('Already installed', "L'ho già installata")}</button>`
      : `<p>${T('Open it from your Home Screen and play full screen, even offline.', 'Lo apri dalla schermata Home e giochi a schermo intero, anche senza rete.')}</p><button class="si" data-i="via">${T('Install', 'Installa')}</button><button class="no" data-i="no">${T('Not now', 'Non ora')}</button>`}</div>`;
    d.prepend(i); d.tabIndex = -1; d.showModal(); d.focus();
  }
  d.addEventListener('cancel', e => { e.preventDefault(); chiudi(false); });
  d.addEventListener('click', async e => {
    const b = e.target.closest('[data-i]'); if (!b) return e.target === d && chiudi(false);
    if (b.dataset.i !== 'via' || !invito) return chiudi(b.dataset.i === 'gia');
    const p = invito; invito = null; let si = false;
    try { await p.prompt(); si = (await p.userChoice).outcome === 'accepted'; } catch {}
    if (d.open) chiudi(si);
  });
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); invito = e; setTimeout(mostra, 900); });
  addEventListener('appinstalled', () => { invito = null; scrivi({ si: 1 }); if (d.open) d.close(); });
  if (mela) setTimeout(mostra, 1500);
}
