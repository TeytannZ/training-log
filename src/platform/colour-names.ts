/** The looks a person can choose. The first one is for whoever never chose. Charcoal is the owner's choice for now */
export const COLOURS = ['coal', 'pine', 'mint', 'berry', 'violet', 'coffee'] as const
export type Colours = (typeof COLOURS)[number]
