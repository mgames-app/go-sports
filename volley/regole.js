// Volley 2 contro 2: regole, fisica e computer. Nessuna grafica qui dentro.
// Misure in unità di campo: rete a x=0, terra a y=0, y verso l'alto.
const R = {
  // --- numeri da regolare dopo le prove ---
  campo: 740, rete: 215, palla: 26,
  gravitaPalla: 1450, gravitaSalto: 2300, gravitaDiscesa: 2900, salto: 860,
  sospeso: .16,                           // quanto si resta in aria ad aspettare la palla
  // potenza: tocco breve = controllato, tasto tenuto = forte. Il colpo parte comunque quando la palla arriva.
  potenza: { piena: .24, attesa: .8, tiro: [.94, .23], sbanda: 80, ricezione: [380, 190], alzata: [450, 180], rinvio: [420, 250] },
  difesa: { fuoco: .62, bomba: .55, travolge: .4 },     // quanto bene bisogna premere per tenere fuoco e battuta bomba
  tuffo: 340,                             // distanza massima di un tuffo
  corsa: 520, portata: 100,
  passaggio: 430, alzata: 500,            // altezza massima di ricezione e alzata
  schiacciata: [930, 560],                // velocità minima, aggiunta con tempismo perfetto
  capriola: { salto: 620, dura: .42, pronta: .16, forza: 1.18 },   // secondo salto: si colpisce solo a giro quasi finito
  furia: { corsa: 1.12, tiro: 1.06, carica: 1.4 }, stanco: { dura: .5, corsa: .4 },      // boss: furia a metà partita; dopo una schiacciata torna piano
  scossa: { tiro: 1180, corre: 1500, dura: .5 },                       // terremoto: velocità della palla, dell'onda, tempo a terra
  grido: { dura: 8, corsa: 1.25, salto: 1.1 },                       // grido di guerra: secondi di gioco, corsa e salto della coppia
  cometa: { sale: .62, quota: 1000, scende: 1100, presa: .74 },    // sparisce in alto, poi piomba: si riprende solo con tempismo
  fuoco: 1650, tripla: 1480, murone: 125,  // mosse speciali: velocità, velocità, ampiezza del muro
  battuta: { barra: 1.5, contatto: .87, perfetta: .03, buona: .07, lunga: .055, difficoltaForte: .24, difficoltaMedia: .1, forte: 1380, media: 1120 },
  puntiSet: 11, tettoSet: 15,
  // barra: velocità della lineetta in battuta; giallo: larghezza della zona buona; fuori: da dove è lunga;
  // presa: qualità del tocco se non si preme in tempo; anticipo: secondi di anticipo perdonati;
  // aria: in salto, quante volte su una parte comunque un colpo se il tempo è sbagliato
  livelli: {
    facile:    { corsa: 295, reazione: .42, errore: 56, muro: .15, speciale: .3, forza: .78, lascia: .5, tuffo: .05, salto: 0, capriola: 0, tempo: .2, tiene: 0.35, buco: 130, inganno: .92, barra: .9, giallo: .16, fuori: .94, presa: .6, anticipo: .3, aria: .5 },
    medio:     { corsa: 385, reazione: .25, errore: 41, muro: .4, speciale: .7, forza: .97, lascia: .85, tuffo: .2, salto: .4, capriola: .2, tempo: .17, tiene: 0.45, buco: 90, inganno: .8, barra: 1.2, giallo: .13, fuori: .9, presa: .56, anticipo: .2, aria: .2 },
    difficile: { corsa: 425, reazione: .17, errore: 28, muro: .55, speciale: 1,  forza: 1.08, lascia: .95, tuffo: .32, salto: .75, capriola: .45, tempo: .14, tiene: 0.55, buco: 50, inganno: .65, barra: 1.5, giallo: .1, fuori: .87, presa: .42, anticipo: .12, aria: 0 },
  },
};
// Difficoltà continua per il torneo: 0 = facile, 1 = medio, 2 = difficile, oltre = ancora di più
function difficolta(t) {
  const N = ['facile', 'medio', 'difficile'], i = t < 1 ? 0 : 1, A = R.livelli[N[i]], B = R.livelli[N[i + 1]], k = 'torneo' + t, o = R.livelli[k] = {};
  for (const n in A) o[n] = A[n] + (B[n] - A[n]) * (t - i);
  return k;
}
// Personaggi: 1 = normale. mira: errore del tiro (basso = preciso); ric: aggiunta alla ricezione; giro: forza dopo la capriola; batt: margine in battuta
const BASE = { corsa: 1, salto: 1, tiro: 1, mira: 1, ric: 0, muro: 1, tuffo: 1, giro: R.capriola.forza, batt: 1, carica: 1, costo: 1, alto: 0, salda: false };      // salda: niente la travolge né la stordisce
const TIPI = {
  blu:      { nome: 'Ninja blu', forte: 'Capriola devastante', debole: 'Nessuno, ma niente eccelle', mossa: 'scatto', barre: [3, 3, 3, 3, 3], col: '#4a4386', giro: 1.26, carica: .7 },
  ninja:    { nome: 'Ninja', forte: 'Battuta in salto', debole: 'Mura male', mossa: 'clone', barre: [3, 3, 3, 3, 2], col: '#c8322f', batt: 1.35, muro: .75, carica: .7 },
  volpe:    { nome: 'Volpe', forte: 'Velocità', debole: 'Mura male', mossa: 'vite', barre: [5, 3, 3, 3, 2], col: '#ef8420', corsa: 1.18, muro: .72, carica: 1.3, tiro: 1.08 },
  panda:    { nome: 'Panda', forte: 'Muro e ricezione', debole: 'Lentezza', mossa: 'muro', barre: [1, 2, 3, 3, 5], col: '#2f8f6b', corsa: .82, salto: .97, muro: 1.15, ric: .05, carica: .8 },
  coniglio: { nome: 'Coniglio', forte: 'Salto altissimo', debole: 'Colpi leggeri', mossa: 'cometa', barre: [4, 5, 1, 3, 3], col: '#e88fa3', salto: 1.12, corsa: 1.1, tiro: .98, carica: 1.3 },
  gatto:    { nome: 'Gatto', forte: 'Mira perfetta', debole: 'Soffre le palle forti', mossa: 'tripla', barre: [4, 3, 3, 5, 1], col: '#8b5cc7', mira: .3, corsa: 1.12, ric: -.08, carica: 1.3 },
  gorilla:  { nome: 'Gorilla', forte: 'Schiacciata potente', debole: 'Lento e impreciso', mossa: 'terremoto', barre: [1, 2, 5, 1, 3], col: '#7a4c33', tiro: 1.14, corsa: .8, salto: .96, mira: 1.8, muro: 1.1, carica: 1.2 },
  rana:     { nome: 'Rana', forte: 'Tuffi lunghissimi', debole: 'Muro basso', mossa: 'lingua', barre: [4, 4, 2, 3, 4], col: '#7bb62d', tuffo: 1.5, corsa: 1.04, muro: .65, tiro: .92, carica: .7 },
  runa:     { nome: 'Runa', forte: 'Niente la travolge né la stordisce', debole: 'Salta poco', mossa: 'grido', barre: [3, 1, 3, 3, 4], col: '#b9832f', salto: .95, ric: .06, tiro: 1.05, salda: true },
  oni:      { nome: 'Oni', forte: 'Enorme, tocca tre volte di fila', debole: 'Lento a tornare', mossa: 'terremoto', barre: [3, 4, 5, 3, 4], col: '#a3182a', solo: true, corsa: 1.35, salto: 1.08, tiro: 1.06, muro: 1.15, tuffo: 1.3, ric: .1, carica: 1.5, alto: 34 },
};
const EROI = Object.keys(TIPI).filter(k => !TIPI[k].solo);
const MOSSE = {
  scatto:    { nome: 'Scatto', costo: 1, dove: 'difesa', che: 'Appare dove cade la palla e la riceve bene.' },
  clone:     { nome: 'Clone', costo: 1, dove: 'difesa', che: 'Una copia riceve al posto suo: lui resta libero di colpire.' },
  lingua:    { nome: 'Lingua', costo: 1, dove: 'difesa', che: 'Prende la palla al volo da lontano.' },
  grido:     { nome: 'Grido di guerra', costo: 2, dove: 'sempre', che: 'Per 8 secondi la coppia corre e salta di più.' },
  muro:      { nome: 'Muro gigante', costo: 1, dove: 'rete', che: 'Mani enormi: ferma quasi ogni schiacciata.' },
  vite:      { nome: 'Vite di fuoco', costo: 2, dove: 'attacco', che: 'Palla infuocata: chi la prende male viene travolto.' },
  cometa:    { nome: 'Cometa', costo: 2, dove: 'attacco', che: 'La palla sparisce in cielo e poi piomba.' },
  tripla:    { nome: 'Tripla', costo: 2, dove: 'attacco', che: 'Tre palle, una sola è vera.' },
  terremoto: { nome: 'Terremoto', costo: 2, dove: 'attacco', che: "Chi è a terra perde l'equilibrio. Si evita saltando." },
};
// Poteri del torneo: ognuno migliora la coppia e toglie qualcosa
const POTERI = {
  roccia:  { nome: 'Pugno di roccia', su: 'Schiacciate più forti', giu: 'Mira meno precisa', m: { tiro: 1.13, mira: 1.35 }, col: '#e02b2b' },
  molle:   { nome: 'Molle ai piedi', su: 'Salto più alto', giu: 'Corsa più lenta', m: { salto: 1.07, corsa: .95 }, col: '#d94f8a' },
  vento:   { nome: 'Passo del vento', su: 'Corsa più veloce', giu: 'Muro più debole', m: { corsa: 1.2, muro: .85 }, col: '#1c86c8' },
  acciaio: { nome: "Mani d'acciaio", su: 'Muro più grande', giu: 'Tuffi più corti', m: { muro: 1.25, tuffo: .8 }, col: '#5d6b86' },
  falco:   { nome: 'Occhio di falco', su: 'Mira molto precisa', giu: 'Tiro un po’ più lento', m: { mira: .5, tiro: .98 }, col: '#b8620f' },
  guanti:  { nome: 'Guanti morbidi', su: 'Ricezione più sicura', giu: 'Tiro un po’ più lento', m: { ric: .16, tiro: .95 }, col: '#1f8a55' },
  tuffo:   { nome: 'Pancia di gomma', su: 'Tuffi più lunghi', giu: 'Salto più basso', m: { tuffo: 1.6, salto: .97 }, col: '#148f97' },
  bomba:   { nome: 'Braccio di fuoco', su: 'Battuta in salto più facile', giu: 'Muro più debole', m: { batt: 1.6, muro: .88 }, col: '#e0690a' },
  furia:   { nome: 'Furia', su: "L'energia si carica più in fretta", giu: 'Ricezione meno sicura', m: { carica: 1.6, ric: -.08 }, col: '#7a35d0' },
  leggera: { nome: 'Mossa leggera', su: 'La mossa speciale costa meno', giu: 'Corsa più lenta', m: { costo: .7, corsa: .95 }, col: '#a8325f' },
};
function tratti(tipo, poteri = []) {
  const T = { ...BASE, ...TIPI[tipo] };
  for (const k of poteri) for (const [a, v] of Object.entries(POTERI[k].m)) T[a] = a === 'ric' ? T.ric + v : T[a] * v;
  return T;
}
const ritocca = (b, p) => b.ultimo !== p || p.T.solo;                 // chi gioca da solo può toccare di seguito
const salto = p => R.salto * p.T.salto * (p.grido > 0 ? R.grido.salto : 1), SALITA = p => salto(p) / R.gravitaSalto;
const quota = p => salto(p) ** 2 / (2 * R.gravitaSalto) + 151 + p.T.alto;       // altezza a cui conviene schiacciare
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const gauss = () => (Math.random() + Math.random() + Math.random()) * 2 / 3 - 1;

function nuovaPartita({ sx = null, dx = 'medio', aiuti = true, punti = [0, 0], serve = 0, tipi = [['volpe', 'panda'], ['ninja', 'gatto']], poteri = [[], []], set = R.puntiSet } = {}) {
  // sx null = persona; altrimenti livello del computer
  const g = {
    aiuti, set, punti: [...punti], serve, fase: 'attesa', t: 0, eventi: [], vincitore: null, scambio: 0,
    squadre: [-1, 1].map((lato, i) => ({
      i, lato, livello: i ? dx : sx, energia: 0, batte: tipi[i].length - 1, davanti: 0, turno: 0, attivo: 0,
      piano: {}, stat: { schiacciate: 0, muri: 0, perfetti: 0, ace: 0 },
      g: tipi[i].map((_, n) => ({ n, sq: i, lato, tipo: tipi[i][n], T: tratti(tipi[i][n], poteri[i]), x: lato * (n ? 480 : 130), y: 0, vx: 0, vy: 0, colpo: 0, attesa: 0, posa: '', posaT: 0, passo: 0 })),
    })),
    palla: { x: 0, y: 300, vx: 0, vy: 0, sq: -1, tocchi: 0, ultimo: null, volo: 0, eta: 0, attacco: false, fuoco: false, rot: 0 },
  };
  preparaBattuta(g);
  if (g.squadre[1].g[0].T.solo && !punti[0] && !punti[1]) { g.scenetta = { tipo: 'entrata', t: 2 }; g.squadre[1].g[0].x = 380; }
  return g;
}

function preparaBattuta(g) {
  for (const s of g.squadre) if (s.g[0].T.solo && !s.furia && Math.max(...g.punti) >= g.set / 2) {      // il boss si infuria a metà partita
    const T = s.g[0].T; s.furia = true; T.corsa *= R.furia.corsa; T.tiro *= R.furia.tiro; T.carica *= R.furia.carica; s.energia = 2; g.scenetta = { tipo: 'furia', t: 1.5 }; g.eventi.push({ tipo: 'furia', p: s.g[0], x: s.lato * 480, y: 0 });
  }
  g.fase = 'battuta'; g.t = 0; g.tocchiScambio = 0; g.lancio = null; g.finte = []; g.onda = g.lingua = g.clone = null;
  for (const s of g.squadre) {
    s.davanti = s.g[1] ? 1 - s.batte : 0; s.piano = {}; s.posto = 0;
    s.g.forEach((p, n) => { Object.assign(p, { y: 0, vy: 0, colpo: 0, attesa: 0, posa: '', magia: null, tuffo: 0, aTerra: 0, sosp: 0, vuoleSalto: 0, armata: false, doppio: false, giro: 0, forza: 0, tenuto: false, stordito: 0, vuoleMossa: 0, stanco: 0, meta: s.lato * (n === s.batte ? 480 : 130) }); });
  }
  const s = g.squadre[g.serve], b = s.g[s.batte], o = g.squadre[1 - g.serve];
  s.attivo = s.batte; b.meta = s.lato * 775;
  o.attivo = o.g[1] ? 1 - o.batte : 0;
  o.g[o.attivo].meta = -s.lato * (o.g[1] ? 230 : 380);
  Object.assign(g.palla, { vx: 0, vy: 0, sq: g.serve, tocchi: 0, ultimo: null, attacco: false, fuoco: false, eta: 0, cometa: 0, potente: false });
}

// Forza della battuta: la barra va avanti e indietro
const gradino = g => R.livelli[g.squadre[1].livello] || R.livelli.medio;      // difficoltà della partita
const barra = g => { const k = (Math.max(0, g.t - .35) * gradino(g).barra) % 2; return k < 1 ? k : 2 - k; };
const zone = g => ({ giallo: [.84 - gradino(g).giallo, .84], fuori: gradino(g).fuori }), CORTA = .3;   // zone della barra: gialla, rossa in fondo (fuori), rossa all'inizio (rete)

// Mossa speciale: ogni personaggio ha la sua. ok = si può usare adesso (energia a parte)
function mossa(g, s, p) {
  const tipo = p.T.mossa, M = MOSSE[tipo], b = g.palla, m = { tipo, nome: M.nome, dove: M.dove, costo: M.costo * p.T.costo, ok: false };
  if (g.fase !== 'gioco' || p.tuffo || p.stordito > 0 || g.lingua || g.clone) return m;
  const mia = nostra(g, s) && ritocca(b, p);
  if (M.dove === 'sempre') m.ok = !(p.grido > 0);
  else if (M.dove === 'attacco') m.ok = mia && (p.y > 30 || toccaA(g, s) === 2);
  else if (M.dove === 'rete') m.ok = !nostra(g, s) && Math.abs(p.x) < 230;
  else {
    const c = mia && toccaA(g, s) < 2 && previsione(b, 108);
    m.ok = !!c && c.x * s.lato > 30 && Math.abs(c.x) < 940 && (tipo !== 'lingua' || b.x * s.lato > 10 && b.y < 620);
  }
  return m;
}

// Dove e quando la palla scende all'altezza h
function previsione(b, h) {
  if (b.cometa === 1) return null;            // è in alto, fuori dallo schermo: nessuno sa dove cadrà
  const G = R.gravitaPalla, D = b.vy * b.vy + 2 * G * (b.y - h);
  if (D < 0) return null;
  const t = (b.vy + Math.sqrt(D)) / G;
  return t < 0 ? null : { t, x: b.x + b.vx * t };
}
function lancia(b, x, h, cima) {
  const G = R.gravitaPalla; cima = Math.max(cima, b.y + 12, h + 12);
  b.vy = Math.sqrt(2 * G * (cima - b.y));
  b.vx = (x - b.x) / (b.vy / G + Math.sqrt(2 * (cima - h) / G));
}
function tira(b, x, vel) {
  // tiro teso: se non passa la rete rallenta finché la supera
  const G = R.gravitaPalla;
  for (let v = vel; v > 380; v -= 30) {
    const t = Math.hypot(x - b.x, b.y) / v, vx = (x - b.x) / t, vy = (-b.y + G * t * t / 2) / t, tn = -b.x / vx;
    if (tn < 0 || b.y + vy * tn - G * tn * tn / 2 > R.rete + R.palla + 6) { b.vx = vx; b.vy = vy; return v; }
  }
  lancia(b, x, 0, R.rete + 130); return 380;
}

const ideale = p => p.tuffo ? { x: p.x + p.tuffo * 40, y: 62 } : p.y > 30 ? { x: p.x - p.lato * 20, y: p.y + 160 + p.T.alto } : { x: p.x - p.lato * 12, y: 108 };
const distanza = (p, b) => { const i = ideale(p); return Math.hypot(b.x - i.x, b.y - i.y); };
const nostra = (g, s) => {
  const b = g.palla;
  if (b.sq === s.i) return b.tocchi < 3;
  if (b.x * s.lato > 0) return true;
  if (b.attacco || b.tocchi >= 3) return b.vx * s.lato > 0;
  const c = previsione(b, 108); return !!c && c.x * s.lato > 40;   // passaggio avversario finito di qua
};
const toccaA = (g, s) => g.palla.sq === s.i ? g.palla.tocchi : 0;   // tocchi già fatti dalla squadra
const caduta = b => previsione(b, R.palla);
const vaFuori = b => { const c = caduta(b); return !!c && Math.abs(c.x) > R.campo + 12; };

function volo(g, ev) { g.palla.volo++; g.palla.deviata = ev && ev.tipo === 'addosso'; g.palla.eta = 0; if (!ev || ev.tipo !== 'tripla') g.finte = []; for (const s of g.squadre) { scegliAttivo(g, s); if (s.livello !== null && ev && ev.p && ev.p.sq !== s.i && g.palla.tocchi === 1) s.posto = (Math.random() < .5 ? -1 : 1) * (70 + Math.random() * R.livelli[s.livello].buco); } if (ev) g.eventi.push(ev); }

function scegliAttivo(g, s) {
  const b = g.palla; if (!s.g[1]) { s.attivo = s.davanti = 0; return; }
  if (b.sq === s.i && b.tocchi > 0 && b.tocchi < 3 && b.ultimo) { s.attivo = b.ultimo ? 1 - b.ultimo.n : s.attivo; return; }
  if (nostra(g, s)) {
    const c = previsione(b, 105) || { x: b.x }, w = s.g.map(p => Math.abs(p.x - c.x) + (p.y > 20 ? 260 : 0));
    s.attivo = w[0] <= w[1] ? 0 : 1; return;
  }
  s.davanti = Math.abs(s.g[0].x) <= Math.abs(s.g[1].x) ? 0 : 1; s.attivo = s.davanti;
}

function punto(g, sq, motivo) {
  if (g.fase !== 'gioco') return;
  g.punti[sq]++; if (g.serve !== sq && g.squadre[sq].g[1]) g.squadre[sq].batte = 1 - g.squadre[sq].batte; g.serve = sq; g.fase = 'punto'; g.t = 0; g.scambio++;
  const b = g.palla;
  if (g.tocchiScambio === 0 && sq !== b.sq) motivo = 'battuta';      // battuta sbagliata
  if (motivo === 'terra' && g.tocchiScambio === 0) { g.squadre[sq].stat.ace++; motivo = 'ace'; }
  g.eventi.push({ tipo: 'punto', sq, motivo, x: b.x, y: b.y });
  g.squadre.forEach(s => s.g.forEach(p => { p.posa = s.i === sq ? 'festa' : 'triste'; p.posaT = 9; }));
  const [a, c] = g.punti, m = Math.max(a, c);
  if (m >= g.set + 4 || m >= g.set && Math.abs(a - c) >= 2) g.vincitore = a > c ? 0 : 1;
}

function colpisci(g, p, q, inp) {
  const b = g.palla, s = g.squadre[p.sq], L = p.lato, vel = Math.hypot(b.vx, b.vy);
  const n = toccaA(g, s) + 1, alto = p.y > 30 && b.y > 185, liv = R.livelli[s.livello];
  const pulito = q + (p.T.ric > 0 || Math.hypot(b.vx, b.vy) > 900 ? p.T.ric : 0), eraCometa = b.cometa, P = R.potenza;
  const forza = liv || inp.auto ? null : p.forza;       // null: colpo normale, senza scelta (computer o aiuto)
  if (p.armata && alto) p.magia = 'attacco';
  const T = p.T, ric = alto || T.ric < 0 && vel < 900 ? 0 : T.ric; q += ric;
  if (p.magia) q = 1; else q -= clamp((vel - 850) / 1900, 0, .42) + (b.potente || 0);
  if (p.tuffo) q = Math.min(q, .5);
  q = clamp(q, 0, 1);
  const eraFuoco = b.fuoco, bomba = b.potente === R.battuta.difficoltaForte, ev = { x: b.x, y: b.y, p, q };
  const perfetto = q > .8;
  g.tocchiScambio++;
  Object.assign(b, { sq: s.i, tocchi: n, ultimo: p, attacco: false, fuoco: false, potente: false, cometa: 0 });
  const acro = p.doppio && alto;
  const i0 = ideale(p); p.contatto = { x: b.x - i0.x, y: b.y - i0.y, t: 0 };      // solo per il disegno: porta le mani sulla palla
  p.armata = false; p.giro = 0; p.colpo = 0; p.attesa = .14; p.tenuto = false; ev.forza = forza;
  if (p.tuffo) ev.tuffo = true;
  if (alto) {
    const mira = inp.y > .45 ? 660 : inp.y < -.45 ? 260 : 460;
    const err = gauss() * (forza === null ? 150 : 100 + 50 * forza) * (1 - q) + gauss() * (forza || 0) * P.sbanda;
    const sbaglio = err * T.mira, arma = p.magia === 'attacco' ? T.mossa : '', K = T.tiro;
    const stanchi = 1 + clamp((g.tocchiScambio - 12) * .012, 0, .3);   // negli scambi lunghi si tira più forte, così finiscono
    p.posa = 'schiaccia'; p.posaT = .3; s.stat.schiacciate++;
    if (arma === 'tripla') {      // tre palle, una sola vera
      tira(b, -L * mira, R.tripla * K); ev.tipo = 'tripla';
      g.finte = [260, 460, 660].filter(d => d !== mira).map(d => { const f = { x: b.x, y: b.y, vx: 0, vy: 0, rot: 0 }; tira(f, -L * d, R.tripla * K); return f; });
    } else if (arma === 'vite') {
      b.fuoco = true; tira(b, -L * mira, R.fuoco * K); ev.tipo = 'fuoco';
    } else if (arma === 'terremoto') {     // la scossa corre sul terreno verso il fondo del campo
      tira(b, -L * (mira + sbaglio * .5), R.scossa.tiro * K); ev.tipo = 'terremoto'; g.onda = { sq: 1 - p.sq, x: 0 };
    } else if (arma === 'cometa') {      // rovesciata: la palla sale fuori dallo schermo e poi piomba
      ev.tipo = 'cometa'; p.posa = 'rovescia'; p.posaT = .5; p.vy = Math.max(p.vy, 260);
      Object.assign(b, { cometa: 1, cometaT: 0, mira: -L * (mira + gauss() * 40), tocchi: 3, vx: -L * 120, vy: 1900 });
    } else if (inp.x * L > .5) { lancia(b, -L * 190 + sbaglio * .4, 0, Math.max(b.y + 20, R.rete + 95)); ev.tipo = 'pallonetto'; }
    else { ev.vel = tira(b, -L * (mira + sbaglio), K * (R.schiacciata[0] + R.schiacciata[1] * q) * (forza === null ? 1 : P.tiro[0] + P.tiro[1] * forza) * (liv ? liv.forza : 1) * stanchi * (acro ? T.giro : 1)); ev.tipo = 'schiacciata'; ev.acro = acro; if (acro) b.potente = .08; if (forza > .9) b.potente = (b.potente || 0) + .06; }
    if (arma) { s.energia = Math.max(0, s.energia - MOSSE[arma].costo * T.costo); if (T.solo) T.mossa = arma === 'vite' ? 'terremoto' : 'vite'; }
    if (T.solo) p.stanco = R.stanco.dura;
    b.attacco = ev.tipo !== 'pallonetto' && ev.tipo !== 'cometa';
  } else {
    p.posa = n === 2 && !p.tuffo && b.y > 70 || b.y > 165 ? 'alza' : 'bagher'; p.posaT = .28; ev.alzata = b.alzata = n === 2 && p.posa === 'alza';
    ev.tipo = 'tocco';
    if ((eraCometa ? pulito < R.cometa.presa : eraFuoco && (liv ? Math.random() < R.difesa.travolge : pulito < R.difesa.fuoco)) && !p.magia && !T.salda) { lancia(b, b.x + L * (280 + Math.random() * 380), 0, 320); ev.tipo = 'travolto'; p.posa = 'travolto'; p.posaT = .45; p.tuffo = L; p.colpo = 0; p.aTerra = .45; p.vx = L * 620; }
    else if (bomba && (liv ? Math.random() < R.difesa.travolge : pulito < R.difesa.bomba) && !p.magia && !T.salda) { lancia(b, b.x + (Math.random() < .5 ? L : -L) * (260 + Math.random() * 300), 0, 300); ev.tipo = 'travolto'; }
    else if (n >= 3) lancia(b, -L * clamp((forza === null ? inp.y < -.45 ? 260 : 540 : P.rinvio[0] + P.rinvio[1] * forza) + gauss() * 240 * (1 - q), 120, 800), 0, 470);
    else {
      const e = gauss() * 430 * Math.max(0, .82 - q);
      const d = clamp((n === 1 ? 140 : 95) + e, 60, 900);
      const cima = n === 1 ? P.ricezione : P.alzata;
      lancia(b, L * d, 105, (forza === null ? n === 1 ? R.passaggio : R.alzata : cima[0] + cima[1] * forza) + gauss() * 160 * Math.max(0, .8 - q));
    }
  }
  const speciale = ['fuoco', 'tripla', 'cometa', 'terremoto'].includes(ev.tipo);
  if (perfetto && !speciale) { s.stat.perfetti++; ev.perfetto = true; }
  if (!speciale) s.energia = Math.min(2, s.energia + ((perfetto ? .2 : .07) + (acro ? .12 : 0)) * T.carica);
  p.magia = null;
  volo(g, ev);
}

function comanda(g, s, p, inp, dt) {
  const liv = R.livelli[s.livello], T = p.T, vmax = (liv ? liv.corsa : R.corsa) * T.corsa * (p.stanco > 0 ? R.stanco.corsa : 1) * (p.grido > 0 ? R.grido.corsa : 1), terra = p.y <= 0, b = g.palla;
  if (p.stanco > 0 && terra) p.stanco -= dt;
  if (p.grido > 0 && g.fase === 'gioco') p.grido -= dt;
  if (p.stordito > 0) { p.stordito -= dt; p.vx *= Math.pow(.001, dt); p.colpo = 0; p.vuoleSalto = 0; return; }
  if (p.tuffo) {                          // in volo radente, poi scivola e si rialza
    if (p.colpo <= 0) { p.vx *= Math.pow(.004, dt); p.aTerra -= dt; if (p.aTerra <= 0) p.tuffo = 0; }
    return;
  }
  const spinta = Math.sign(inp.x) !== Math.sign(p.vx) ? 24 : 17;   // frena e riparte più in fretta di quanto accelera
  p.vx += (clamp(inp.x, -1, 1) * vmax - p.vx) * Math.min(1, dt * (terra ? spinta : 6));
  if (g.fase !== 'gioco') return;
  if (terra) { p.doppio = false; p.giro = 0; } else if (p.giro > 0) p.giro -= dt;
  if (inp.salta && p.y > 40 && !p.doppio && p.magia !== 'muro' && p.posa !== 'schiaccia' && p.posa !== 'rovescia') {   // capriola
    p.doppio = true; p.giro = R.capriola.dura; p.vy = R.capriola.salto; p.colpo = 0; p.sosp = R.sospeso; p.vuoleSalto = 0;
    g.eventi.push({ tipo: 'capriola', x: p.x, y: p.y, p });
  } else if (inp.salta) p.vuoleSalto = .14; else if (p.vuoleSalto > 0) p.vuoleSalto -= dt;   // un salto premuto un attimo prima vale lo stesso
  if (p.vuoleSalto > 0 && terra) { p.vuoleSalto = 0; p.sosp = R.sospeso; p.colpo = 0; p.vy = salto(p); p.y = 1; g.eventi.push({ tipo: 'salto', x: p.x, y: 0 }); }
  const puo = ritocca(b, p) && nostra(g, s);
  // premuta un attimo prima che la palla passi la rete vale lo stesso
  if (!liv) { if (inp.speciale) p.vuoleMossa = .45; else if (p.vuoleMossa > 0) { p.vuoleMossa -= dt; if (MOSSE[T.mossa].dove === 'difesa' && s.energia >= MOSSE[T.mossa].costo * T.costo && mossa(g, s, p).ok) inp = { ...inp, speciale: true }; } }
  if (inp.speciale) {
    p.vuoleMossa = p.vuoleMossa > 0 && !mossa(g, s, p).ok ? p.vuoleMossa : 0;
    const m = mossa(g, s, p), ok = m.ok && s.energia >= m.costo && !p.magia, c = ok && m.dove === 'difesa' ? previsione(b, 108) : null;
    if (ok && m.dove === 'attacco') {
      if (!p.armata) g.eventi.push({ tipo: 'carica', x: p.x, y: p.y, p });
      p.armata = true;                       // a terra si prenota, in aria parte subito
      if (!terra) { p.magia = 'attacco'; p.colpo = .34; p.colpoT = 0; }
    } else if (ok) {
      s.energia -= m.costo;
      if (m.tipo === 'muro') { p.magia = 'muro'; if (terra) { p.vy = salto(p); p.y = 1; p.sosp = 0; } g.eventi.push({ tipo: 'murone', x: p.x, y: p.y, p }); }
      else if (m.tipo === 'grido') { for (const q of s.g) q.grido = R.grido.dura; if (terra) { p.posa = 'grida'; p.posaT = .5; } g.eventi.push({ tipo: 'grido', x: p.x, y: p.y, p }); }
      else if (m.tipo === 'scatto') { g.eventi.push({ tipo: 'scatto', x: p.x, a: c.x, p }); p.x = c.x + s.lato * 12; p.vx = 0; p.magia = 'scatto'; p.colpo = c.t + .3; p.colpoT = 0; }
      else if (m.tipo === 'clone') { g.clone = { p, sq: s.i, x: c.x + s.lato * 12, t: 0, fine: c.t }; g.eventi.push({ tipo: 'clone', x: g.clone.x, p }); }
      else { g.lingua = { p, t: 0, x: b.x, y: b.y }; p.vx = 0; g.eventi.push({ tipo: 'lingua', x: b.x, y: b.y, p }); }
    }
  }
  if (inp.colpisci && terra && puo && p.colpo <= 0 && toccaA(g, s) < 2) {   // palla troppo lontana per arrivarci correndo: tuffo
    const c = previsione(b, 62), d = c ? c.x - p.x : 0;
    if (c && c.t < .5 && c.x * s.lato > 36 && Math.abs(d) > 95 && Math.abs(d) < R.tuffo * T.tuffo && Math.abs(d) - 75 > vmax * c.t * .6) {
      p.tuffo = Math.sign(d); p.vx = clamp((d - p.tuffo * 40) / Math.max(c.t, .1), -1150 * T.tuffo, 1150 * T.tuffo);
      p.colpo = c.t + .1; p.colpoT = 0; p.dPrima = 1e9; p.aTerra = .34;
      g.eventi.push({ tipo: 'tuffo', x: p.x, y: 0, p }); return;
    }
  }
  if (inp.colpisci && p.colpo <= 0 && p.attesa <= 0) { p.colpo = liv ? .3 : .42; p.colpoT = 0; p.dPrima = 1e9; p.forza = 0; p.tenuto = !!inp.tieni; }
}

// Contro bombe e fuoco tenere premuto non perdona l'anticipo: conta il momento
function qualita(p, b, anticipo = .12) {
  const margine = p.forza > .5 && !b.fuoco && b.potente !== R.battuta.difficoltaForte ? .42 : anticipo;
  return 1.08 - Math.min(80, distanza(p, b)) / R.portata * .62 - Math.max(0, p.colpoT - margine) * .9;
}

function aggiornaColpo(g, s, p, inp, dt) {
  if (p.stordito > 0) return;
  if (p.attesa > 0) p.attesa -= dt;
  if (p.colpo <= 0) {
    // aiuto: chi non preme in tempo tocca comunque la palla, ma male (in Facile anche in salto)
    if (s.livello === null && g.aiuti && !g.scuola && g.fase === 'gioco' && p === s.g[s.attivo] && (p.y <= 0 || gradino(g).aria > 0 && p.posa !== 'schiaccia') && !g.lingua && !g.clone && ritocca(g.palla, p) && nostra(g, s)
      && !(toccaA(g, s) === 0 && vaFuori(g.palla))) {
      const d = distanza(p, g.palla);
      if (d < (p.y > 0 ? 60 : 88) && d > p.dAiuto && (g.palla.vy < 0 || p.y > 0)) { p.dAiuto = 1e9; const gia = p.provato === g.palla.volo; p.provato = g.palla.volo; if (p.y <= 0 || !gia && Math.random() < gradino(g).aria) return colpisci(g, p, gradino(g).presa, { ...inp, auto: true }); return; }
      p.dAiuto = d;
    }
    return;
  }
  p.colpo -= dt; p.colpoT += dt;
  if (p.tenuto && !p.tuffo && !p.magia) {         // finché il tasto resta giù il colpo si carica e aspetta la palla
    if (inp.tieni) { p.forza = Math.min(1, p.forza + dt / R.potenza.piena); if (p.colpoT < R.potenza.attesa) p.colpo = Math.max(p.colpo, .1); }
    else p.tenuto = false;
  }
  const b = g.palla;
  if (ritocca(b, p) && nostra(g, s)) {
    if (p.giro > R.capriola.pronta) { p.colpo = Math.max(p.colpo, .1); return; }   // durante il giro il colpo aspetta
    const d = distanza(p, b), por = R.portata + (p.magia ? 25 : 0);
    // aspetta il momento migliore: tocca quando la palla è vicina o ricomincia ad allontanarsi
    if (d < por && (d < 34 || d > (p.dPrima ?? 1e9) || p.colpo < .02)) {
      return colpisci(g, p, qualita(p, b, s.livello === null ? gradino(g).anticipo : .12), inp);
    }
    p.dPrima = d;
  }
  if (p.colpo <= 0) { p.tenuto = false; p.attesa = .16; p.magia = null; p.dPrima = 1e9; }
}

// ---- Computer (e compagno che si sposta da solo) ----
function computer(g, s) {
  const L = R.livelli[s.livello], b = g.palla, p = s.g[s.attivo], T = p.T, corsa = L.corsa * T.corsa * (p.grido > 0 ? R.grido.corsa : 1), su = SALITA(p), M = MOSSE[T.mossa], o = { x: 0, y: 0 }, lato = s.lato;
  const pi = s.piano;
  if (g.fase === 'battuta') {
    if (g.serve === s.i) { pi.forza ??= .775 + gauss() * L.errore / 260; pi.salta ??= Math.random() < L.salto; pi.tempo ??= R.battuta.contatto + gauss() * L.tempo; pi.mira ??= Math.random();
      if (g.lancio) { o.colpisci = g.lancio.t >= pi.tempo; o.y = pi.mira < .25 ? 1 : pi.mira < .45 ? -1 : 0; }
      else if (g.t > .7) { if (pi.salta) o.salta = true; else if (Math.abs(barra(g) - pi.forza) < .03) o.colpisci = true; }
    }
    return o;
  }
  if (g.fase !== 'gioco') return o;
  if (pi.volo !== b.volo) Object.assign(pi, {
    volo: b.volo, ex: gauss() * L.errore, et: gauss() * L.errore / 900, lascia: Math.random() < L.lascia, tuffo: Math.random() < L.tuffo,
    muro: Math.random() < L.muro, capriola: Math.random() < L.capriola, inganna: Math.random() < .3, magia: Math.random() < L.speciale, mira: Math.random(), tocco: Math.random() < .14, dPrima: 1e9,
    finta: Math.random() < L.inganno ? g.finte[Math.random() * 2 | 0] : null,
  });
  if (M.dove === 'sempre' && pi.magia && s.energia >= M.costo * T.costo && !(p.grido > 0)) o.speciale = true;
  const vai = x => { const d = x - p.x; o.x = Math.abs(d) < 8 ? 0 : clamp(d / 45, -1, 1); };
  if (!nostra(g, s)) {
    vai(lato * (T.solo ? b.sq === s.i || b.tocchi < 2 ? 420 : pi.muro ? 110 : 430 : 78));
    const att = g.squadre[1 - s.i].g[g.squadre[1 - s.i].attivo];
    if (pi.muro && att.y > 45 && att.vy > 0 && Math.abs(att.x) < 260 && Math.abs(p.x) < 130 && b.sq !== s.i && b.tocchi === 2) { if (T.mossa === 'muro' && s.energia >= T.costo && pi.magia && pi.mira < .75) o.speciale = true; else o.salta = true; }
    return o;
  }
  const n = toccaA(g, s);
  if (n === 0 && b.eta < L.reazione + (g.finte.length ? .1 : 0)) return o;
  const ingannato = n === 0 && !!pi.finta;
  if (n === 0 && vaFuori(b) && pi.lascia) return o;
  const c = previsione(ingannato && (g.finte.length || b.eta < .6) ? pi.finta : b, 108);   // chi abboca insegue una palla finta
  if (n === 2) {
    const a = previsione(b, quota(p) + (pi.capriola ? 73 : 0));
    if (p.y > 0 || a && a.t > .1 && Math.abs(a.x) < 420 && a.x * lato > 0 && Math.abs(a.x + lato * 20 - p.x) / corsa < a.t + .1) {
      if (a) vai(a.x + lato * 20 + pi.ex * .7);
      if (p.y <= 0) { if (a.t < (pi.capriola ? su + .19 : su - .02) + pi.et && Math.abs(a.x + lato * 20 - p.x) < 90) o.salta = true; }
      else {
        if (pi.capriola && !p.doppio && p.vy < 170) o.salta = true;
        const altri = g.squadre[1 - s.i].g, buco = d => Math.min(...altri.map(q => Math.abs(q.x + lato * d)));
        const scelte = [[260, -1], [460, 0], [660, 1]].sort((u, v) => buco(v[0]) - buco(u[0]));
        o.y = scelte[pi.mira < .65 ? 0 : 1][1];
        const d = distanza(p, b);
        if ((d < 48 || d < 95 && d > pi.dPrima) && p.giro <= R.capriola.pronta) {
          if (M.dove === 'attacco' && pi.magia && s.energia >= 2 * T.costo) o.speciale = true;
          else { o.colpisci = true; if (pi.tocco) o.x = lato; }
        }
        pi.dPrima = d;
      }
      return o;
    }
  }
  if (c) vai(c.x + lato * 12 + pi.ex);
  if (n < 2 && !ingannato && M.dove === 'difesa' && pi.magia && pi.mira < .5 && s.energia >= T.costo && c && c.t < .34 && Math.abs(c.x - p.x) > 120) o.speciale = true;
  if (n === 0 && pi.tuffo && c && c.t < .36 && Math.abs(c.x - p.x) - 80 > corsa * c.t) { o.colpisci = true; return o; }
  const d = distanza(p, b);
  if (d < 44 || !ingannato && d < 95 && d > pi.dPrima) o.colpisci = true;
  pi.dPrima = d;
  return o;
}

function metaCompagno(g, s, p) {
  if (g.fase !== 'gioco') return p.meta;
  if (!nostra(g, s)) return s.lato * (p.n === s.davanti ? 90 : 470 + (s.posto || 0));     // il computer non aspetta sempre nello stesso punto
  const n = toccaA(g, s);
  return s.lato * (n === 0 ? 150 : n === 1 ? 300 : 280);
}

// Aiuto per la persona, con largo anticipo: quale tasto servirà e fra quanti secondi. null = niente da premere
function aiuto(g, s) {
  const p = s.g[s.attivo], b = g.palla, n = toccaA(g, s); if (g.fase !== 'gioco' || !nostra(g, s) || !ritocca(b, p) || g.lingua || g.clone || p.tuffo || p.stordito > 0 || b.cometa === 1 || n === 0 && vaFuori(b)) return null;
  const corsa = R.corsa * p.T.corsa * (p.grido > 0 ? R.grido.corsa : 1);
  if (p.y > 30) {                              // in aria: il momento in cui la palla passa più vicina alla mano
    if (p.posa === 'schiaccia') return null;
    let m = 1e9, t = 0; for (let u = 0; u < .8; u += .02) { const d = distanza({ ...p, x: p.x + p.vx * u, y: Math.max(31, p.y + p.vy * u - (p.vy > 0 ? R.gravitaSalto : R.gravitaDiscesa) * u * u / 2) }, { x: b.x + b.vx * u, y: b.y + b.vy * u - R.gravitaPalla * u * u / 2 }); if (d < m) { m = d; t = u; } }
    return m < R.portata ? { tasto: 'colpisci', manca: t } : null;
  }
  if (n === 2) { const a = previsione(b, quota(p)), su = a && a.t - SALITA(p); if (a && su > -.16 && Math.abs(a.x - p.x) < corsa * a.t + 90) return { tasto: 'salta', manca: su }; }
  const c = previsione(b, 108), q = previsione(b, 62); if (!c) return null;
  if (n < 2 && q && Math.abs(q.x - p.x) - 75 > corsa * q.t) return { tasto: 'colpisci', manca: q.t - .28, tuffo: true };
  return { tasto: 'colpisci', manca: c.t };
}
// Quale tasto conviene premere proprio adesso
function consiglio(g, s) {
  const p = s.g[s.attivo], b = g.palla;
  if (g.fase === 'battuta') {
    if (g.serve !== s.i) return '';
    if (g.lancio) return g.lancio.t > R.battuta.contatto - .17 && g.lancio.t < R.battuta.contatto + .02 ? 'colpisci' : '';
    const f = barra(g), [a, z] = zone(g).giallo; return f > a && f < z ? 'colpisci' : '';
  }
  if (g.fase !== 'gioco') return '';
  if (!nostra(g, s)) {
    const a = g.squadre[1 - s.i], q = a.g[a.attivo];
    return q.y > 25 && q.vy > 0 && Math.abs(q.x) < 260 && Math.abs(p.x) < 150 && p.y <= 0 ? 'salta' : '';
  }
  if (toccaA(g, s) === 0 && vaFuori(b)) return '';
  const presto = [0, .06, .12, .18, .24].some(t => {
    const q = p.y > 30 ? { ...p, x: p.x + p.vx * t, y: Math.max(31, p.y + p.vy * t - R.gravitaSalto * t * t / 2) } : p;
    return distanza(q, { x: b.x + b.vx * t, y: b.y + b.vy * t - R.gravitaPalla * t * t / 2 }) < 46;
  });
  if (p.y > 30) return presto ? 'colpisci' : '';
  const t = previsione(b, 62);
  if (toccaA(g, s) === 0 && t && t.t < .42 && Math.abs(t.x - p.x) - 75 > R.corsa * p.T.corsa * t.t * .6 && Math.abs(t.x - p.x) < R.tuffo * p.T.tuffo) return 'colpisci';
  const a = previsione(b, quota(p));
  if (toccaA(g, s) === 2 && a && a.t < SALITA(p) + .16 && a.t > .2 && Math.abs(a.x - p.x) < 110) return 'salta';
  return presto && !(toccaA(g, s) === 2 && a && a.t > .1) ? 'colpisci' : '';
}

function passo(g, inpUmano, dt) {
  if (g.scenetta) { if ((g.scenetta.t -= dt) <= 0) g.scenetta = null; g.t = 0; }      // entrata e furia del boss: gli altri si piazzano, non si batte
  g.t += dt;
  const b = g.palla;
  for (const s of g.squadre) {
    const umano = s.livello === null, inp = { ...(umano ? inpUmano : g.scuola ? { x: 0, y: 0 } : computer(g, s)) };
    if (g.fase === 'battuta' && g.serve === s.i && (inp.colpisci || inp.salta) && g.t > .4) {
      if (g.lancio) { if (inp.colpisci) battiInSalto(g, s, inp); }
      else if (inp.salta) { g.lancio = { t: 0, x: s.g[s.batte].x - s.lato * 58 }; g.eventi.push({ tipo: 'lancio', x: b.x, y: 122 }); }
      else batti(g, s, umano ? barra(g) : s.piano.forza);
    }
    if (umano) {
      // al cambio di giocatore la leva già inclinata non trascina il nuovo dalla parte sbagliata
      if (s.prima !== s.attivo) { s.prima = s.attivo; s.cambio = .24; s.levaPrima = inp.x; }
      if (s.cambio > 0) { s.cambio -= dt; if (Math.abs(inp.x - s.levaPrima) > .5) s.cambio = 0; else if (s.g[s.attivo].y <= 0) inp.x = 0; }
    }
    s.g.forEach((p, n) => {
      if (g.scenetta && p.T.solo) return;
      const att = n === s.attivo && g.fase === 'gioco';
      let i = { x: 0, y: 0 };
      if (att) {
        i = inp;
        if (umano && g.aiuti && Math.abs(inp.x) < .15 && p.y <= 0) {   // aiuto: va piano verso la palla
          const c = nostra(g, s) ? previsione(b, toccaA(g, s) === 2 ? quota(p) : 108) : { x: s.lato * 80 };
          if (c && !(toccaA(g, s) === 0 && vaFuori(b)) && !(b.attacco && b.eta < (g.finte.length ? 9 : .12))) i = { ...inp, x: clamp((c.x + s.lato * 14 - p.x) / 60, -.85, .85) };
        } else if (umano && g.aiuti && p.y > 0 && Math.abs(inp.x) < .15 && nostra(g, s) && ritocca(b, p)) {
          const a = previsione(b, p.y + 160 + p.T.alto); if (a && Math.abs(a.x - p.x) < 170) i = { ...inp, x: clamp((a.x + s.lato * 20 - p.x) / 60, -.7, .7) };
        }
      } else if (g.fase !== 'punto') { const d = metaCompagno(g, s, p) - p.x; i.x = Math.abs(d) < 8 ? 0 : clamp(d / 50, -1, 1); }
      comanda(g, s, p, i, dt);
      aggiornaColpo(g, s, p, i, dt);
      p.x += p.vx * dt; p.passo += Math.abs(p.vx) * dt;
      p.x = s.lato * clamp(p.x * s.lato, 36, 900);
      if (p.y > 0) { 
        // in cima al salto si resta sospesi un attimo se la palla sta arrivando
        const att2 = p.sosp > 0 && Math.abs(p.vy) < 150 && ritocca(b, p) && nostra(g, s) && b.y > p.y + 150 && Math.abs(b.x - p.x) < 170;
        if (att2) p.sosp -= dt;
        p.vy -= (att2 ? .22 : 1) * (p.vy > 0 ? R.gravitaSalto : R.gravitaDiscesa) * dt; p.y += p.vy * dt; if (p.y <= 0) { p.y = 0; p.vy = 0; if (p.magia === 'muro') p.magia = null; g.eventi.push({ tipo: 'atterra', x: p.x, y: 0 }); } }
      if (p.posaT > 0 && (p.posaT -= dt) <= 0) p.posa = '';
    });
  }
  for (const f of g.finte) { f.vy -= R.gravitaPalla * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vx * dt / 40; }
  if (g.finte.some(f => f.y < R.palla)) { g.finte.filter(f => f.y < R.palla).forEach(f => g.eventi.push({ tipo: 'svanita', x: f.x, y: 30 })); g.finte = g.finte.filter(f => f.y >= R.palla); }
  if (g.fase === 'battuta' && g.lancio) {     // battuta in salto: lancio, rincorsa, salto
    const l = g.lancio, p = g.squadre[g.serve].g[g.squadre[g.serve].batte], C = R.battuta.contatto, prima = l.t; l.t += dt;
    const v0 = (325 - 122) / C + R.gravitaPalla * C / 2;
    b.y = 122 + v0 * l.t - R.gravitaPalla * l.t * l.t / 2; b.x = l.x + (p.lato * 672 - l.x) * Math.min(1, l.t / C); b.rot += dt * 5;
    if (l.t > .28) p.meta = p.lato * 690;
    if (prima < .5 && l.t >= .5) { p.vy = R.salto; p.y = 1; p.sosp = 0; g.eventi.push({ tipo: 'salto', x: p.x, y: 0 }); }
    if (l.t > C + .2) { avviaBattuta(g, g.squadre[g.serve]); b.vx = 0; b.vy = v0 - R.gravitaPalla * l.t; volo(g, { tipo: 'mancata', x: b.x, y: b.y }); }
    return;
  }
  if (g.fase === 'battuta') { const S = g.squadre[g.serve], p = S.g[S.batte]; b.x = p.x - p.lato * 58; b.y = 122; return; }
  if (g.fase === 'attesa') return;
  // palla
  if (b.cometa === 1) {
    b.cometaT += dt; b.eta += dt; b.y += b.vy * dt; b.x += b.vx * dt;
    if (b.cometaT < R.cometa.sale) return;
    Object.assign(b, { cometa: 2, x: b.mira, y: R.cometa.quota, vx: Math.sign(b.mira) * 30, vy: -R.cometa.scende, fuoco: true });
    volo(g, { tipo: 'picchiata', x: b.x, y: b.y }); return;
  }
  if (g.onda) {                               // la scossa: chi è a terra quando passa resta fermo un attimo
    const o = g.onda, L = o.sq ? 1 : -1, prima = o.x; o.x += R.scossa.corre * dt;
    for (const p of g.squadre[o.sq].g) if (p.x * L >= prima && p.x * L < o.x && p.y < 25) { if (p.T.salda) { g.eventi.push({ tipo: 'salda', x: p.x, y: 0, p }); continue; } p.stordito = R.scossa.dura; p.colpo = 0; p.tuffo = 0; p.vy = 0; p.y = 0; g.eventi.push({ tipo: 'stordito', x: p.x, y: 0, p }); }
    if (o.x > 950) g.onda = null;
  }
  if (g.lingua) {                             // la lingua raggiunge la palla, poi la tira a sé
    const l = g.lingua, p = l.p, i = ideale(p); l.t += dt;
    const u = clamp((l.t - .1) / .16, 0, 1); b.x = l.x + (i.x - l.x) * u; b.y = l.y + (i.y - l.y) * u; b.vx = b.vy = 0; b.attacco = false; b.rot += dt * 9;
    if (u >= 1 || g.fase !== 'gioco') { g.lingua = null; if (g.fase === 'gioco') { p.magia = 'scatto'; colpisci(g, p, 1, { x: 0, y: 0, auto: true }); } }
    return;
  }
  if (g.clone) {
    const c = g.clone; c.t += dt;
    if (c.fatto) { if (c.t > c.fatto) g.clone = null; }
    else if (g.fase !== 'gioco' || b.sq !== c.sq && c.t > 2 || c.t > 3) g.clone = null;
    else if (b.vy < 0 && b.y < 112 && Math.abs(b.x - c.x) < 90) {
      const L = c.p.lato; g.tocchiScambio++;
      Object.assign(b, { sq: c.sq, tocchi: toccaA(g, g.squadre[c.sq]) + 1, ultimo: null, attacco: false, fuoco: false, potente: false, cometa: 0 });
      lancia(b, L * 130, 105, 500); c.fatto = c.t + .35; volo(g, { tipo: 'tocco', x: b.x, y: b.y, p: c.p, q: 1, clone: true });
    } else if (b.y < R.palla + 4) g.clone = null;
  }
  const px = b.x; b.eta += dt;
  b.vy -= R.gravitaPalla * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.vx * dt / 40;
  if (g.fase === 'gioco') {
    if (b.attacco) for (const p of g.squadre[1 - b.sq].g) {      // muro
      if (p.y < 40 || Math.abs(p.x) > 135 || b.x * -p.lato > 30) continue;       // si mura sulla rete, non nel campo di chi tira
      if (Math.hypot(b.x - (p.x - p.lato * 34), b.y - (p.y + 158)) < (p.magia === 'muro' ? R.murone : 66) * p.T.muro) { mura(g, p); break; }
    }
    // la palla non attraversa chi difende: se non la tocca in tempo gli rimbalza addosso e schizza via
    if (b.sq >= 0 && !g.scuola && !(g.clone && !g.clone.fatto) && Math.abs(b.vx) > 420 && !b.cometa) for (const p of g.squadre[1 - b.sq].g) {
      if (p.magia || p.lato * b.vx < 0 || Math.abs(b.x - p.x) > 30 || b.y < p.y + 8 || b.y > p.y + (p.tuffo ? 70 : 168)) continue;
      const S = g.squadre[p.sq], difende = nostra(g, S) && ritocca(b, p);
      if (p.y > 40 && Math.abs(p.x) < 150) { if (!b.attacco) continue; mura(g, p, true); }
      else if (difende && p.colpo > 0 && (S.livello === null || Math.random() < R.livelli[S.livello].tiene + p.T.ric - (b.potente || 0) * 2)) colpisci(g, p, qualita(p, b, S.livello === null ? gradino(g).anticipo : .12), S.livello === null ? inpUmano : { x: 0, y: 0 });        // ha premuto: la riceve, anche se gli arriva alta
      else if (difende && S.livello === null && g.aiuti && p === S.g[S.attivo] && !b.fuoco && b.potente !== R.battuta.difficoltaForte) colpisci(g, p, .42, { ...inpUmano, auto: true });
      else addosso(g, p);      // chi salta a rete la smorza col corpo
      break;
    }
    if (px * b.x <= 0 && px !== b.x && b.y < R.rete + 8) {
      b.x = Math.sign(px || -b.vx) * R.palla; b.vx *= -.18; b.vy = Math.min(b.vy, 60); b.attacco = b.fuoco = false; volo(g, { tipo: 'rete', x: 0, y: b.y });
    }
  }
  if (b.y < R.palla) {
    b.y = R.palla;
    if (g.fase === 'gioco') {
      const fuori = Math.abs(b.x) > R.campo + 12;
      punto(g, fuori ? 1 - b.sq : b.x < 0 ? 1 : 0, fuori && !b.deviata ? 'fuori' : 'terra');
    }
    b.vy = Math.abs(b.vy) * .5; b.vx *= .6;
  }
  if (g.fase === 'punto' && !g.scuola && g.t > 1.25 && g.vincitore === null) { g.squadre.forEach(s => s.g.forEach(p => p.posa = '')); preparaBattuta(g); g.eventi.push({ tipo: 'battuta' }); }
}

function avviaBattuta(g, s) {
  const p = s.g[s.batte]; g.fase = 'gioco'; g.t = 0; g.lancio = null; p.posa = 'schiaccia'; p.posaT = .3;
  Object.assign(g.palla, { sq: s.i, tocchi: 3, ultimo: p, potente: false });
}
function inRete(b, h) { const t = Math.abs(b.x) / 1250; b.vx = -b.x / t; b.vy = (h - b.y + R.gravitaPalla * t * t / 2) / t; }

// Presto = lunga e fuori, tardi = in rete. Mirare lungo dà punti più facili ma meno margine.
function battiInSalto(g, s, inp) {
  const b = g.palla, B = R.battuta, e = g.lancio.t - B.contatto, lunga = inp.y > .45;
  if (g.lancio.t < .5) return;
  const T = s.g[s.batte].T, margine = (lunga ? B.lunga : B.buona) * T.batt, perfetta = Math.abs(e) <= B.perfetta * T.batt, veloce = T.batt > 1.3 ? 1.08 : 1, d = lunga ? 670 : inp.y < -.45 ? 320 : 560;
  avviaBattuta(g, s);
  const ev = { tipo: 'servizio', salto: true, x: b.x, y: b.y, buona: perfetta, scarto: e, lunga, esito: e < -margine ? 'fuori' : e > margine ? 'rete' : perfetta ? 'perfetta' : 'buona' };
  if (e < -margine) { b.vx = 0; tira(b, -s.lato * (830 + Math.random() * 70), B.media); }
  else if (e > margine) inRete(b, 175);
  else { b.potente = perfetta ? B.difficoltaForte : B.difficoltaMedia; tira(b, -s.lato * (d + (perfetta ? 0 : gauss() * 70)), (perfetta ? B.forte : B.media) * veloce); }
  volo(g, ev);
}

function batti(g, s, f) {
  const b = g.palla, Z = s.livello === null ? zone(g) : { giallo: [.74, .84], fuori: .87 }, buona = f >= Z.giallo[0] && f <= Z.giallo[1];
  avviaBattuta(g, s); b.y = 175;
  if (f < CORTA) { inRete(b, 150); volo(g, { tipo: 'servizio', x: b.x, y: b.y, esito: 'rete' }); return; }
  const d = f > Z.fuori ? 800 + Math.random() * 60 : 170 + f * 560;
  lancia(b, -s.lato * d, 0, buona ? 335 : 470);
  volo(g, { tipo: 'servizio', x: b.x, y: b.y, buona, esito: f > Z.fuori ? 'fuori' : buona ? 'perfetta' : 'debole' });
}

function addosso(g, p) {
  const b = g.palla, L = p.lato, v = Math.min(1, Math.abs(b.vx) / 1300), ev = { tipo: 'addosso', x: b.x, y: b.y, p };
  g.tocchiScambio++;
  Object.assign(b, { sq: p.sq, tocchi: 1, ultimo: p, attacco: false, fuoco: false, potente: false, vx: L * (230 + 420 * v + Math.random() * 160), vy: 130 + Math.random() * 190, deviata: true });
  p.posa = 'colpito'; p.posaT = .4; p.colpo = 0; p.tenuto = false; p.attesa = .3; if (!p.tuffo && !p.T.salda) p.vx = L * 260 * v;
  volo(g, ev);
}

function mura(g, p, corpo) {
  const b = g.palla, s = g.squadre[p.sq], L = p.lato, grande = p.magia === 'muro', sfonda = !grande && !corpo && b.fuoco && Math.random() < .7, pieno = grande || !corpo && Math.random() < clamp(.68 * p.T.muro, .3, .92);
  if (sfonda) { b.vx *= .8; b.attacco = false; volo(g, { tipo: 'sfonda', x: b.x, y: b.y }); return; }
  g.tocchiScambio++;
  b.fuoco = false; b.attacco = false; b.sq = s.i; b.ultimo = null;
  if (pieno) { b.tocchi = 3; b.x = -L * 12; b.vx = -L * (130 + Math.random() * 270); b.vy = -130; b.potente = .12; if (grande) { b.vx = -L * (700 + Math.random() * 700); b.vy = -520; b.potente = R.battuta.difficoltaForte; } p.magia = null; s.stat.muri++; if (!grande) s.energia = Math.min(2, s.energia + .5); }
  else { b.tocchi = 0; b.x = L * 14; lancia(b, L * (200 + Math.random() * 300), 105, 440); }
  p.posa = 'muro'; p.posaT = .3; p.contatto = { x: b.x - (p.x - L * 34), y: b.y - (p.y + 158), t: 0, muro: true };
  volo(g, { tipo: pieno ? 'muro' : 'smorzata', x: b.x, y: b.y, p });
}
if (typeof module !== 'undefined') module.exports = { aiuto, zone, difficolta, mossa, EROI, TIPI, MOSSE, POTERI, tratti, R, nuovaPartita, passo, barra, consiglio, computer };
