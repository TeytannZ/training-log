/** Letters that people write in several ways become one */
export const plain = (text: string): string =>
  text.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ئ/g, 'ي').replace(/ؤ/g, 'و').replace(/ة/g, 'ه')
const bare = (word: string): string => (word.length > 4 && word.startsWith('ال') ? word.slice(2) : word)

/** All typed words must be somewhere in the text of an exercise */
export const find = (typed: string, texts: Readonly<Record<string, string>>): string[] => {
  const words = plain(typed).split(/\s+/).filter(Boolean).map(bare)
  return Object.keys(texts).filter((id) => { const t = plain(texts[id]!); return words.every((w) => t.includes(w)) })
}
