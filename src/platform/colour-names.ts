/** The looks a person can choose. The first one is for whoever never chose. The owner will name it after trying them */
export const COLOURS = ['pine', 'mint', 'coal', 'berry', 'violet', 'coffee'] as const
export type Colours = (typeof COLOURS)[number]
