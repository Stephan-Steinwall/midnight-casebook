import type { Case } from '../types.ts'
import { square } from './util.ts'

export default {
  id: 'thirteenth-scarab', title: 'The Thirteenth Scarab', place: 'A museum in Cairo', year: 1923, crime: 'Theft', level: 3, mins: '18 to 25',
  blurb: 'The lights go out for one minute. When they come back, a golden scarab has gone from a case that nobody opened.',
  pal: { bg: '#5a3414', deep: '#3a200b', wall: '#c79a5b', wall2: '#b98a4b', floor: '#8f6a3c', accent: '#12737a', light: '#ffe6b3' },
  suspects: [
    { name: 'Sir Rupert', role: 'Led the excavation', look: { skin: '#e8a98c', hair: '#c9b48a', coat: '#c2a878', cut: 'pith', extra: ['moustache'] }, says: 'Another season’s digging, that’s all I need. One more season and we’ll find the king himself.', note: 'His expedition has not paid its workers since January.' },
    { name: 'Miss Haddad', role: 'The curator', look: { skin: '#c98d6b', hair: '#1a1014', coat: '#1f5a5a', cut: 'bob', extra: ['glasses'] }, says: 'The case was locked. It is still locked. I was standing beside it, and I heard nothing at all.', note: 'She has catalogued every bead in this building, and she is furious.' },
    { name: 'M. Bonnet', role: 'A dealer in antiquities', look: { skin: '#f0c6b4', hair: '#2a1a14', coat: '#e8dcc4', cut: 'fez', extra: ['beard'] }, says: 'I am a dealer, not a thief. The difference is the paperwork.', note: 'He offered to buy the scarab this morning, in writing, for a fair price.' },
    { name: 'Mrs Stott', role: 'A tourist from Leeds', look: { skin: '#f3cdb8', hair: '#b9b2ac', coat: '#7a4a6a', cut: 'bonnet' }, says: 'I only came in for the shade. It’s very good, isn’t it? Is there a tea room?', note: 'Her handbag holds a guide book, eleven postcards and a rock cake.' },
  ],
  steps: [
    { t: 'story', title: 'One minute of darkness', lines: ['Thirteen golden scarabs were laid in the king’s tomb. Twelve crumbled. Tonight the museum is showing the last one, under four fierce electric lamps.', 'At a quarter past nine the lights go out. Somebody laughs. Somebody drops a glass. A minute later the emergency lantern is lit.', '**The case is locked, the glass is whole, and the velvet is empty.**', 'Miss Haddad bolts the front doors. “Nobody,” she says, “is going home.”'] },
    { t: 'lights', title: 'Bring back the lights', lead: 'Someone has pulled the switches about in the fuse cupboard, and each one is wired to several lamps. Light **all six**.', start: [false, true, true, false, false, false], switches: [[0, 1, 2], [1, 3], [2, 4, 5], [0, 3, 4], [4, 5], [1, 5]], done: ['The hall blinks awake', 'The lamps over the case are hot enough to fry an egg.'] },
    { t: 'scene', title: 'The hall of the scarab', lead: 'Four thousand years of patience look down at you.', back: 'museum',
      decor: [['statue', 50, 250, 1.1], ['statue', 820, 250, 1.1], ['crate', 660, 430, 1.1]],
      items: [
        ['vitrine', 400, 280, 1.3, 'The glass case', 'Locked, and not a scratch on it. On the velvet, just where the scarab sat, there is a **small golden puddle, still warm**. It smells of honey.'],
        ['lamp', 306, 388, 1.2, 'The show lamps', 'They were only switched on at nine o’clock, for the speeches. The heat is astonishing.'],
        ['cat', 200, 380, 1.1, 'The cat goddess', 'A hollow bronze cat, twenty inches high, waiting to be crated up. The dust on its base has been **disturbed**.'],
        ['letter', 690, 390, 1, 'A shipping label', 'The crate is addressed to London, care of the **excavation’s own bank**. It is marked: “One bronze cat. No value.”'],
        ['safe', 590, 210, 0.9, 'The key cabinet', 'It holds the only key to the glass case, and a book that everybody must sign. Four number wheels.'],
        ['ticket', 330, 540, 1.1, 'A pawn ticket', 'For one brass theodolite, a thing you would only own if you **dug holes for a living**.']],
      done: ['A puddle of gold', 'Gold does not melt under a lamp. But something did.'] },
    { t: 'code', title: 'The key cabinet', lead: 'Miss Haddad set the code in the old numbers, the way the scribes wrote them.', answer: '1243',
      cards: [['Carved over the cabinet: “**One lotus flower, two coils of rope, four arches, three strokes.**”'], ['From the guide book: “In the old numbers a single stroke is one. An arch is ten. A coil of rope is a hundred. A lotus flower is a thousand.”']],
      tip: 'Add it all up as one big number.', done: ['The cabinet opens', 'Here is the key. The signing-out book is here as well, but somebody has torn the page into five strips.'] },
    { t: 'order', title: 'Who had the key today', lead: 'Five people signed for the key. Put the strips back in order, first to last.', unit: 'Entry', answer: ['M. Bonnet', 'The photographer', 'Miss Haddad', 'The insurance man', 'Sir Rupert'],
      clues: [
        ['The insurance man came straight after Miss Haddad.', (p) => p['The insurance man'] === p['Miss Haddad'] + 1],
        ['Exactly one person had the key after the insurance man.', (p) => p['The insurance man'] === 4],
        ['The photographer came some time after M. Bonnet.', (p) => p['The photographer'] > p['M. Bonnet']],
        ['The photographer had gone home before Miss Haddad arrived.', (p) => p['The photographer'] < p['Miss Haddad']]],
      extra: ['The insurance man’s report: “Weighed the scarab myself at four o’clock. Solid gold. No doubt whatever.”'],
      done: ['The last name in the book', 'At four o’clock it was solid gold. Only one person had the key after that.'], note: 'The insurance man weighed real gold at four. **Sir Rupert** was the only person to have the key after him.' },
    { t: 'talk', title: 'Question the guests', lead: 'They have been locked in for an hour, and it shows.' },
    { t: 'grid', title: 'When the lights went out', lead: 'Four people, four places, one minute.', cols: ['Beside the case', 'Fuse cupboard', 'Balcony', 'Staircase'], answer: { 'Sir Rupert': 'Fuse cupboard', 'Miss Haddad': 'Beside the case', 'M. Bonnet': 'Balcony', 'Mrs Stott': 'Staircase' },
      clues: [
        ['A woman was standing beside the case.', (p) => p['Miss Haddad'] === 'Beside the case' || p['Mrs Stott'] === 'Beside the case'],
        ['Mrs Stott never got as far as the case. She was still looking for the tea room.', (p) => p['Mrs Stott'] !== 'Beside the case'],
        ['M. Bonnet was smoking, which is only allowed out of doors.', (p) => p['M. Bonnet'] === 'Balcony'],
        ['Mrs Stott does not know where the fuse cupboard is.', (p) => p['Mrs Stott'] !== 'Fuse cupboard']],
      done: ['Sir Rupert and the fuses', 'He was nowhere near the case when the scarab “vanished”. That was the whole idea.'], note: 'When the lights failed, **Sir Rupert was at the fuse cupboard**, nowhere near the case.' },
    { t: 'cipher', title: 'A note for London', lead: 'Pinned inside the crate lid is a slip of paper covered in numbers.', mode: 'square', key: square('NILE'), text: 'LOOK INSIDE THE CAT',
      done: ['“Look inside the cat”', 'You tip up the bronze goddess and shake. Something heavy slides out into your hand, wrapped in a sock. **It is the real scarab.**'], note: 'The real scarab was hidden **inside the bronze cat**, ready to be shipped to London.' },
    { t: 'accuse', title: 'The accusation', lead: 'Four people, two guards, and one very dignified cat.', tip: 'When was the real scarab actually taken? It was not during the minute of darkness.',
      qs: [
        { q: 'Who stole the scarab?', opts: ['Sir Rupert', 'Miss Haddad', 'M. Bonnet', 'Mrs Stott'], a: 0, why: 'He was the last to hold the key, he was at the fuses, and the crate was going to his own bank.' },
        { q: 'What was on show at nine o’clock?', opts: ['The real scarab', 'Nothing at all', 'A copy made of gilded wax', 'A copy made of brass'], a: 2, why: 'A warm golden puddle that smells of honey is beeswax with gold leaf on it.' },
        { q: 'Why were the lights put out?', opts: ['To open the case in the dark', 'So nobody would see the copy melt', 'To let an accomplice in', 'It was an accident'], a: 1, why: 'The hot lamps were a surprise. A few more minutes and everyone would have watched the scarab drip.' },
        { q: 'When was the real one taken?', opts: ['During the blackout', 'Before the insurance man came', 'After the insurance man left', 'It never arrived'], a: 2, why: 'It was weighed at four o’clock. After that, only Sir Rupert signed for the key.' }],
      done: ['Sir Rupert sits down on the crate', '“They were going to put it in a box with a light on it,” he says. “I was going to use it to find a king.”'] },
  ],
  ending: ['He had swapped the scarab for wax that afternoon, and meant it to be missed only when he was safely at sea. Nobody had told him about the lamps.', 'Miss Haddad put the scarab back herself. She has had the lamps changed, and the cat now sits beside the case, keeping an eye on things.'],
} satisfies Case as Case
