const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
/** Cipher alphabet that starts with a keyword, then the rest of the letters in order. */
export const keyed = (word: string) => [...new Set(word + AZ)].join('')
/** The 25-letter version for a 5 by 5 square (I and J share). */
export const square = (word: string) => keyed(word).replace('J', '')
export const beside = (a: number, b: number) => Math.abs(a - b) === 1
