// PILOTI: chi si può scegliere. vel, acc, man, peso: 1 = nella media. barre: velocità, ripresa, tenuta, peso
const PILOTI = [
  { id: 'ninja', nome: ['Ninja', 'Ninja'], detto: ['Good at everything', 'Bravo in tutto'], tinta: '#e0262c', vel: 1, acc: 1, man: 1, peso: 1, barre: [3, 3, 3, 2] },
  { id: 'volpe', nome: ['Fox', 'Volpe'], detto: ['Quick off the line', 'Riparte subito'], tinta: '#f58a12', vel: .987, acc: 1.35, man: 1.05, peso: .8, barre: [2, 5, 4, 1] },
  { id: 'gorilla', nome: ['Gorilla', 'Gorilla'], detto: ['Top speed, slow to restart', 'Il più veloce, riparte piano'], tinta: '#1d8a4d', vel: 1.018, acc: .75, man: .95, peso: 1.9, barre: [5, 1, 2, 5] },
  { id: 'panda', nome: ['Panda', 'Panda'], detto: ['Heavy: pushes rivals aside', 'Pesante: sposta gli altri'], tinta: '#f4f1ec', vel: 1.007, acc: .9, man: 1, peso: 1.6, barre: [4, 2, 3, 4] },
  { id: 'coniglio', nome: ['Rabbit', 'Coniglio'], detto: ['The quickest to restart', 'Il più rapido a ripartire'], tinta: '#19b5b5', vel: .985, acc: 1.45, man: 1.03, peso: .75, barre: [2, 5, 3, 1] },
  { id: 'gatto', nome: ['Cat', 'Gatto'], detto: ['Turns on a dime', 'Gira come nessuno'], tinta: '#f5b81a', vel: .994, acc: 1.1, man: 1.12, peso: .8, barre: [2, 4, 5, 1] },
  { id: 'rana', nome: ['Frog', 'Rana'], detto: ['Light and nimble', 'Leggera e agile'], tinta: '#8fd61f', vel: .99, acc: 1.25, man: 1.08, peso: .75, barre: [2, 4, 4, 1] },
  { id: 'blu', nome: ['Blue Ninja', 'Ninja blu'], detto: ['Fast and precise', 'Veloce e preciso'], tinta: '#2c56e8', vel: 1.004, acc: 1, man: 1.02, peso: .9, barre: [4, 3, 3, 2] },
  { id: 'runa', nome: ['Runa', 'Runa'], detto: ['Steady under pressure', 'Salda, non si smuove'], tinta: '#a9622b', vel: 1.004, acc: .95, man: 1, peso: 1.35, barre: [3, 3, 3, 4] },
  { id: 'neve', nome: ['Neve', 'Neve'], detto: ['Smooth in the bends', 'Morbida in curva'], tinta: '#9cc9f2', vel: .996, acc: 1.12, man: 1.08, peso: .9, barre: [3, 4, 4, 2] },
  { id: 'brace', nome: ['Brace', 'Brace'], detto: ['Fiery pace, lighter kart', 'Passo di fuoco, kart leggero'], tinta: '#ff6b2b', vel: 1.01, acc: 1, man: .98, peso: .85, barre: [4, 3, 2, 2] },
  { id: 'oni', nome: ['Oni', 'Oni'], detto: ['The heaviest of all', 'Il più pesante di tutti'], tinta: '#7a3fc0', vel: 1.02, acc: .7, man: .93, peso: 2.1, barre: [5, 1, 1, 5] },
];
