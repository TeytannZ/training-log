// The only file that talks to Firebase. It is loaded after the first screen, so opening the app never waits for it.
import { initializeApp } from 'firebase/app'
import {
  browserLocalPersistence, browserPopupRedirectResolver, connectAuthEmulator, deleteUser, GoogleAuthProvider, indexedDBLocalPersistence, initializeAuth,
  signInWithCredential, signInWithPopup, signOut, type Auth, type User,
} from 'firebase/auth'
import {
  collection, connectFirestoreEmulator, deleteDoc, doc, getDoc, getDocs, getFirestore, limit, orderBy, query, runTransaction, serverTimestamp, setDoc,
  startAfter, Timestamp, updateDoc, where, writeBatch, type QueryDocumentSnapshot,
} from 'firebase/firestore/lite'
import { EMULATOR, SERVER } from '../config'
import { phone } from '../platform/phone'
import type { Person, Stamp, Status } from './db'
import { VERSION, type Outgoing, type Remote, type Server } from './sync'

const app = initializeApp(SERVER!)
/** Tests name a made-up person instead of using Google's window */
const madeUp = (): string | null => (EMULATOR ? localStorage.getItem('test-person') : null)
let auth: Auth
/** First of all. signingIn: Google's window needs a helper page that loads slowly, and phones block a window that opens late.
 * So the helper is fetched before the tap, but only for people who still have to sign in */
export const connect = (signingIn: boolean): void => {
  if (auth) return
  auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence], ...(signingIn && !madeUp() && !phone ? { popupRedirectResolver: browserPopupRedirectResolver } : {}) })
  if (EMULATOR) connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
}
const store = getFirestore(app)
if (EMULATOR) connectFirestoreEmulator(store, '127.0.0.1', 8080)
const records = (uid: string) => collection(store, 'users', uid, 'records')
const member = (uid: string) => doc(store, 'members', uid)

/** Who is signed in on this phone. Reads only the phone, so it also works without internet */
export const user = async (): Promise<User | null> => { await auth.authStateReady(); return auth.currentUser }

export const signIn = async (): Promise<User> => {
  const person = madeUp()
  if (person) {
    const { id, name } = JSON.parse(person) as { id: string; name: string }
    return (await signInWithCredential(auth, GoogleAuthProvider.credential(JSON.stringify({ sub: id, email: `${id}@example.com`, email_verified: true, name })))).user
  }
  // Google refuses its window inside an app, so Android's own one opens
  if (phone) return (await signInWithCredential(auth, GoogleAuthProvider.credential((await phone.signIn({ client: SERVER!.client! })).token))).user
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: 'select_account' })
  return (await signInWithPopup(auth, provider, browserPopupRedirectResolver)).user
}
export const leave = (): Promise<void> => signOut(auth)

/** null: this person never asked, or was deleted */
export const me = async (uid: string): Promise<Status | null> => ((await getDoc(member(uid))).data() as { status: Status } | undefined)?.status ?? null
/** Asks to come in, with the name and address that Google knows */
export const ask = async (u: User): Promise<void> => {
  const { claims } = await u.getIdTokenResult()
  await setDoc(member(u.uid), { name: (claims.name as string | undefined) ?? '', email: u.email ?? '', status: 'waiting', asked: serverTimestamp() })
}

export interface Member extends Person { asked: number }
const memberOf = (d: QueryDocumentSnapshot): Member => { const x = d.data(); return { uid: d.id, name: x.name as string, email: x.email as string, status: x.status as Status, asked: (x.asked as Timestamp).toMillis() } }
/** Only for the owner */
/** An account that is completely deleted has no name any more, and is nobody to show */
export const members = async (): Promise<Member[]> => (await getDocs(query(collection(store, 'members'), limit(300)))).docs.filter((d) => 'name' in d.data()).map(memberOf)
export const waiting = async (): Promise<number> => (await getDocs(query(collection(store, 'members'), where('status', '==', 'waiting'), limit(50)))).size
export const decide = (uid: string, status: 'approved' | 'removed'): Promise<void> => updateDoc(member(uid), { status, decided: serverTimestamp() })

const PAGE = 300
export const server: Server = {
  pull: async (uid, after) => {
    const out: Remote[] = []
    let last: QueryDocumentSnapshot | undefined
    for (;;) {
      const from = after ? [where('at', '>', new Timestamp(Math.max(0, after.seconds), after.nanoseconds))] : []
      const page = await getDocs(query(records(uid), ...from, orderBy('at'), ...(last ? [startAfter(last)] : []), limit(PAGE)))
      out.push(...page.docs.map((d) => {
        const x = d.data()
        const { seconds, nanoseconds } = x.at as Stamp
        return { id: d.id, v: x.v as number, changed: x.changed as number, data: x.data as string, at: { seconds, nanoseconds } }
      }))
      if (page.size < PAGE) return out
      last = page.docs.at(-1)
    }
  },
  push: (uid, items: Outgoing[]) => runTransaction(store, async (t) => {
    const there = await Promise.all(items.map((x) => t.get(doc(records(uid), x.id))))
    const free = items.filter((x, i) => ((there[i]!.data()?.changed as number | undefined) ?? null) === x.base)
    for (const x of free) t.set(doc(records(uid), x.id), { v: VERSION, changed: x.changed, at: serverTimestamp(), data: x.data })
    return free.map((x) => x.id)
  }),
}

const empty = async (uid: string): Promise<void> => {
  for (;;) {
    const some = await getDocs(query(records(uid), limit(PAGE)))
    if (some.empty) break
    const all = writeBatch(store)
    for (const d of some.docs) all.delete(d.ref)
    await all.commit()
  }
}
/** Only for the owner: deletes someone's account with everything in it. First the word, so nothing new arrives meanwhile.
 * The word stays without a name: the person's phones read it and empty themselves. If it breaks off halfway, it can simply be done again */
export const erase = async (uid: string): Promise<void> => {
  await updateDoc(member(uid), { status: 'deleted', decided: serverTimestamp() })
  await empty(uid)
  await setDoc(member(uid), { status: 'deleted', decided: serverTimestamp() })
}
/** Deletes everything of this person on the server, and then the sign-in itself */
export const forget = async (u: User): Promise<void> => {
  const { uid } = u
  await empty(uid)
  const status = await me(uid)
  if (status === 'waiting' || status === 'approved') await deleteDoc(member(uid))
  await deleteUser(u)
}
