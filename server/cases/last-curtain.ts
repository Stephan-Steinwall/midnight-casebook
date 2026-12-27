import type { Case } from '../types.ts'
import { square } from './util.ts'

export default {
  id: 'last-curtain', title: 'The Last Curtain', place: 'The Orpheum, Dublin', year: 1911, crime: 'Murder', level: 2, mins: '15 to 20',
  blurb: 'A sandbag falls on a theatre owner the instant the curtain drops. Every suspect was somewhere else.',
  pal: { bg: '#4a0d16', deep: '#2e060d', wall: '#8e1524', wall2: '#a32233', floor: '#8a5a34', accent: '#0f7a74', light: '#ffd8b0' },
  suspects: [
    { name: 'Seraphina', role: 'The leading lady', look: { skin: '#f3cdb8', hair: '#7a1f1a', coat: '#c79a2f', cut: 'long', extra: ['flower'] }, says: 'He promised me a new contract, then he promised it to someone younger. I threw a vase. I missed, more’s the pity.', note: 'She is terrified of heights, and has it in writing that she never has to stand on anything.' },
    { name: 'Hugo', role: 'The leading man', look: { skin: '#e6b49c', hair: '#1f1512', coat: '#2a2d3f', cut: 'wave', extra: ['moustache'] }, says: 'Thorne cut my best speech last week. I put it back tonight and did all of it. They wept, you know.', note: 'He is hoarse. He has plainly been declaiming at the top of his voice.' },
    { name: 'Dot', role: 'The prompter', look: { skin: '#eec0a8', hair: '#6b4a34', coat: '#7a6a52', cut: 'bun', extra: ['glasses', 'stain'] }, says: 'Eleven years I’ve sat in that corner, whispering other people’s lines. Nobody ever looks at the prompter.', note: 'There is candle wax on her sleeve, and an ink stain. She says she writes “only little things”.' },
    { name: 'Barnaby', role: 'The stage hand', look: { skin: '#d9a184', hair: '#a5562a', coat: '#3f5a45', cut: 'cap', extra: ['beard'] }, says: 'My knots don’t slip. You look at that rope. My knots do not slip.', note: 'He has never once set foot on stage in front of an audience. The thought makes him sweat.' },
  ],
  steps: [
    { t: 'story', title: 'The interval', lines: ['The audience thought the crash was part of the show.', 'Augustus Thorne, owner of the Orpheum, had walked on to the empty stage the second the curtain fell on the first half, as he did every night, to count the house through the gap. A sandbag came down from forty feet above.', '“The bag was tied off by me,” says Barnaby. “And there wasn’t a soul up there when I climbed up after. Not a soul.”', 'The gas has been cut off for safety. Somebody hands you a lantern. “You’ll want the footlights on.”'] },
    { t: 'lights', title: 'Light the stage', lead: 'The electric footlights are wired by a madman. Each switch flips more than one lamp. Get **all five** burning.', start: [false, true, false, false, true], switches: [[0, 1], [0, 1, 2], [1, 2, 3], [2, 3, 4], [3, 4]], done: ['The footlights blaze', 'Now you can see the stage, and what fell on it.'] },
    { t: 'scene', title: 'Under the flies', lead: 'The sandbag has been rolled aside. The narrow gallery it hung from is high above on the left.', back: 'stage',
      decor: [['crate', 60, 400, 1.2], ['table', 640, 390, 1], ['mirror', 840, 300, 1]],
      items: [
        ['sandbag', 420, 440, 1.1, 'The sandbag', 'Eighty pounds of sand. It hung directly over the spot where Thorne stood every night at the interval. Everybody in the company knew his habit.'],
        ['rope', 300, 40, 1.1, 'The rope', 'The end is **singed**, not cut and not frayed. Barnaby’s knot is still perfect.'],
        ['candle', 100, 312, 1, 'A candle stub', 'Found up in the fly gallery, stuck down with wax beside the rope. It is a **ten-minute** stage candle, burned right down. Lit and left, it would eat through the rope when its time was up.'],
        ['sheet', 670, 308, 1, 'The bill', 'Five turns before the interval, **ten minutes each**. The bag fell just as the fifth turn ended. The order of the turns has been torn off.'],
        ['book', 780, 346, 1, 'The prompt book', 'Usually neat as a pin. Tonight somebody lost the place twice during the last turn.'],
        ['mask', 850, 340, 1, 'A plaster mask', 'On the back, in faded pencil: “For my Dot, who should be up there herself. Ma.”'],
        ['letter', 600, 520, 1.1, 'A crumpled poster', '“Next week: THE LILY OF CORK, a new play by **Augustus Thorne**.” Someone has stamped on his name.']],
      done: ['A murderer with patience', 'Whoever did it lit a candle and walked away. Everyone’s alibi for the interval means nothing.'] },
    { t: 'order', title: 'The running order', lead: 'The candle was lit ten minutes before the bag fell. So who was on stage then? Put the five turns back in order.', unit: 'Turn', answer: ['Juggler', 'Comic song', 'Duet', 'Ballet', 'Monologue'],
      clues: [
        ['The juggler opened the show.', (p) => p.Juggler === 1],
        ['The ballet came straight after the duet.', (p) => p.Ballet === p.Duet + 1],
        ['The comic song was over before the ballet began.', (p) => p['Comic song'] < p.Ballet],
        ['The ballet shoes were cleared away before the monologue.', (p) => p.Ballet < p.Monologue]],
      done: ['The bill, restored', 'The candle was lit as the fifth turn began.'], note: 'The fifth and last turn was the **monologue**. The candle was lit as it began.' },
    { t: 'talk', title: 'Question the company', lead: 'Four people who are paid to be convincing.' },
    { t: 'grid', title: 'During the monologue', lead: 'One person was in each place while the monologue was spoken.', cols: ['On stage', 'Fly gallery', 'Prompt corner', 'Dressing room'], answer: { Seraphina: 'Dressing room', Hugo: 'On stage', Dot: 'Fly gallery', Barnaby: 'Prompt corner' },
      clues: [
        ['The monologue was given by a man.', (p) => p.Hugo === 'On stage' || p.Barnaby === 'On stage'],
        ['Barnaby has never appeared in front of an audience.', (p) => p.Barnaby !== 'On stage'],
        ['Seraphina will not climb so much as a stepladder.', (p) => p.Seraphina !== 'Fly gallery'],
        ['Whoever was in the prompt corner lost the place twice. Dot has never lost her place in eleven years.', (p) => p.Dot !== 'Prompt corner'],
        ['The person in the prompt corner was not one of the performers.', (p) => p.Seraphina !== 'Prompt corner' && p.Hugo !== 'Prompt corner']],
      done: ['Barnaby scratches his beard', '“That’s right. I minded the book for her. She said she needed some air.”'], note: 'Barnaby held the prompt book during the monologue, because **Dot asked him to**.' },
    { t: 'cipher', title: 'Thorne’s locked drawer', lead: 'In his desk is the script of The Lily of Cork, and a note to his lawyer, written in number code.', mode: 'square', key: square('LILY'), text: 'THE PLAY IS HERS',
      done: ['“The play is hers”', 'The script underneath is in tiny, neat handwriting that is certainly not Thorne’s. There are ink blots all down the margin.'], note: 'Thorne’s note about The Lily of Cork: **“The play is hers.”**' },
    { t: 'accuse', title: 'The accusation', lead: 'The company sits in the front row for once. You have the stage.', tip: 'Who was not in their usual place?',
      qs: [
        { q: 'Who murdered Augustus Thorne?', opts: ['Seraphina', 'Hugo', 'Dot', 'Barnaby'], a: 2, why: 'Dot was in the fly gallery during the monologue, with candle wax on her sleeve.' },
        { q: 'What brought the sandbag down?', opts: ['A knot that slipped', 'A knife', 'A frayed rope', 'A candle burning through the rope'], a: 3, why: 'The rope end was singed, and a ten-minute candle had burned out beside it.' },
        { q: 'When was the trap set?', opts: ['Before the show', 'As the duet began', 'As the monologue began', 'During the interval'], a: 2, why: 'A ten-minute candle, and a bag that fell as the ten-minute monologue ended.' },
        { q: 'Why?', opts: ['He cancelled her contract', 'He stole her play', 'He cut a speech', 'He refused to raise wages'], a: 1, why: '“The play is hers.” Thorne had put his own name on Dot’s work.' }],
      done: ['Dot stands up', '“Eleven years of other people’s words,” she says. “And then I wrote some of my own, and he put his name on them.” For once, she does not whisper.'] },
  ],
  ending: ['She asked Barnaby to mind the book, climbed to the gallery, lit a candle under the rope and was back in her corner before the applause.', 'The Lily of Cork opened that spring. The poster said: “A new play by Dorothy Perkins.” It ran for two years.'],
} satisfies Case as Case
