// The colours of the 3D pictures, one set for each look in src/platform/colours.ts. Only muscles are warm in an exercise picture (docs/DESIGN.md, section 2).
import type { Colours } from '../platform/colour-names'

const read = (hex: string): number[][] => hex.split(' ').map((x) => [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16) / 255))
/** helps, works most, keeps steady: the same everywhere, because the words beside them have the same colours */
const MUSCLES = 'FFB98C FF5630 EDCC8C'
/** same: metal, dark. middle: frame, stand. exercise and alone: pad, plate, moving part */
const set = (metal: string, frame: string, exercise: string, alone: string, lit: string) => {
  const all = (three: string): number[][] => read(`${metal} ${three} ${frame} ${MUSCLES}`)
  return { exercise: all(exercise), alone: all(alone), lit }
}
/** lit: what the marks are drawn with, the same as --lit on the page */
export const STAGE: Readonly<Record<Colours, { exercise: number[][]; alone: number[][]; lit: string }>> = {
  pine: set('9FB3AE 0A2422', '55807A EFEBDD', '2E7A70 4FA796 8FC9BC', '2E6C64 FFAE5C F6E7C8', '#d9f7c4'),
  mint: set('9DB5B2 08201F', '4F807B EDF1EA', '2A7873 45A99B 8CCFC2', '28706A 5FD9B4 EAF7F1', '#c9f7e6'),
  coal: set('A9A5A2 121011', '6E6866 F1ECE4', '5E5856 8C8581 C2BAB4', '5A5452 FF7D5C F3E3D6', '#fff0c9'),
  berry: set('B5A3AA 22060F', '80566A F5EBE6', '80405E B0708F DDB3C5', '78395A FF8FAB F9E3E4', '#ffe6f0'),
  violet: set('AAA2B8 150828', '6C5C8A F0ECF4', '5F4491 9476C8 C4B0E4', '59408A C79BFF EFE4FC', '#eadcff'),
  coffee: set('B3A79F 1F0F09', '806658 F5EDE0', '7A5848 A88672 D3BBA9', '745242 EE9A70 F6E4CC', '#fff0d0'),
}
