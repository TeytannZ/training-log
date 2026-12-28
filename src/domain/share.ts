// A schedule as a short text for a link or a code. No weights and no history go in it.
// 1.<template>.<week>.<workouts>.<own exercises>, for example 1.full1.a______.full~053083
// The text comes from other people, so everything in it is checked. Anything strange gives null.
import { MOST_SETS, MOST_WORKOUTS } from './edit'
import { ownExercise, ownPlain, type PlainKind } from './own'
import { TEMPLATES, type Catalogue } from './plans'
import type { Exercise, Muscle, Plan, PlanWorkout, TemplateId, Time } from './types'

const VERSION = '1'
const MOST_ITEMS = 60
/** One letter or digit counts them */
const MOST_OWN = 35
const LETTERS = 'abcdefg'
const write = (text: string): string => encodeURIComponent(text).replace(/[.~!'()*]/g, (c) => `%${c.codePointAt(0)!.toString(16).toUpperCase()}`)
const code = (n: number): string => n.toString(36).padStart(2, '0')
const OWN = 'z'

export const pack = (plan: Plan, codes: readonly string[], all: Catalogue): string => {
  const own: Exercise[] = []
  const workouts = plan.workouts.filter((w) => w.items.length > 0 && plan.week.includes(w.key))
  const parts = workouts.map((w) => {
    const items = w.items.flatMap(({ exercise, sets }) => {
      const e = all[exercise]
      if (!e) return []
      if (!e.own) return [`${code(codes.indexOf(exercise))}${sets}`]
      if (!own.includes(e)) own.push(e)
      return [`${OWN}${own.indexOf(e).toString(36)}${sets}`]
    })
    return [w.key, ...(w.name ? [write(w.name)] : []), items.join('')].join('~')
  })
  const week = plan.week.map((k) => LETTERS[workouts.findIndex((w) => w.key === k)] ?? '_').join('')
  const mine = own.map((e) => `-${write(e.own!.name)}~${e.own!.like ? code(codes.indexOf(e.own!.like)) : `${e.most[0]}~${e.kind}`}`)
  return [VERSION, plan.template, week, ...parts, ...mine].join('.')
}

export interface Shared { plan: Plan; own: Exercise[] }
const MUSCLES: readonly Muscle[] = ['chest', 'upperChest', 'lats', 'midBack', 'traps', 'lowerBack', 'shoulderBlade', 'frontDelt', 'sideDelt', 'rearDelt', 'biceps', 'triceps', 'forearm', 'abs', 'obliques', 'serratus', 'quads', 'hamstrings', 'glutes', 'innerThigh', 'calves']
const KINDS: readonly PlainKind[] = ['weight', 'body', 'timed']
class Strange extends Error {}
const must = <T>(x: T | null | undefined | false): T => { if (x === null || x === undefined || x === false) throw new Strange(); return x }

const ownOf = (part: string, id: string, codes: readonly string[], all: Catalogue): Exercise => {
  const [name = '', first = '', kind] = part.slice(1).split('~')
  const text = must(decodeURIComponent(name).trim())
  if (kind === undefined) return ownExercise(id, text, must(all[codes[parseInt(first, 36)] ?? '']))
  return ownPlain(id, text, must(MUSCLES.find((m) => m === first)), must(KINDS.find((k) => k === kind)))
}
const workoutOf = (part: string, codes: readonly string[], all: Catalogue, own: readonly Exercise[]): PlanWorkout => {
  const bits = part.split('~')
  must(bits.length === 2 || bits.length === 3)
  const key = must(/^[a-zA-Z]{1,8}$/.exec(bits[0]!))[0]
  const items = must(/^(?:[0-9a-z]{2}\d)+$/.exec(bits.at(-1)!))[0].match(/.{3}/g)!.map((x) => {
    const sets = Number(x[2])
    must(sets >= 1 && sets <= MOST_SETS)
    const exercise = x[0] === OWN ? must(own[parseInt(x[1]!, 36)]).id : must(codes[parseInt(x.slice(0, 2), 36)])
    must(x[0] === OWN || all[exercise])
    return { exercise, sets }
  })
  must(items.length <= MOST_ITEMS && new Set(items.map((i) => i.exercise)).size === items.length)
  const name = bits.length === 3 ? decodeURIComponent(bits[1]!).trim().slice(0, 30) : ''
  return { key, ...(name ? { name } : {}), items }
}

export const unpack = (text: string, codes: readonly string[], all: Catalogue, newId: (n: number) => string, now: Time): Shared | null => {
  try {
    const [version, template = '', days = '', ...parts] = text.split('.')
    must(version === VERSION && (template === 'own' || Object.hasOwn(TEMPLATES, template)) && /^[a-g_]{7}$/.test(days))
    const own = parts.filter((p) => p.startsWith('-')).map((p, i) => ownOf(p, newId(i + 1), codes, all))
    const workouts = parts.filter((p) => !p.startsWith('-')).map((p) => workoutOf(p, codes, all, own))
    must(own.length <= MOST_OWN && workouts.length <= MOST_WORKOUTS && new Set(workouts.map((w) => w.key)).size === workouts.length)
    const week = [...days].map((d) => (d === '_' ? null : must(workouts[LETTERS.indexOf(d)]).key))
    must(week.some((k) => k !== null))
    const same = template !== 'own' && TEMPLATES[template as TemplateId].every((k, i) => k === week[i])
    return { plan: { id: newId(0), template: same ? (template as TemplateId) : 'own', week, workouts, changed: now }, own }
  } catch (e) {
    if (e instanceof Strange || e instanceof URIError) return null
    throw e
  }
}
