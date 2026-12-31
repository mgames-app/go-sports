// STADI: ognuno ha i suoi strati (paesaggio che scorre piano, tribuna centrale a metà campo, tribune laterali ripetute) e i suoi colori.
// Le immagini si chiamano stadio-<nome>-f, -c, -l (strumenti/stadio.py). Senza 'strati' lo stadio è disegnato dal gioco.
// prato: strisce chiare e scure; notte: angoli dello schermo più scuri. Aggiungerne uno: una riga qui e le tre immagini.
const STADI = {
  arena: { nome: 'Night arena', prato: ['#44a94f', '#379245'], notte: 1 },
  borgo: { nome: 'Old village', strati: 1, prato: ['#7cc142', '#69ad36'], notte: 0 },
  mare: { nome: 'Seaside', strati: 1, prato: ['#7cc142', '#69ad36'], notte: 0 },
  bosco: { nome: 'Sunset woods', strati: 1, prato: ['#86b843', '#74a339'], notte: 0 },
  antico: { nome: 'Classic stadium', strati: 1, prato: ['#7cc142', '#69ad36'], notte: 0 },
  notte: { nome: 'Floodlights', strati: 1, prato: ['#4fae4a', '#419a3f'], notte: 1 },
  monti: { nome: 'Mountains', strati: 1, prato: ['#7cc142', '#69ad36'], notte: 0 },
};
