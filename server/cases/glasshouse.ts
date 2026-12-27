import type { Case } from '../types.ts'
import { beside } from './util.ts'

export default {
  id: 'glasshouse', title: 'Death in the Glasshouse', place: 'Thornfield Gardens', year: 1888, crime: 'Murder', level: 2, mins: '15 to 20',
  blurb: 'The world’s only blue orchid vanishes on the night its discoverer is poisoned among his own plants.',
  pal: { bg: '#17402c', deep: '#0d291b', wall: '#7fae95', wall2: '#9cc5ae', floor: '#6a5a48', accent: '#b2306f', light: '#e9f7c9' },
  suspects: [
    { name: 'Lady Thorn', role: 'Paid for the expedition', look: { skin: '#f0c6b4', hair: '#8a8078', coat: '#4b2a5a', cut: 'veil' }, says: 'Three thousand pounds I gave that man to walk about in a jungle. I expected at least a plant.', note: 'She has spent a fortune on the orchid, and was to unveil it tomorrow.' },
    { name: 'Mr Pell', role: 'The head gardener', look: { skin: '#d9a184', hair: '#6a5a4a', coat: '#5b4a2a', cut: 'cap', extra: ['beard'] }, says: 'He let the stove go out? Never. The Professor would sooner let his own heart go out.', note: 'He was given notice last week, and has already found a better post.' },
    { name: 'Dr Voss', role: 'A botanist', look: { skin: '#c98d6b', hair: '#1a1014', coat: '#2f4f6a', cut: 'bun', extra: ['glasses'] }, says: 'Nature does not make that blue. I told him so in March. He stopped speaking to me.', note: 'She keeps a careful notebook, in **black** ink.' },
    { name: 'Theo Lark', role: 'The Professor’s son', look: { skin: '#f3cdb8', hair: '#b5682f', coat: '#6a4a2a', cut: 'wave', extra: ['flower'] }, says: 'Father and I disagreed about money, as fathers and sons do. He was going to make us all rich.', note: 'There is **blue** under his fingernails. He says he has been writing letters. He has sold two hundred shares in the orchid.' },
  ],
  steps: [
    { t: 'story', title: 'The empty pot', lines: ['The glass roof is dripping. In the orchid house Professor Lark sits in a wicker chair with a teacup in his lap, as if he had simply stopped.', '“His heart,” says the village doctor. “But he had the heart of an ox. It was made to stop.”', 'On the bench beside him stands a china pot with nothing in it but wet moss. Tomorrow, two hundred people were coming to see what was in that pot: **the only blue orchid in the world.**'] },
    { t: 'scene', title: 'The orchid house', lead: 'Warm iron, cold glass, and far too many leaves.', back: 'glass',
      decor: [['bench', 40, 400, 1], ['plant', 40, 286, 0.95], ['plant', 640, 330, 1.1], ['chair', 470, 360, 1.1], ['door', 850, 130, 1]],
      items: [
        ['pot', 330, 342, 1, 'The empty pot', 'The moss is stained **blue**, and so is the water in the saucer. Plants do not usually leak.'],
        ['teacup', 580, 420, 1, 'The teacup', 'Half drunk. There is no spoon. He seems to have stirred it with whatever was to hand.'],
        ['twig', 590, 520, 1.1, 'A twig', 'Peeled, and sticky with sugar. This is what he stirred with. It came from **pot number 2** on the bench.'],
        ['thermo', 760, 180, 1, 'The thermometer', 'The house is kept at tropical heat by a stove in the corner. The stove is out, and the glass is falling.'],
        ['lock', 858, 268, 1, 'The side door', 'It opens into the **potting shed**. There is damp earth on the handle, on the shed side.'],
        ['can', 150, 500, 1, 'A watering can', 'Pell’s, by the name on it. Clean rainwater. You pour a little on a white daisy and nothing happens.'],
        ['letter', 230, 372, 1, 'A share certificate', '“The Blue Orchid Company. One share, ten pounds.” Signed by **T. Lark**, Director. There is a whole box of these.']],
      done: ['An orchid that leaks', 'You have a poison, a side door, and a very strange flower.'] },
    { t: 'order', title: 'Five pots on the bench', lead: 'The labels have been washed off by the damp. The poisoned twig came from **pot 2**.', unit: 'Pot', answer: ['Jasmine', 'Oleander', 'Hemlock', 'Foxglove', 'Nightshade'],
      clues: [
        ['Jasmine is at one end of the bench.', (p) => p.Jasmine === 1 || p.Jasmine === 5],
        ['Oleander is immediately to the right of jasmine.', (p) => p.Oleander === p.Jasmine + 1],
        ['Foxglove stands between hemlock and nightshade, touching both.', (p) => beside(p.Foxglove, p.Hemlock) && beside(p.Foxglove, p.Nightshade)],
        ['Hemlock is next to oleander.', (p) => beside(p.Hemlock, p.Oleander)]],
      done: ['Oleander', 'A pretty pink bush, and every part of it stops the heart. Somebody handed the Professor a stirring stick.'], note: 'Pot 2 is **oleander**. The twig that stirred his tea was poison.' },
    { t: 'time', title: 'The cold stove', lead: 'The murderer opened the stove and let it die, to wilt the evidence. When did the stove go out?', start: 540, answer: 390,
      cards: [['Pell’s orders: “Stove to be kept at **26 degrees** at all times.”', 'Once the stove is out, the house loses four degrees every hour.'], ['When you looked at nine o’clock, the thermometer read **16 degrees**.']],
      tip: 'How many degrees were lost, and how long does that take at four an hour?', done: ['Half past six', 'The household was at tea, or said it was.'], note: 'The stove went out at **6:30**.' },
    { t: 'talk', title: 'Question the garden party', lead: 'Four people who all wanted something from that flower.' },
    { t: 'grid', title: 'At half past six', lead: 'Where was everybody?', cols: ['Palm house', 'Potting shed', 'Tea room', 'Front gate'], answer: { 'Lady Thorn': 'Tea room', 'Mr Pell': 'Front gate', 'Dr Voss': 'Palm house', 'Theo Lark': 'Potting shed' },
      clues: [
        ['Pell’s hat blew off in the wind, so he was out of doors. Only the front gate is outside.', (p) => p['Mr Pell'] === 'Front gate'],
        ['The tea room turned Theo away for having muddy boots.', (p) => p['Theo Lark'] !== 'Tea room'],
        ['Dr Voss was not in the tea room. She cannot abide small talk.', (p) => p['Dr Voss'] !== 'Tea room'],
        ['Dr Voss does not have a key to the potting shed.', (p) => p['Dr Voss'] !== 'Potting shed']],
      done: ['Muddy boots', 'And only one door leads from the potting shed.'], note: 'At 6:30 **Theo was in the potting shed**, next to the side door.' },
    { t: 'cipher', title: 'The Professor’s diary', lead: 'He trusted nobody with his discoveries, so his last entry is in cipher.', mode: 'shift', key: '5', text: 'THE BLUE IS ONLY INK',
      done: ['“The blue is only ink”', 'It was an ordinary white orchid, standing in blue ink until it drank its fill. He found out this week, and he meant to say so tomorrow.'], note: 'The Professor’s diary: **“The blue is only ink.”**' },
    { t: 'accuse', title: 'The accusation', lead: 'They stand among the ferns, not touching anything.', tip: 'Who would be ruined if the truth came out tomorrow?',
      qs: [
        { q: 'Who poisoned Professor Lark?', opts: ['Lady Thorn', 'Mr Pell', 'Dr Voss', 'Theo Lark'], a: 3, why: 'He was in the potting shed at 6:30, with blue under his nails and two hundred shares sold.' },
        { q: 'How was it done?', opts: ['Hemlock in the sugar', 'Oleander, used to stir his tea', 'Foxglove in the pot', 'Fumes from the stove'], a: 1, why: 'The sticky twig came from pot 2, and pot 2 was oleander.' },
        { q: 'What was the blue orchid?', opts: ['A new species', 'Made of silk', 'A white orchid fed with ink', 'Stolen from Dr Voss'], a: 2, why: 'Blue moss, blue water, and the diary: “The blue is only ink.”' },
        { q: 'Why did the Professor have to die?', opts: ['He was about to tell the truth about it', 'He had changed his will', 'He had insulted Lady Thorn', 'He had sold the orchid abroad'], a: 0, why: 'One honest speech, and the Blue Orchid Company was worth nothing.' }],
      done: ['Theo looks at his hands', '“It was only going to be a joke, at first,” he says. “Then people started giving me money.”'] },
  ],
  ending: ['He had fed the flower its ink in secret, and his father had believed in it for a whole year. When the Professor learned the truth, he wept, and said he would tell everyone.', 'Dr Voss was given the glasshouse. In its third summer something flowered there that nobody had ever seen before. It was a small, unremarkable green. It was real.'],
} satisfies Case as Case
