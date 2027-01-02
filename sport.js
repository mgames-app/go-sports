// Elenco degli sport del menu. Per aggiungerne uno: una riga qui e la sua cartella accanto a volley/.
// pronto: true = si gioca (cartella id/); false = in arrivo. figure: file in home/, da sinistra a destra; copertina: un'immagine sola che riempie il riquadro. Testi: [inglese, italiano].
window.SPORT = [
  { id: 'volley', nome: ['Volley', 'Volley'], sotto: ['2 vs 2, island tournament', '2 contro 2, torneo delle isole'], colore: '#5a2bb0', pronto: true, copertina: 'volley-copertina' },
  { id: 'kart', nome: ['Kart', 'Kart'], sotto: ['3 laps against 7 rivals', '3 giri contro 7 avversari'], colore: '#e39a16', pronto: true, copertina: 'kart-copertina' },
  { id: 'hockey', nome: ['Hockey', 'Hockey'], sotto: ['2 vs 2, five-match cup', '2 contro 2, coppa in 5 partite'], colore: '#0d8078', pronto: true, copertina: 'hockey-copertina' },
  { id: 'football', nome: ['Football', 'Calcio'], sotto: ['4 vs 4, stadium cup', '4 contro 4, coppa degli stadi'], colore: '#2a8a35', pronto: true, copertina: 'football' },
];
