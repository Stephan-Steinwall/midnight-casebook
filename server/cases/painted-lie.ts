import type { Case } from '../types.ts'
import { beside, keyed } from './util.ts'

export default {
  id: 'painted-lie', title: 'The Painted Lie', place: 'Montmartre, Paris', year: 1908, crime: 'Theft', level: 2, mins: '12 to 18',
  blurb: 'The most admired painting in Paris is a forgery that is still wet. The doors were watched, so where did the real one go?',
  pal: { bg: '#3f2a5c', deep: '#281a3d', wall: '#c9b6a0', wall2: '#d4c3ae', floor: '#8a5f3f', accent: '#c4401f', light: '#ffd7e2' },
  suspects: [
    { name: 'Colette', role: 'Owns the gallery', look: { skin: '#f0c6b4', hair: '#5a1f1a', coat: '#1f3f4a', cut: 'bun', extra: ['band'] }, says: 'The insurance? It would not cover the frame. If that picture is gone, so am I.', note: 'She counted every visitor in and out. Nobody left with a parcel.' },
    { name: 'Luc', role: 'A painter down on his luck', look: { skin: '#e6b49c', hair: '#2a1a14', coat: '#4a5a7a', cut: 'beret', extra: ['beard'] }, says: 'Could I have painted that copy? I am insulted. Mine would have been better.', note: 'He paints only in water-colour. Oil paint brings his hands out in a rash.' },
    { name: 'Inès', role: 'Restores old pictures', look: { skin: '#c98d6b', hair: '#1a1014', coat: '#7a7f52', cut: 'bob', extra: ['stain'] }, says: 'I cleaned the frame on Tuesday evening. It was the real one then, I would swear to it.', note: 'She smells of **oil of lavender**, which restorers use to thin their paint.' },
    { name: 'The Baron', role: 'Collects everything', look: { skin: '#f3cdb8', hair: '#b9b2ac', coat: '#3a1f2a', cut: 'tophat', extra: ['monocle', 'moustache'] }, says: 'I offered forty thousand francs, and she laughed. I do not steal, my friends. I wait.', note: 'Terribly short-sighted. He admired the fire bucket for some time.' },
  ],
  steps: [
    { t: 'story', title: 'Opening night', lines: ['The Blue Lady hangs in a circle of admirers. Then a small boy leans in, touches her cheek, and holds up a **blue finger**.', '“It is wet,” he says.', 'Colette has locked the doors. “This painting is two hundred years old,” she whispers. “It cannot be wet. And nothing has left this building since Tuesday. I would stake my life on it. I *have* staked my gallery on it.”'] },
    { t: 'scene', title: 'The long gallery', lead: 'Five pictures hung on this wall. They have been taken down and stacked for safety.', back: 'gallery',
      decor: [['painting', 60, 90, 1.1], ['painting', 620, 82, 1.25], ['door', 850, 134, 1], ['bench', 270, 480, 1], ['table', 40, 390, 0.9]],
      items: [
        ['painting', 330, 60, 1.6, 'The Blue Lady', 'A superb copy, still soft. Oil paint this wet is **two or three days old**. It smells of turpentine and something sweeter.'],
        ['rag', 80, 362, 1, 'A paint rag', 'Blue paint, and a strong smell of **lavender**.'],
        ['letter', 190, 366, 0.9, 'A torn letter', '“Half now, half on delivery. Send it out on the **last day**, when all the pictures go back to their lenders. Nobody will look twice at one more crate.”'],
        ['crate', 800, 440, 1.2, 'The packing crates', 'Labelled and ready for the end of the show. Every one is empty. You check twice.'],
        ['lock', 856, 280, 1, 'The street door', 'Two policemen have stood outside since Tuesday, because of the Baron’s offer. Nothing bigger than an umbrella has gone past them.'],
        ['sheet', 560, 400, 1, 'The catalogue', 'It lists five paintings on this wall. Somebody has drawn a tiny pencil cross beside **the second one from the left**.']],
      done: ['A copy, a buyer and a plan', 'The real picture has not been delivered yet. So where is it?'] },
    { t: 'order', title: 'Five nails, five pictures', lead: 'Put the pictures back on the wall in their proper order, from left to right.', unit: 'Nail', answer: ['The Harbour', 'The Orchard', 'The Blue Lady', 'The Storm', 'The Nun'],
      clues: [
        ['The Blue Lady had the place of honour, in the middle.', (p) => p['The Blue Lady'] === 3],
        ['The Nun hung at the far right, where it is dark.', (p) => p['The Nun'] === 5],
        ['The Storm hung right beside The Nun, to frighten her.', (p) => beside(p['The Storm'], p['The Nun'])],
        ['The Harbour was not next to The Blue Lady.', (p) => !beside(p['The Harbour'], p['The Blue Lady'])]],
      done: ['The wall, as it was', 'Somebody took a great interest in the second picture.'], note: 'The wall: The Harbour, **The Orchard**, The Blue Lady, The Storm, The Nun.' },
    { t: 'talk', title: 'Question the company', lead: 'Champagne loosens tongues.' },
    { t: 'liar', title: 'Tuesday night', lead: 'Someone was alone with the Blue Lady for an hour. Each of them has an opinion, and **only one of them is lying**.', ask: 'Who was alone in the gallery on Tuesday night?', truths: 3, answer: 'Inès',
      statements: [['Colette', 'It was Inès or Luc.', (c) => c === 'Inès' || c === 'Luc'], ['Luc', 'It was not me.', (c) => c !== 'Luc'], ['Inès', 'It was Luc.', (c) => c === 'Luc'], ['The Baron', 'It was neither Colette nor Luc.', (c) => c !== 'Colette' && c !== 'Luc']],
      done: ['Inès puts down her glass', '“Very well, I was here. I was cleaning a frame. That is my job.”'], note: 'Inès was alone with the painting on **Tuesday night**, and lied about it.' },
    { t: 'cipher', title: 'The pencil marks', lead: 'On the back of the forged canvas are some angular marks, for a buyer who would need to know where to look.', mode: 'pigpen', key: keyed('MONET'), text: 'SHE NEVER LEFT THE ROOM',
      done: ['“She never left the room”', 'The Blue Lady is still here. She has been here the whole time.'], note: 'The message for the buyer: **“She never left the room.”**' },
    { t: 'riddle', title: 'Where is the Blue Lady?', lead: 'A second note, tucked into the frame, in the same hand.', verse: ['My trees have never felt the rain.', 'My apples nobody will eat.', 'I hang beside an honoured dame,', 'And now she hides behind my feet.'], label: 'The real painting is behind', accept: ['ORCHARD'], near: [[/HARBOU?R|STORM|NUN/, 'There are no trees in that one.'], [/BLUE|LADY/, 'Not behind herself. Which picture hung beside her?']],
      tip: 'Which of the five pictures would have trees in it?', done: ['Two canvases in one frame', 'You ease the back off The Orchard. A second canvas slides out, and the Blue Lady looks up at you as if you were late.'] },
    { t: 'accuse', title: 'The accusation', lead: 'Colette refills nobody’s glass.', tip: 'Follow your nose.',
      qs: [
        { q: 'Who made the switch?', opts: ['Colette', 'Luc', 'Inès', 'The Baron'], a: 2, why: 'Lavender oil on the rag, and she was alone with the picture on Tuesday. Luc cannot even touch oil paint.' },
        { q: 'How was the real one going to leave?', opts: ['Rolled inside an umbrella', 'Through the skylight', 'With the lenders’ pictures on the last day', 'It was already gone'], a: 2, why: '“Nobody will look twice at one more crate.”' },
        { q: 'What gave the forgery away?', opts: ['The signature', 'The paint was still wet', 'The frame was new', 'The Baron recognised it'], a: 1, why: 'A two-hundred-year-old painting does not turn a small boy’s finger blue.' }],
      done: ['Inès shrugs', '“For ten years I have made other people’s pictures beautiful,” she says. “I only wanted to see if anyone would notice one of mine.” She looks at the small boy. “One person did.”'] },
  ],
  ending: ['The Blue Lady went back on her nail that night. The copy hangs in Colette’s office, labelled honestly: “After the Blue Lady, by Inès Picard, still slightly wet.”', 'The Baron has offered forty thousand francs for it.'],
} satisfies Case as Case
