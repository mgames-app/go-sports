// Lingua di tutto Go Sports: chiave «go-lingua» (en o it), letta anche dagli sport. Se manca vale l'inglese, qualunque sia la lingua del telefono.
window.Lingua = {
  get ora() { try { return localStorage.getItem('go-lingua') === 'it' ? 'it' : 'en'; } catch { return this.sessione || 'en'; } },
  cambia(l) { this.sessione = l; try { localStorage.setItem('go-lingua', l); } catch {} },
  di(en, it) { return this.ora === 'it' ? it : en; },
};
document.documentElement.lang = Lingua.ora;
