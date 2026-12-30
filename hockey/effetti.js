// Vibrazione e scossa: chiavi comuni a tutti gli sport di Go Sports (1 o 0, attive se mancano).
const Effetti = (() => {
  const mem = {}, leggi = (k, d) => { try { return (localStorage.getItem(k) ?? mem[k] ?? d) === '1'; } catch { return (mem[k] ?? d) === '1'; } }, scrivi = (k, v) => { mem[k] = v ? '1' : '0'; try { localStorage.setItem(k, mem[k]); } catch {} };
  return {
    get vibrazione() { return leggi('go-vibrazione', '1'); }, set vibrazione(v) { scrivi('go-vibrazione', v); },
    get scossa() { return leggi('go-scossa', matchMedia('(prefers-reduced-motion:reduce)').matches ? '0' : '1'); }, set scossa(v) { scrivi('go-scossa', v); },
    get vibra() { return !!navigator.vibrate && matchMedia('(pointer:coarse)').matches; },
    colpo(ms) { if (this.vibrazione) navigator.vibrate?.(ms); },
  };
})();
