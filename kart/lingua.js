// TESTI: inglese di partenza, italiano a scelta. Chiave comune a tutti gli sport: go-lingua
const LINGUA = { n: 0, id: 'en', leggi() { let v; try { v = localStorage.getItem('go-lingua'); } catch { } this.id = v === 'it' ? 'it' : 'en'; this.n = this.id === 'it' ? 1 : 0; }, cambia() { try { localStorage.setItem('go-lingua', this.n ? 'en' : 'it'); this.leggi(); } catch { this.n = 1 - this.n; this.id = this.n ? 'it' : 'en'; } } }; LINGUA.leggi();
const TESTI = {
  guasto: ['Loading failed. Check your connection.', 'Caricamento non riuscito. Controlla la connessione.'], riprova: ['Retry', 'Riprova'],
  carico: ['Warming up the engines', 'Scaldo i motori'], no3d: ['This browser cannot show 3D', 'Questo browser non mostra il 3D'],
  corri: ['Race', 'Corri'], impara: ['How to play', 'Come si gioca'], altri: ['All sports', 'Altri sport'], suono: ['Sound', 'Suono'], pausa: ['Pause', 'Pausa'], lingua: ['Language', 'Lingua'],
  facile: ['Easy', 'Facile'], normale: ['Normal', 'Normale'], difficile: ['Hard', 'Difficile'], livello: ['Difficulty', 'Difficoltà'],
  sterzo: ['Steering', 'Come si guida'], dito: ['Follow my thumb', 'Segue il pollice'], pulsanti: ['Two buttons', 'Due pulsanti'],
  spiega_dito: ['The kart moves across the road exactly as your thumb does, and takes the bends by itself.', 'Il kart si sposta sulla strada quanto il tuo pollice e fa le curve da solo.'],
  spiega_pulsanti: ['Short tap: small turn. Hold: sharper turn. Let go and the kart straightens up.', 'Tocco breve: gira poco. Tenuto: gira di più. Quando lasci, il kart si raddrizza.'],
  dote0: ['Speed', 'Velocità'], dote1: ['Pickup', 'Ripresa'], dote2: ['Handling', 'Tenuta'], dote3: ['Weight', 'Peso'],
  derapa: ['Drift', 'Derapa'], sterza: ['Slide to steer', 'Trascina per sterzare'], salta: ['Skip lesson', 'Salta la lezione'], lezione: ['Lesson', 'Lezione'],
  vibrazione: ['Vibration', 'Vibrazione'], scossa: ['Screen shake', 'Scossa schermo'],
  giroDi: ['Lap # of #', 'Giro # di #'], giro: ['Lap #', 'Giro #'], ultimo: ['Final lap!', 'Ultimo giro!'], via: ['Go!', 'Via!'], vinto: ['You win!', 'Hai vinto!'], posto: ['# place', '# posto'],
  usa: ['Use #', 'Usa #'], vuoto: ['No item', 'Nessun oggetto'], arrivaShuriken: ['Shuriken incoming!', 'Shuriken in arrivo!'], contromano: ['Wrong way!', 'Contromano!'], colpito: ['You hit #!', 'Colpito: #!'], fumoDa: ['Smoke from #!', 'Fumo da #!'],
  continua: ['Continue', 'Continua'], ricomincia: ['Restart race', 'Ricomincia'], menu: ['Kart menu', 'Menu del kart'], rigioca: ['Race again', 'Rigioca'], cambia: ['Change driver', 'Cambia pilota'],
  migliore: ['Best lap', 'Giro migliore'], record: ['Your record', 'Il tuo record'], nuovoRecord: ['New personal record', 'Nuovo record personale'],
  bravo: ['Well done!', 'Bravo!'], pronto2: ['Ready to race', 'Si corre!'], pronto3: ['Three laps, seven rivals. Hold Drift just before “Go!” for a boosted start.', 'Tre giri, sette avversari. Tieni premuto Derapa poco prima del «Via!» per partire col turbo.'],
  dito0: ['Slide your left thumb <b>left and right</b>: the kart follows it across the road.', 'Fai scorrere il pollice sinistro <b>a destra e a sinistra</b>: il kart lo segue sulla strada.'],
  pulsanti0: ['Press the <b>left and right arrows</b>. A tap turns a little, holding turns more.', 'Premi le <b>frecce destra e sinistra</b>. Un tocco gira poco, tenendo premuto giri di più.'],
  dito1: ['In a bend, <b>hold Drift</b> until sparks appear.', 'In curva <b>tieni premuto Derapa</b> finché escono le scintille.'],
  dito2: ['<b>Let go of Drift</b> now: turbo!', 'Adesso <b>lascia Derapa</b>: turbo!'], dito3: ['Drive through a <b>red parcel</b> to get an item.', 'Passa dentro un <b>pacco rosso</b> per prendere un oggetto.'], dito4: ['<b>Tap the item</b> to use it.', '<b>Tocca l’oggetto</b> per usarlo.'],
  tasto0: ['Steer with the <b>left and right arrows</b>. The kart accelerates by itself.', 'Sterza con le <b>frecce destra e sinistra</b>. Il kart accelera da solo.'], tasto1: ['In a bend, <b>hold Space</b> until sparks appear.', 'In curva <b>tieni premuto Spazio</b> finché escono le scintille.'],
  tasto2: ['<b>Let go of Space</b> now: turbo!', 'Adesso <b>lascia Spazio</b>: turbo!'], tasto3: ['Drive through a <b>red parcel</b> to get an item.', 'Passa dentro un <b>pacco rosso</b> per prendere un oggetto.'], tasto4: ['Press <b>Up arrow</b> to use the item.', 'Premi <b>freccia su</b> per usare l’oggetto.'] };
const it = () => LINGUA.n === 1, t = (k, ...v) => { let i = 0; return TESTI[k][LINGUA.n].replace(/#/g, () => v[i++]); };
