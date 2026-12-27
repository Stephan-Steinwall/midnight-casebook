import type { Case } from '../types.ts'
import { beside } from './util.ts'

export default {
  id: 'jam-scandal', title: 'The Great Jam Scandal', place: 'Little Wexcombe', year: 1952, crime: 'Sabotage', level: 1, mins: '10 to 15',
  blurb: 'Nobody is dead, but the village fête may never recover. Somebody has tampered with the prize raspberry jam.',
  pal: { bg: '#1d5c86', deep: '#123e5c', wall: '#f4e7d0', wall2: '#e0685c', floor: '#6f9a4a', accent: '#c7362f', light: '#fff0b8' },
  suspects: [
    { name: 'The Vicar', role: 'Runs the tombola', look: { skin: '#f3cdb8', hair: '#d8cfc4', coat: '#22202a', cut: 'bald', extra: ['collar', 'glasses'] }, says: 'Jealousy, over jam! I shall have to change my sermon.', note: 'He has already eaten most of the sponge fingers, and says so.' },
    { name: 'Miss Crisp', role: 'Second place, nine years running', look: { skin: '#f0c6b4', hair: '#b9b2ac', coat: '#4a6a4a', cut: 'bonnet', extra: ['glasses'] }, says: 'Nine years I have come second to that woman’s raspberry. Nine. I should have *thought* of doing it.', note: 'She had the motive, but she was judging the marrows until two o’clock.' },
    { name: 'The Major', role: 'Judge of jams', look: { skin: '#e8a98c', hair: '#c9c2bb', coat: '#6a5a3a', cut: 'short', extra: ['moustache', 'monocle'] }, says: 'I can tell you the orchard, the week and the weather from one spoonful. It’s a gift.', note: 'He really can. He once recognised a shop-bought marmalade by its **smell**.' },
    { name: 'Poppy', role: 'Mrs Potts’s niece, aged 22', look: { skin: '#f3cdb8', hair: '#c0562a', coat: '#5a8ab0', cut: 'pigtails' }, says: 'Auntie’s broken her wrist, you know. She’s hardly been in the kitchen all summer. I do hope she isn’t upset.', note: 'She has a **green ribbon** in one pigtail and nothing in the other.' },
  ],
  steps: [
    { t: 'story', title: 'A dreadful spoonful', lines: ['The brass band has stopped in the middle of a tune.', 'In the jam tent, Major Hobbs has turned the colour of a beetroot. He has just put a large spoonful of Mrs Dilys Potts’s raspberry jam into his mouth. It has won first prize for nine years.', '“**Salt!**” he croaks. “The stuff is full of *salt!*”', 'Mrs Potts bursts into tears. The Vicar looks at you. “You’re good at puzzles, aren’t you?” he says.'] },
    { t: 'scene', title: 'The jam tent', lead: 'Trestle tables, bunting, and a great many wasps.', back: 'tent',
      decor: [['bench', 260, 420, 1.1]],
      items: [
        ['jar', 440, 366, 1, 'The guilty jar', 'You try the tiniest taste. It is perfectly nice jam with about half a cup of salt stirred into it.'],
        ['cake', 580, 360, 1, 'A sponge cake', 'One slice gone, and crumbs on the Vicar’s sleeve. A different crime altogether.'],
        ['ribbon', 170, 330, 1, 'A green ribbon', 'It is caught on the tent flap round the back, where nobody is supposed to come in.'],
        ['can', 90, 480, 1, 'A tin of salt', 'From the tea tent, hidden under the table. The spoon is still in it.'],
        ['letter', 700, 390, 1, 'A paper label', 'Soaked off a jar and dropped in the grass. It says “**Hartley & Sons, Finest Raspberry**”.'],
        ['sheet', 800, 260, 1.1, 'The rules', '“Rule 1. All jam must be **made at home by the person who enters it**. Anybody caught cheating is banned for life.”']],
      done: ['Sticky evidence', 'Salt, a ribbon and a label. One of these things is not like the others.'] },
    { t: 'order', title: 'Five jars in a row', lead: 'The jars were knocked over in the fuss. Put them back where they stood.', unit: 'Jar', answer: ['Plum', 'Quince', 'Raspberry', 'Gooseberry', 'Damson'],
      clues: [
        ['Plum stood at the far left.', (p) => p.Plum === 1],
        ['Damson stood at the far right.', (p) => p.Damson === 5],
        ['Quince was right next to plum.', (p) => beside(p.Quince, p.Plum)],
        ['Gooseberry was right next to damson.', (p) => beside(p.Gooseberry, p.Damson)]],
      done: ['Raspberry in the middle', 'It is the hardest one to reach, so nobody did this by accident. They wanted **that** jar.'], note: 'The raspberry stood in the middle. It was chosen **on purpose**.' },
    { t: 'time', title: 'An empty tent', lead: 'The tent was guarded by Mrs Bun, who was waiting for a pie. When was it left empty?', start: 600, answer: 695,
      cards: [['Mrs Bun: “I put my pie in the tea tent oven at **twenty past ten**, then I sat here and guarded the jam.”'], ['Mrs Bun’s recipe: “Bake for **an hour and a quarter**.” She left the moment it was ready.']],
      done: ['Twenty-five to twelve', 'For ten minutes, from **11:35**, there was nobody here but the wasps.'], note: 'The jam tent was empty from **11:35**.' },
    { t: 'talk', title: 'Question the village', lead: 'Try to look stern.' },
    { t: 'liar', title: 'Who was in the tent?', lead: 'Everybody is protecting somebody. In fact **only one of them is telling the truth**.', ask: 'Who slipped into the tent at 11:35?', truths: 1, answer: 'Poppy',
      statements: [['The Vicar', 'It was the Major.', (c) => c === 'The Major'], ['Miss Crisp', 'It was not me.', (c) => c !== 'Miss Crisp'], ['The Major', 'It was Miss Crisp.', (c) => c === 'Miss Crisp'], ['Poppy', 'It was not me.', (c) => c !== 'Poppy']],
      done: ['Poppy goes pink', '“I love my auntie,” she says. “I would *never* hurt her.” And the strange thing is that you believe her.'], note: '**Poppy** was in the tent at 11:35. She says she would never hurt her aunt.' },
    { t: 'cipher', title: 'The recipe book', lead: 'On the page for raspberry jam, Mrs Potts has written herself a guilty little note in code.', mode: 'shift', key: '1', text: 'IT CAME FROM A SHOP',
      done: ['“It came from a shop”', 'With a broken wrist she couldn’t make a single jar this summer. She was too proud to say so.'], note: 'Mrs Potts’s secret: **“It came from a shop.”**' },
    { t: 'accuse', title: 'The accusation', lead: 'The whole village has squeezed into the tent.', tip: 'What would the Major have noticed if there had been no salt?',
      qs: [
        { q: 'Who salted the jam?', opts: ['The Vicar', 'Miss Crisp', 'The Major', 'Poppy'], a: 3, why: 'Her missing green ribbon was caught on the back of the tent.' },
        { q: 'What was Mrs Potts hiding?', opts: ['Her jam was shop-bought', 'She had bribed the judge', 'She had lost the recipe', 'She hates raspberries'], a: 0, why: 'The soaked-off label, the broken wrist and the note in the recipe book.' },
        { q: 'Why was the salt added?', opts: ['To help Miss Crisp win', 'As a joke', 'So the Major could not recognise shop jam', 'To ruin the fête'], a: 2, why: 'One clean spoonful, and he would have named the shop. Her aunt would have been banned for life.' }],
      done: ['Nobody says anything for a moment', 'Then Miss Crisp marches across the tent, and hugs Mrs Potts. “You silly woman,” she says. “I would have made you some.”'] },
  ],
  ending: ['Poppy found the label that morning, and could think of only one way to save her aunt. The Major has agreed that he tasted nothing but salt.', 'Next year’s prize went to a raspberry jam by “Potts and Crisp”. The band played the whole tune.'],
} satisfies Case as Case
