import type { Case } from '../types.ts'
import { beside, square } from './util.ts'

export default {
  id: 'hotel-adler', title: 'Snowbound at the Adler', place: 'The Swiss Alps', year: 1934, crime: 'Murder', level: 2, mins: '15 to 20',
  blurb: 'A professor is found stabbed on a snowy terrace. There is no weapon, and the only wet boots belong to someone with a perfect alibi.',
  pal: { bg: '#2b3a63', deep: '#1a2544', wall: '#7a4a34', wall2: '#8c5a41', floor: '#5a3526', accent: '#c93a4e', light: '#dff0ff' },
  suspects: [
    { name: 'Countess Zolnay', role: 'Travels with nine trunks', look: { skin: '#f0c6b4', hair: '#2a1a24', coat: '#5a2d58', cut: 'bun', extra: ['band'] }, says: 'The Professor asked me whether my title was genuine. In front of the waiter! Naturally it is not.', note: 'Her diamonds are glass, and she cheerfully admits it.' },
    { name: 'Dr Weiss', role: 'On a walking holiday', look: { skin: '#e6b49c', hair: '#c9c2bb', coat: '#3f4a3a', cut: 'bald', extra: ['glasses', 'beard'] }, says: 'One wound, deep and narrow. And very strange: the edges are **wet**. I have never seen that before.', note: 'He examined the body, and told you everything without being asked.' },
    { name: 'Peggy Lane', role: 'An American skier', look: { skin: '#f3cdb8', hair: '#d9a441', coat: '#b8323a', cut: 'bob' }, says: 'My boots? I left them outside my door at nine to be cleaned, same as everybody. I danced till midnight. Ask the band!', note: 'Twenty people watched her dance until midnight.' },
    { name: 'Herr Kessler', role: 'Owns the hotel', look: { skin: '#eec0a8', hair: '#4a3328', coat: '#2a2f45', cut: 'short', extra: ['moustache'] }, says: 'This house has been in my family for eighty years. I know every stair and every key.', note: 'He took you to the wrong door twice when showing you round “his family’s” hotel.' },
    { name: 'M. Duval', role: 'The chef', look: { skin: '#e9bba2', hair: '#1f1512', coat: '#e9e6e0', cut: 'chef', extra: ['moustache'] }, says: 'Count my knives, please! Everybody looks at the chef when somebody is stabbed. It is a prejudice.', note: 'Every knife in his kitchen is there, and dry.' },
  ],
  steps: [
    { t: 'story', title: 'The pass is closed', lines: ['The telephone wires came down at six. The road went at seven. By midnight there is a body on the terrace.', '“Professor Brandt,” says Herr Kessler, holding a lamp. “A historian. He came every winter. Such a curious man.”', 'The Professor lies on his face below a row of icicles. The snow around him is smooth. No footprints at all, and nothing that could have made such a wound.', '“Nobody can leave,” says Dr Weiss. “And nobody could have arrived.”'] },
    { t: 'scene', title: 'The terrace room', lead: 'French windows, a good fire, and a door to the terrace stairs.', back: 'room',
      decor: [['shelf', 0, 50, 1], ['window', 330, 90, 1.3], ['table', 580, 390, 0.9], ['door', 858, 130, 1]],
      items: [
        ['icicles', 356, 60, 1.05, 'The icicles', 'A perfect row along the gutter, each as long as your arm and sharp as glass. **One is missing** from the middle.'],
        ['prints', 380, 480, 1, 'Smooth snow', 'He fell before the snow stopped, and it filled every footprint. There are exactly **two inches** lying on his back.'],
        ['fire', 140, 300, 1, 'The fire', 'Banked high at eleven o’clock, says the maid, though nobody asked for it. On the hearth is a small puddle, and no ice.'],
        ['book', 610, 346, 1, 'The Professor’s book', '“Great Hotels of the Alps, 1910”. A page has been torn out. The chapter heading remains: **The Adler and the Kessler family.**'],
        ['key', 868, 280, 1, 'The terrace door', 'It was locked again afterwards. Only a **house key** opens it, and guests are not given one.'],
        ['letter', 740, 362, 1, 'A telegram form', 'Written by the Professor at nine, but the wires were down so it was never sent. It is in number code.'],
        ['boots', 640, 520, 1, 'The boot rack', 'Every guest’s boots stand in a row in the corridor to be cleaned. All are dry except **pair number 4**.']],
      done: ['A weapon that is not there', 'You look at the gap in the icicles, then at the puddle on the hearth.'] },
    { t: 'time', title: 'Two inches of snow', lead: 'The snow that covers him is a clock. When did the Professor fall?', start: 0, answer: 655,
      cards: [['The porter’s diary: “Snow stopped at a quarter to twelve.”', 'There are two inches of snow on the Professor.'], ['The weather glass in the hall: snow fell tonight at one inch every twenty-five minutes.']],
      done: ['Five to eleven', 'He died at **10:55**, with the band playing in the ballroom.'], note: 'The Professor died at **10:55**.' },
    { t: 'order', title: 'Five pairs of boots', lead: 'Pair 4 is wet. Whose is it?', unit: 'Pair', answer: ['Duval', 'Zolnay', 'Weiss', 'Lane', 'Kessler'],
      clues: [
        ['Kessler’s boots are at the far right.', (p) => p.Kessler === 5],
        ['Zolnay’s stand between Duval’s and Weiss’s, touching both.', (p) => beside(p.Zolnay, p.Duval) && beside(p.Zolnay, p.Weiss)],
        ['Weiss’s are not at either end.', (p) => ![1, 5].includes(p.Weiss)],
        ['Lane’s are right next to Kessler’s.', (p) => beside(p.Lane, p.Kessler)]],
      done: ['Peggy Lane’s boots', 'But half the hotel was watching her dance.'], note: 'The wet boots, pair 4, belong to **Peggy Lane**.' },
    { t: 'talk', title: 'Question the guests', lead: 'Nobody is going anywhere until the plough comes.' },
    { t: 'grid', title: 'At five to eleven', lead: 'Five people, five places.', cols: ['Ballroom', 'Kitchen', 'Library', 'Bar', 'Terrace stairs'], answer: { 'Countess Zolnay': 'Bar', 'Dr Weiss': 'Library', 'Peggy Lane': 'Ballroom', 'Herr Kessler': 'Terrace stairs', 'M. Duval': 'Kitchen' },
      clues: [
        ['Peggy and the Countess were each seen by a crowd. Only the ballroom and the bar were crowded.', (p) => ['Ballroom', 'Bar'].includes(p['Peggy Lane']) && ['Ballroom', 'Bar'].includes(p['Countess Zolnay'])],
        ['The Countess cannot bear dance music.', (p) => p['Countess Zolnay'] !== 'Ballroom'],
        ['Duval did not leave his ovens all evening.', (p) => p['M. Duval'] === 'Kitchen'],
        ['Whoever was on the terrace stairs had a house key. Dr Weiss has none.', (p) => p['Dr Weiss'] !== 'Terrace stairs']],
      done: ['One place left', 'So somebody else put on Peggy’s boots, and left them on the rack for you to find.'], note: 'At 10:55 **Peggy was dancing**. Herr Kessler was on the terrace stairs.' },
    { t: 'cipher', title: 'The telegram', lead: 'The Professor meant to send this to the police in Zurich.', mode: 'square', key: square('ALPS'), text: 'THE REAL OWNER IS DEAD',
      done: ['“The real owner is dead”', 'So who has been running the Adler? The missing page had a photograph of the Kessler family. You can guess whose face was not in it.'], note: 'The Professor’s telegram: **“The real owner is dead.”**' },
    { t: 'accuse', title: 'The accusation', lead: 'Everyone is in the ballroom. The band has stopped.', tip: 'Who had a key, and who had something to lose from a history book?',
      qs: [
        { q: 'Who murdered Professor Brandt?', opts: ['Countess Zolnay', 'Dr Weiss', 'Peggy Lane', 'Herr Kessler', 'M. Duval'], a: 3, why: 'He was on the terrace stairs with a house key, in a hotel he hardly knows his way around.' },
        { q: 'What was the weapon?', opts: ['A kitchen knife', 'An icicle', 'A ski pole', 'A letter opener'], a: 1, why: 'A wet wound, a gap in the row, and a puddle in front of a freshly banked fire.' },
        { q: 'Why were Peggy’s boots wet?', opts: ['She was an accomplice', 'She went out for air', 'The murderer borrowed them', 'The maid washed them'], a: 2, why: 'She was dancing in front of twenty people. Her boots had been outside her door since nine.' },
        { q: 'Why was the Professor killed?', opts: ['He knew the hotel’s owner was an impostor', 'He insulted the Countess', 'He would not pay his bill', 'He stole a recipe'], a: 0, why: 'The torn page and the telegram: the real Kessler was dead.' }],
      done: ['The man who is not Kessler', '“Eleven winters,” he says. “I ran it better than they ever did.” Outside, very faintly, you can hear the snow plough.'] },
  ],
  ending: ['He had been the real Kessler’s porter. When the old man died alone one winter, he simply put on his jacket and opened the doors in spring.', 'Duval makes breakfast for everybody. Peggy asks, politely, for new boots.'],
} satisfies Case as Case

