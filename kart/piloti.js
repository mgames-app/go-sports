// barre, da 1 a 5: velocità, turbo, tenuta, forza, oggetti. Le barre SONO le caratteristiche: i numeri del gioco escono da qui sotto, nessun altro vantaggio nascosto.
const DOTI = { vel: [.989, .9945, 1, 1.0055, 1.011], spinta: [.8, .9, 1, 1.11, 1.21], der: [.86, .96, 1.06, 1.17, 1.3], man: [.95, .98, 1, 1.04, 1.08], peso: [.75, .95, 1.25, 1.65, 2.1], ogg: [0, .15, .3, .5, .7] };
// id, ruolo, nome, inglese, italiano, colore del kart, colore dei bordi, barre
const PILOTI = [
  ['dako', 0, 'Dako', 'Long turbos, hard shoulders', 'Turbo lunghi e spallate dure', '#e0262c', '#fff0dd', [3, 4, 2, 4, 1]],
  ['tara', 0, 'Tara', 'Strong and steady', 'Forte e salda', '#0f7f99', '#fff0dd', [2, 4, 3, 4, 2]],
  ['otto', 0, 'Otto', 'Small, with the longest turbo', 'Piccolo, col turbo più lungo', '#6a35c9', '#ffd21f', [2, 5, 3, 3, 2]],
  ['kora', 0, 'Kora', 'Short, sturdy, sticks to the road', 'Bassa, robusta, incollata alla strada', '#e83e8c', '#ffffff', [2, 4, 4, 3, 1]],
  ['argo', 0, 'Argo', 'Nobody can push him', 'Nessuno riesce a spostarlo', '#1f3f9e', '#ffc91c', [2, 5, 1, 5, 1]],
  ['rosa', 0, 'Rosa', 'Heavy and hard to stop', 'Pesante, difficile da fermare', '#b94fd6', '#ffffff', [3, 4, 1, 5, 1]],
  ['ares', 1, 'Ares', 'Fast and balanced', 'Veloce ed equilibrato', '#2c56e8', '#ffffff', [5, 2, 3, 2, 2]],
  ['vega', 1, 'Vega', 'Flat out on the straights', 'Imprendibile sui rettilinei', '#34363f', '#e0262c', [5, 3, 2, 2, 2]],
  ['tiko', 1, 'Tiko', 'Quick and light', 'Rapido e leggero', '#8fd61f', '#fff0dd', [4, 3, 4, 1, 2]],
  ['nera', 1, 'Nera', 'Fast through the bends', 'Veloce anche in curva', '#ffd21f', '#34363f', [4, 2, 5, 1, 2]],
  ['oni', 1, 'Oni', 'Top speed, little grip', 'Velocissimo, poca tenuta', '#0e8a44', '#ffc91c', [5, 3, 2, 3, 1]],
  ['zuri', 1, 'Zuri', 'Long stride, good shoulders', 'Falcata lunga e buone spalle', '#e8590c', '#fff0dd', [5, 2, 3, 3, 1]],
  ['milo', 2, 'Milo', 'A bit of everything, good items', 'Un po’ di tutto, buoni oggetti', '#eef1f6', '#2c56e8', [3, 3, 3, 2, 4]],
  ['luna', 2, 'Luna', 'Always the right item', 'Ha sempre l’oggetto giusto', '#a78bfa', '#ffc91c', [3, 3, 4, 1, 5]],
  ['rio', 2, 'Rio', 'Light, sharp, sly', 'Leggero, preciso, furbo', '#3fd0bf', '#fff0dd', [3, 3, 4, 1, 4]],
  ['mia', 2, 'Mia', 'Best grip of all', 'La tenuta migliore di tutti', '#3fa9f5', '#ffd21f', [3, 2, 5, 1, 4]],
  ['bao', 2, 'Bao', 'Heavy but cunning', 'Pesante ma astuto', '#a3163a', '#fff0dd', [3, 3, 2, 4, 4]],
  ['flora', 2, 'Flora', 'Items in no time', 'Oggetti in un lampo', '#8b5a2b', '#c6ea5a', [3, 2, 3, 3, 5]],
].map(([id, ruolo, nome, en, it, tinta, bordo, barre]) => ({ id, ruolo, nome: [nome, nome], detto: [en, it], tinta, bordo, barre, vel: DOTI.vel[barre[0] - 1], spinta: DOTI.spinta[barre[1] - 1], der: DOTI.der[barre[2] - 1], man: DOTI.man[barre[2] - 1], peso: DOTI.peso[barre[3] - 1], ogg: DOTI.ogg[barre[4] - 1], acc: 1 }));
