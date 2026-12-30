// Carica i pezzi pesanti uno dopo l'altro e mostra a che punto siamo
Attesa.mostra({ testo: t('carico'), quota: .03, ritardo: 1 });
// figure: sul sito in avif (GO_AVIF), altrimenti webp. Se una non arriva si ripiega sul webp e si riprova
window.FIG = n => `img-12ff76db/${n}.${window.GO_AVIF ? 'avif' : 'webp'}`;
window.trama = n => { const x = new THREE.Texture(), i = new Image(); let k = 0; x.encoding = THREE.sRGBEncoding; i.onload = () => { x.image = i; x.needsUpdate = true; }; i.onerror = () => { if (k++ < 5) setTimeout(() => i.src = `img-12ff76db/${n}.webp`, k > 1 ? k * 1500 : 0); }; i.src = FIG(n); return x; };
addEventListener('error', e => { const i = e.target; if (i.tagName === 'IMG' && /\.avif$/.test(i.src)) i.src = i.src.replace(/avif$/, 'webp'); }, true);
// un pezzo del programma non è arrivato: messaggio e tasto, mai una barra ferma per sempre
let rotto = false; function guasto() { if (rotto) return; rotto = true; Attesa.togli = Attesa.quota = () => { }; Attesa.mostra({ testo: t('guasto'), gira: false }); const c = document.querySelector('#attesa .in'); c.querySelector('.barra').remove(); const b = document.createElement('button'); b.id = 'riprova'; b.textContent = t('riprova'); b.style.cssText = 'min-height:52px;padding:0 30px;border:3px solid #17131f;background:#e3202a;color:#fff;font:700 22px "Barlow Condensed",system-ui,sans-serif;transform:skewX(-8deg);cursor:pointer'; b.onclick = () => location.reload(); c.append(b); }
{ const F = ['three.min', 'modelli-mondo', 'figure-dati', 'pilota-dati', 'seduto-dati', 'misure', 'modelli-kart2', 'pista', 'gara', 'piloti', 'modelli', 'kartj', 'angoli', 'figure', 'mondo', 'suoni', 'gioco']; let n = 0;
  for (const f of F) { const s = document.createElement('script'); s.async = false; s.src = f + '.js' + (window.GO_VERSIONI?.[f] ? '?v=' + GO_VERSIONI[f] : ''); s.onerror = guasto; s.onload = () => Attesa.quota(++n / F.length * .97); document.head.append(s); } }
