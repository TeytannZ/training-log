// Our exercises together with the person's own, for every screen and picture.
import { createContext, use } from 'react'
import { EXERCISES } from '../content/exercises'
import type { Catalogue } from '../domain/plans'
import { t } from '../i18n'
import type { ExerciseWords } from '../i18n/ar/names'

export const AllExercises = createContext<Catalogue>(EXERCISES)
export const useAll = (): Catalogue => use(AllExercises)
export const wordsIn = (all: Catalogue, id: string): ExerciseWords => { const own = all[id]?.own; return own ? { name: own.name } : t.exercise(id) }
export const useWords = (): ((id: string) => ExerciseWords) => { const all = useAll(); return (id) => wordsIn(all, id) }
/** What stands on the machine, when that says more than the name itself. In English both are often the same */
export const signOf = ({ name, sign }: ExerciseWords): string | null => (sign && sign.toLowerCase() !== name.toLowerCase() ? sign : null)
