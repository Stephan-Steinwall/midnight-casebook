import type { Case } from '../types.ts'

export default {
  id: 'vanishing-violin', title: 'The Vanishing Violin', place: 'Vienna', year: 1905, crime: 'Theft', level: 1, mins: '10 to 15',
  blurb: 'Ten minutes before the concert, the most famous violin in Vienna is gone. A good first case.',
  pal: { bg: '#5b1a4a', deep: '#3a0f30', wall: '#c98fa0', wall2: '#d6a2b1', floor: '#7a4a3a', accent: '#1d6b8f', light: '#ffe0ea' },
  suspects: [
    { name: 'Klara', role: 'The soloist', look: { skin: '#f3cdb8', hair: '#3d1c1c', coat: '#a32a4a', cut: 'long', extra: ['flower'] }, says: 'My Stradivarius! It is like losing a child. No, I cannot play on another. Send everyone home. Send the *expert* home.', note: 'She has mentioned the expert four times. Nobody else has mentioned him at all.' },
    { name: 'Maestro Rossi', role: 'The conductor', look: { skin: '#e6b49c', hair: '#d8d2cc', coat: '#17151c', cut: 'wild', extra: ['moustache'] }, says: 'Eight hundred people! I waved my arms for twenty minutes, to give you time! I have a *cramp!*', note: 'He conducted the entire overture, twice, to fill the time.' },
    { name: 'Stefan', role: 'Second violin', look: { skin: '#f0c6b4', hair: '#a5562a', coat: '#22242e', cut: 'wave' }, says: 'All right, I left my chair. There’s a girl who sits in the balcony. Please don’t tell the Maestro.', note: 'He dropped his opera glasses, and very nearly hit a duchess.' },
    { name: 'Frau Holt', role: 'Looks after the coats', look: { skin: '#eec0a8', hair: '#8c8790', coat: '#4a5a4a', cut: 'bonnet' }, says: 'Music? It all sounds like cats to me, dear. But I never forget a coat, or a face.', note: 'She cannot read a note of music. She remembers that the soloist left a **small brown bag** with her.' },
  ],
  steps: [
    { t: 'story', title: 'Ten minutes to eight', lines: ['A scream comes from the dressing room. The audience thinks it is a soprano warming up.', 'Klara Wieden stands over an open violin case. It is lined with blue velvet, and it is empty.', '“Two hundred and ten years old,” says the manager faintly. “It has never been out of her sight.” He mops his forehead. “And tonight, of all nights, with **Professor Amsel** in the front row. He knows more about violins than any man alive.”'] },
    { t: 'scene', title: 'The dressing room', lead: 'Roses, mirrors, and a smell of rosin.', back: 'room',
      decor: [['window', 60, 70, 1], ['table', 330, 390, 1.2], ['mirror', 420, 180, 1.4], ['door', 850, 130, 1]],
      items: [
        ['violin', 370, 336, 1.1, 'The violin case', 'Empty. The velvet is worn to the shape of a violin, but **the dust in it is years old**.'],
        ['letter', 560, 362, 1, 'A visiting card', '“I look forward so much to **examining your Stradivarius** after the concert. Prof. Amsel.”'],
        ['window', 60, 70, 1, 'The window', 'Painted shut. Nobody has opened it since the last Emperor.'],
        ['lock', 858, 268, 1, 'The door', 'The key was in Klara’s own pocket, and the lock has not been forced.'],
        ['plant', 700, 330, 1.1, 'The roses', 'From an admirer. Behind them, on the wall, is a row of numbered lockers.'],
        ['ticket', 200, 520, 1.2, 'A cloakroom ticket', 'Torn in half. Somebody left something downstairs, and did not want to be asked about it.']],
      done: ['A very tidy theft', 'No broken lock, no open window. The thief had a key.'] },
    { t: 'talk', title: 'Question the company', lead: 'Keep your voice down. There is an audience.' },
    { t: 'grid', title: 'During the overture', lead: 'Four people, four places. Who was near the dressing room?', cols: ['On stage', 'Cloakroom', 'Balcony', 'Dressing corridor'], answer: { Klara: 'Dressing corridor', 'Maestro Rossi': 'On stage', Stefan: 'Balcony', 'Frau Holt': 'Cloakroom' },
      clues: [
        ['Eight hundred people watched the Maestro conduct.', (p) => p['Maestro Rossi'] === 'On stage'],
        ['A man dropped his opera glasses from the balcony.', (p) => p.Stefan === 'Balcony' || p['Maestro Rossi'] === 'Balcony'],
        ['The person in the cloakroom cannot read music.', (p) => p['Frau Holt'] === 'Cloakroom']],
      done: ['Only one person was up here', 'And it was her own dressing room.'], note: 'During the overture **only Klara** was near the dressing room.' },
    { t: 'code', title: 'Klara’s locker', lead: 'Three number wheels, and a musician’s memory.', answer: '854',
      cards: [['On the door: “**The strings of my violin, the lines of the stave, and the notes in an octave.**”'], ['Inside her sheet music: “Remember! Octave first. Strings last.”']],
      tip: 'A violin has four strings.', done: ['The locker clicks', 'Inside is a very old pawnbroker’s receipt. “**One violin, Cremona, sold outright. 1901.**” It is signed by Klara Wieden.'], note: 'Klara **sold** the real Stradivarius in **1901**.' },
    { t: 'cipher', title: 'A tune nobody knows', lead: 'On her music stand is a scrap of tune in her own hand. It sounds dreadful. Perhaps it was never meant to be played.', mode: 'notes', key: '', text: 'BAGGAGE',
      done: ['“Baggage”', 'It was a reminder for herself. Frau Holt lifts a small brown bag on to the counter. Inside, wrapped in a shawl, is a violin. It is a nice one. **It is about four years old.**'], note: 'The missing violin was in Klara’s **baggage** in the cloakroom. It is a modern copy.' },
    { t: 'accuse', title: 'The accusation', lead: 'The orchestra has started the overture for a third time.', tip: 'Who was afraid of Professor Amsel?',
      qs: [
        { q: 'Who took the violin?', opts: ['Klara', 'Maestro Rossi', 'Stefan', 'Frau Holt'], a: 0, why: 'She was the only one in the corridor, she had the only key, and it was in her own bag.' },
        { q: 'What had happened to the real Stradivarius?', opts: ['It was stolen tonight', 'It was in the balcony', 'She sold it in 1901', 'It was broken on tour'], a: 2, why: 'The pawnbroker’s receipt in her locker.' },
        { q: 'Why make it vanish tonight?', opts: ['For the newspapers', 'To avoid playing', 'To spite the Maestro', 'The expert would see it was a copy'], a: 3, why: 'Professor Amsel was going to examine it after the concert.' }],
      done: ['Klara laughs, and then she doesn’t', '“My mother was ill,” she says. “The doctors wanted money. For four years I have played on a copy, and every newspaper wrote about the *voice of the Stradivarius.*”'] },
  ],
  ending: ['Professor Amsel asked to hear it anyway. She played for an hour. When she had finished, nobody in the hall could remember what they had been angry about.', '“That,” said the Professor, “was never the violin.”'],
} satisfies Case as Case
