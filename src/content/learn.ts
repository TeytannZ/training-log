// The questions of the Learn tab: right answers, pictures and sources. Words: src/i18n/ar/learn.ts. Evidence: docs/LEARN.md.
export type Food = 'egg' | 'bowl' | 'milk' | 'fish' | 'hen' | 'banana' | 'date' | 'potato' | 'bread' | 'meal' | 'leaf' | 'tub' | 'pill' | 'page' | 'moon' | 'box'
export type Topic = 'food' | 'supplements' | 'muscles' | 'rest'
/** What the answer shows. Labels are in the words of the question, in the same order */
export type Figure =
  | { kind: 'foods'; foods: Food[] }
  /** part: how full, out of 100. drawn: not a measured number */
  | { kind: 'bars'; parts: { part: number; tone?: 'hot' | 'plain' }[]; drawn?: true }
  | { kind: 'split'; parts: [number, number] }
  | { kind: 'ten'; rows: { of10: number; tone: 'hot' | 'plain' }[] }
  | { kind: 'fifty'; marked: number }
  | { kind: 'week'; missing: number }
  | { kind: 'number' }
  | { kind: 'move'; move: string }
export interface Question {
  /** A small drawing, or a moving exercise */
  picture: { food: Food } | { move: string }
  /** Which answer is right */
  right: number
  figure: Figure
  /** 1 common advice, 2 few studies, 3 fairly certain */
  sure: 1 | 2 | 3
  sources: (readonly [name: string, url: string])[]
}
const pmc = (id: number): string => `https://pmc.ncbi.nlm.nih.gov/articles/PMC${id}/`
const pubmed = (id: number): string => `https://pubmed.ncbi.nlm.nih.gov/${id}/`

export const QUESTIONS: Readonly<Record<string, Question>> = {
  // food
  prot: { picture: { food: 'egg' }, right: 1, sure: 3, figure: { kind: 'foods', foods: ['egg', 'bowl', 'milk', 'hen', 'fish'] }, sources: [['Morton 2018', pmc(5867436)], ['Nunes 2022', pmc(8978023)]] },
  ban: { picture: { food: 'banana' }, right: 2, sure: 1, figure: { kind: 'foods', foods: ['banana', 'date', 'potato', 'bread'] }, sources: [] },
  miss: { picture: { food: 'meal' }, right: 1, sure: 2, figure: { kind: 'week', missing: 3 }, sources: [['Fasting and training, 2020', pmc(7468742)]] },
  little: { picture: { food: 'bowl' }, right: 1, sure: 3, figure: { kind: 'bars', parts: [{ part: 85 }, { part: 28 }], drawn: true }, sources: [['Murphy & Koehler 2022', 'https://onlinelibrary.wiley.com/doi/10.1111/sms.14075'], ['IOC, REDs 2023', pubmed(37752011)]] },
  full: { picture: { food: 'meal' }, right: 1, sure: 2, figure: { kind: 'bars', parts: [{ part: 85, tone: 'hot' }, { part: 34 }], drawn: true }, sources: [['Helms 2023', pmc(10620361)]] },
  fear: { picture: { food: 'leaf' }, right: 1, sure: 3, figure: { kind: 'fifty', marked: 40 }, sources: [['Schoenfeld & Ioannidis 2013', pubmed(23193004)], ['Petroski & Minich 2020', pmc(7600777)], ['Health Canada', 'https://www.canada.ca/en/health-canada/services/food-nutrition/food-safety/chemical-contaminants/natural-toxins/lectins-legumes.html']] },
  bread: { picture: { food: 'bread' }, right: 1, sure: 3, figure: { kind: 'foods', foods: ['bread', 'bowl', 'potato'] }, sources: [['WHO 2023', 'https://www.who.int/news/item/17-07-2023-who-updates-guidelines-on-fats-and-carbohydrates'], ['Nestle 1993', pubmed(8375951)]] },
  morn: { picture: { food: 'box' }, right: 1, sure: 2, figure: { kind: 'bars', parts: [{ part: 50 }, { part: 50, tone: 'plain' }], drawn: true }, sources: [['Breakfast review, 2021', pmc(8924556)], ['Sievert, BMJ 2019', pubmed(30700403)]] },
  ram: { picture: { food: 'moon' }, right: 1, sure: 2, figure: { kind: 'foods', foods: ['moon', 'date', 'meal'] }, sources: [['Trabelsi 2021', 'https://pureportal.coventry.ac.uk/en/publications/dietary-intake-and-body-composition-during-ramadan-in-athletes-a-/']] },
  // supplements
  pow: { picture: { food: 'tub' }, right: 0, sure: 3, figure: { kind: 'split', parts: [11, 3] }, sources: [['Morton 2018', pmc(5867436)], ['Consumer Reports, NPR 2025', 'https://www.npr.org/2025/10/16/nx-s1-5576294/protein-powder-lead-consumer-reports']] },
  creat: { picture: { food: 'tub' }, right: 1, sure: 3, figure: { kind: 'number' }, sources: [['Creatine review, 2025', pmc(12430374)], ['ISSN 2017', pmc(5469049)], ['Kidneys, 2023', pmc(10054094)]] },
  pills: { picture: { food: 'pill' }, right: 1, sure: 3, figure: { kind: 'foods', foods: ['pill'] }, sources: [['Kinshasa 2016', pmc(4748556)], ['NHS', 'https://www.nhs.uk/medicines/dexamethasone-tablets-and-liquid/side-effects-of-dexamethasone-tablets-and-liquid/']] },
  study: { picture: { food: 'page' }, right: 0, sure: 3, figure: { kind: 'ten', rows: [{ of10: 6, tone: 'hot' }, { of10: 1, tone: 'plain' }] }, sources: [['Sacks 2020', pmc(7743938)]] },
  // muscles
  grow: { picture: { move: 'seatedRow' }, right: 1, sure: 3, figure: { kind: 'move', move: 'seatedRow' }, sources: [['Phillips 1997', pubmed(9252485)]] },
  sore: { picture: { move: 'legPress' }, right: 1, sure: 3, figure: { kind: 'move', move: 'legPress' }, sources: [['Damas 2018', pubmed(29282529)]] },
  abs: { picture: { move: 'ropeTriceps' }, right: 1, sure: 3, figure: { kind: 'bars', parts: [{ part: 50 }, { part: 50, tone: 'plain' }], drawn: true }, sources: [['Ramirez-Campillo 2022', 'https://doi.org/10.5114/HM.2022.110373'], ['Scotto di Palumbo 2017', pubmed(28497942)]] },
  each: { picture: { move: 'shoulderMachine' }, right: 1, sure: 3, figure: { kind: 'bars', parts: [{ part: 2 }, { part: 98 }] }, sources: [['Hubal 2005', pubmed(15947721)], ['Chaves 2025', pmc(11825802)]] },
  once: { picture: { move: 'gobletSquat' }, right: 1, sure: 2, figure: { kind: 'number' }, sources: [['Steele 2022', 'https://pure.solent.ac.uk/en/publications/long-term-time-course-of-strength-adaptation-to-minimal-dose-resi/'], ['WHO', 'https://www.who.int/news-room/fact-sheets/detail/physical-activity']] },
  // rest
  brk: { picture: { food: 'moon' }, right: 1, sure: 2, figure: { kind: 'bars', parts: [{ part: 80 }, { part: 80, tone: 'plain' }], drawn: true }, sources: [['Ogasawara 2011', pubmed(21771261)], ['Halonen 2024', pubmed(39364857)]] },
  body: { picture: { move: 'chestMachine' }, right: 1, sure: 1, figure: { kind: 'move', move: 'chestMachine' }, sources: [] },
  warm: { picture: { move: 'treadmill' }, right: 1, sure: 3, figure: { kind: 'ten', rows: [{ of10: 8, tone: 'plain' }] }, sources: [['Fradkin 2010', pubmed(19996770)], ['Chaabene 2019', pmc(6895680)]] },
}
/** Each round mixes topics, so it feels different from the one before */
export const ROUNDS: readonly (readonly string[])[] = [
  ['pow', 'sore', 'warm'], ['miss', 'study', 'prot'], ['abs', 'little', 'brk'], ['creat', 'once', 'ban'], ['full', 'grow', 'fear'], ['each', 'bread', 'body'], ['morn', 'pills', 'ram'],
]
export const TOPICS: Readonly<Record<Topic, readonly string[]>> = {
  food: ['prot', 'ban', 'miss', 'little', 'full', 'fear', 'bread', 'morn', 'ram'],
  supplements: ['pow', 'creat', 'pills', 'study'],
  muscles: ['grow', 'sore', 'abs', 'each', 'once'],
  rest: ['brk', 'body', 'warm'],
}
