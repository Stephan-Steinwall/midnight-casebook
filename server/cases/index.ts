import type { Case } from '../types.ts'
import adler from './hotel-adler.ts'
import captain from './captains-table.ts'
import clock from './clockmakers-will.ts'
import curtain from './last-curtain.ts'
import glass from './glasshouse.ts'
import jam from './jam-scandal.ts'
import keeper from './keepers-log.ts'
import mail from './night-mail.ts'
import painted from './painted-lie.ts'
import scarab from './thirteenth-scarab.ts'
import star from './midnight-star.ts'
import violin from './vanishing-violin.ts'

/** Shown on the site in this order. To add a case, write its file and list it here, then run: npm test */
export const CASES: Case[] = [star, violin, jam, mail, curtain, keeper, adler, painted, glass, captain, scarab, clock]
