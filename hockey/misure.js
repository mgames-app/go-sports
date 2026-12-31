// MISURE: le tre grandezze dei personaggi, uguali in tutti gli sport di Go Sports.
// Solo aspetto: velocità, forza, portata e quote dei colpi non cambiano.
// Regola: si misura dai piedi alla cima del cranio, senza capelli, orecchie, ciuffi e corna, in piedi: piccolo 160, normale 180, grande 207 unità
// (0,89 / 1 / 1,15). Poi si ritocca di pochi punti chi ha testa o spalle più larghe (Runa), perché conta la fisicità e non solo l'altezza.
// Il numero moltiplica la figura com'è negli atlanti di partenza. Personaggio nuovo: misurarlo, metterlo in una categoria e aggiungere il numero.
const MISURE = {
  categoria: { gorilla: 'grande', panda: 'grande', oni: 'grande', ninja: 'normale', runa: 'normale', neve: 'normale', brace: 'normale', volpe: 'normale', gatto: 'normale', blu: 'piccolo', rana: 'piccolo', coniglio: 'piccolo' },
  // il boss (oggi solo Oni quando è l'avversario finale) è fuori scala: la sua misura si moltiplica ancora per questo numero. Se lo sceglie il giocatore resta grande e basta
  boss: 1.25,
  // atlanti del volley e quelli ricavati da lì (minigolf, calcio): pose di gioco
  volley: { ninja: 1.09, runa: .94, volpe: .985, gatto: 1, blu: .97, rana: .93, coniglio: .945, gorilla: .93, panda: 1.01, oni: .95 },
  // fotogramma «scheda2» del volley, in piedi: è disegnato a una scala sua
  scheda: { ninja: 1, runa: .89, volpe: 1.03, gatto: 1.035, blu: .91, rana: .885, coniglio: .89, gorilla: 1, panda: 1.056, oni: .93 },
  // tavole dell'hockey (18 personaggi): la misura è già dentro q, in figure-hockey.js
  hockey: { 'p-otto': 1, 'p-bao': 1, 'p-rosa': 1, dako: 1, otto: 1, argo: 1, ares: 1, tiko: 1, oni: 1, milo: 1, rio: 1, bao: 1, tara: 1, kora: 1, rosa: 1, vega: 1, mia: 1, zuri: 1, luna: 1, lulu: 1, flora: 1 },
  // piloti del kart: solo il corpo sopra le mani, sedile e volante restano fermi. kart = tavole a 6 angoli (da dietro e di lato), kartF = viste davanti, disegnate a un'altra scala
  kart: { ninja: .98, runa: .97, neve: .94, brace: .93, volpe: 1.01, gatto: 1.02, blu: .9, rana: .94, coniglio: .98, gorilla: 1.06, panda: 1.08, oni: 1.03 },
  kartF: { ninja: .95, runa: .98, neve: .96, brace: .98, volpe: .9, gatto: 1.13, blu: .89, rana: .92, coniglio: .91, gorilla: 1.16, panda: 1.03, oni: 1.03 },
};
if (typeof module !== 'undefined') module.exports = { MISURE };
