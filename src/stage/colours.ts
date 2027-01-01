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
  coal: set('B0ACA8 121011', '77716D F1ECE4', '514B49 64A591 A9CDBF', '5A5452 FF7D5C F3E3D6', '#e0f5ec'),
  pine: set('B0B2AE 0A2422', '6F7F7A EFEBDD', '2E7A70 C9C2B4 A9CDBF', '2E6C64 FF9FB0 F6EAE0', '#ffe4e9'),
  mint: set('B2ACB6 1A0F22', '7C7284 F0ECEE', '6A4A80 4DB597 A8DFCB', '61437A 5FD9B4 EFE8F3', '#c9f7e6'),
  berry: set('B9ACAE 22060F', '857276 F5EBE6', '7D3552 BDB3A2 D9CFBE', '78395A ECBF6A F7ECD6', '#ffefcc'),
  violet: set('B0ABB8 150828', '78708A F0ECF4', '5B4093 B4AEC0 D5CCE6', '59408A FFB183 EFE8FA', '#ffe8d9'),
  coffee: set('B3ABA4 1F0F09', '84766C F5EDE0', '7A5140 8DB283 BFD6B6', '745242 A9CB9F F6EBDC', '#e6f6de'),
}
