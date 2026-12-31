// Avviso piccolo quando online c'è una versione nuova. Vale per il menu e per gli sport; durante una partita (anche in pausa) aspetta.
{
  const io = document.currentScript, MIA = io.dataset.versione, SU = io.dataset.su || './', T = (en, it) => { try { return localStorage.getItem('go-lingua') === 'it' ? it : en; } catch { return en; } };
  const libero = () => { const g = window.volleyProva || window.kartProva || window.hockeyProva || window.footballProva; return !g || ['menu', 'fine'].includes(g.stato); };
  let nuova = '', chiusa = '', ultimo = 0, giro = 0;
  const b = document.createElement('div'); b.id = 'aggiorna'; b.setAttribute('role', 'status'); b.hidden = true;
  b.innerHTML = '<span></span><button data-a="si"></button><button data-a="no"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M1 1l12 12M13 1L1 13" stroke="currentColor" stroke-width="3"/></svg></button>';
  // dentro il gioco, così gira con lui quando il telefono è in verticale
  addEventListener('DOMContentLoaded', () => (document.getElementById('g') || document.body).append(b));
  function vedi() {
    const si = !!nuova && nuova !== chiusa && libero(); if (si === !b.hidden) return;
    if (si) { const [s, a, n] = b.children; s.textContent = T('New version ready', 'Nuova versione pronta'); a.textContent = T('Update', 'Aggiorna'); n.setAttribute('aria-label', T('Not now', 'Non ora')); }
    b.hidden = !si;
  }
  async function chiedi() {
    if (document.hidden || Date.now() - ultimo < 60000) return; ultimo = Date.now();
    try { const v = (await (await fetch(SU + 'versione.txt?t=' + ultimo, { cache: 'no-store' })).text()).trim(); if (!/^[0-9a-f]{8}$/.test(v)) return; nuova = v !== MIA ? v : ''; } catch { return; }
    // appena ricaricata e ancora vecchia: la rete di GitHub non è pronta, si riprova più tardi
    try { const [q, t] = (sessionStorage.getItem('gosports-aggiornata') || '').split(' '); if (nuova && q === nuova && Date.now() - t < 120000) { nuova = ''; ultimo = 0; } } catch {}
    if (nuova && !giro) giro = setInterval(vedi, 700); vedi();
  }
  b.addEventListener('click', e => { const t = e.target.closest('[data-a]'); if (!t) return; if (t.dataset.a === 'no') { chiusa = nuova; return vedi(); } try { sessionStorage.setItem('gosports-aggiornata', nuova + ' ' + Date.now()); } catch {} window.Attesa?.mostra({ testo: T('Updating', 'Aggiornamento in corso'), gira: !!document.getElementById('g') }); requestAnimationFrame(() => setTimeout(() => location.reload(), 30)); });
  document.addEventListener('visibilitychange', chiedi); addEventListener('online', chiedi); addEventListener('pageshow', chiedi); setInterval(chiedi, 180000);
  window.goAggiorna = { chiedi: () => { ultimo = 0; return chiedi(); } };
}
