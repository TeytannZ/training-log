// Every rule has a test for "allowed" and a test for "refused". Runs against Firebase's own local copy of the server, never the real one.
import { after, before, beforeEach, describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { assertFails as no, assertSucceeds as yes, initializeTestEnvironment } from '@firebase/rules-unit-testing'
import { collection, deleteDoc, doc, getDoc, getDocs, limit, query, serverTimestamp, setDoc, Timestamp, updateDoc, where, writeBatch } from 'firebase/firestore'

let env
const token = (id, more = {}) => ({ name: `Person ${id}`, email: `${id}@example.com`, email_verified: true, firebase: { sign_in_provider: 'google.com', identities: {} }, ...more })
const as = (id, more) => env.authenticatedContext(id, token(id, more)).firestore()
const nobody = () => env.unauthenticatedContext().firestore()
const asked = (id, more = {}) => ({ name: `Person ${id}`, email: `${id}@example.com`, status: 'waiting', asked: serverTimestamp(), ...more })
const record = (more = {}) => ({ v: 1, changed: 1_766_500_000_000, at: serverTimestamp(), data: '{"id":"a"}', ...more })
const rec = (db, uid, id = 'workout_a') => doc(db, 'users', uid, 'records', id)

before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-training-log', firestore: { rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8080 } }) })
after(() => env.cleanup())
beforeEach(async () => {
  await env.clearFirestore()
  await env.withSecurityRulesDisabled(async (c) => {
    const db = c.firestore()
    for (const [id, status] of [['boss', 'owner'], ['ali', 'approved'], ['sara', 'approved'], ['wait', 'waiting'], ['gone', 'removed']]) {
      await setDoc(doc(db, 'members', id), { name: `Person ${id}`, email: `${id}@example.com`, status, asked: Timestamp.now() })
      await setDoc(rec(db, id, 'workout_old'), { v: 1, changed: 1, at: Timestamp.now(), data: '{}' })
    }
  })
})

describe('asking to come in', () => {
  test('a new person can ask, and see only their own answer', async () => {
    const db = as('new')
    await yes(getDoc(doc(db, 'members', 'new')))
    await yes(setDoc(doc(db, 'members', 'new'), asked('new')))
    await yes(getDoc(doc(db, 'members', 'new')))
    await no(getDoc(doc(db, 'members', 'ali')))
  })
  test('nobody can let themselves in', async () => {
    for (const status of ['approved', 'owner', 'removed', '']) await no(setDoc(doc(as('new'), 'members', 'new'), asked('new', { status })))
    for (const id of ['wait', 'gone', 'ali']) for (const status of ['approved', 'owner', 'waiting']) await no(updateDoc(doc(as(id), 'members', id), { status }))
    await no(setDoc(doc(as('gone'), 'members', 'gone'), asked('gone')))
  })
  test('nobody can ask under another name, another address or for someone else', async () => {
    const db = as('new')
    await no(setDoc(doc(db, 'members', 'new'), asked('new', { name: 'The boss' })))
    await no(setDoc(doc(db, 'members', 'new'), asked('new', { email: 'boss@example.com' })))
    await no(setDoc(doc(db, 'members', 'other'), asked('new')))
    await no(setDoc(doc(db, 'members', 'new'), asked('new', { extra: 1 })))
    await no(setDoc(doc(db, 'members', 'new'), asked('new', { asked: Timestamp.fromMillis(0) })))
  })
  test('a Google account without a name can still ask', async () => {
    await yes(setDoc(doc(as('new', { name: undefined }), 'members', 'new'), asked('new', { name: '' })))
  })
  test('only with Google, and never without signing in', async () => {
    await no(setDoc(doc(as('new', { firebase: { sign_in_provider: 'password', identities: {} } }), 'members', 'new'), asked('new')))
    await no(setDoc(doc(nobody(), 'members', 'new'), asked('new')))
    await no(getDoc(doc(nobody(), 'members', 'ali')))
  })
})
describe('the owner', () => {
  test('sees everybody, approves and removes', async () => {
    const db = as('boss')
    await yes(getDocs(collection(db, 'members')))
    await yes(getDocs(query(collection(db, 'members'), where('status', '==', 'waiting'))))
    await yes(updateDoc(doc(db, 'members', 'wait'), { status: 'approved', decided: serverTimestamp() }))
    await yes(updateDoc(doc(db, 'members', 'ali'), { status: 'removed', decided: serverTimestamp() }))
    await yes(updateDoc(doc(db, 'members', 'gone'), { status: 'approved', decided: serverTimestamp() }))
  })
  test('cannot make another owner, change a name, or change their own place', async () => {
    const db = as('boss')
    await no(updateDoc(doc(db, 'members', 'ali'), { status: 'owner', decided: serverTimestamp() }))
    await no(updateDoc(doc(db, 'members', 'ali'), { status: 'waiting', decided: serverTimestamp() }))
    await no(updateDoc(doc(db, 'members', 'ali'), { status: 'removed', name: 'x', decided: serverTimestamp() }))
    await no(updateDoc(doc(db, 'members', 'ali'), { status: 'removed' }))
    await no(updateDoc(doc(db, 'members', 'boss'), { status: 'removed', decided: serverTimestamp() }))
    await no(deleteDoc(doc(db, 'members', 'boss')))
    await no(deleteDoc(doc(db, 'members', 'ali')))
  })
  test('cannot read or write what others trained', async () => {
    const db = as('boss')
    await no(getDoc(rec(db, 'ali', 'workout_old')))
    await no(getDocs(query(collection(db, 'users', 'ali', 'records'), limit(5))))
    await no(setDoc(rec(db, 'ali'), record()))
    await no(deleteDoc(rec(db, 'ali', 'workout_old')))
  })
  test('has records of their own', () => yes(setDoc(rec(as('boss'), 'boss'), record())))
  test('nobody else sees the list or decides', async () => {
    for (const id of ['ali', 'wait', 'gone']) {
      await no(getDocs(collection(as(id), 'members')))
      await no(updateDoc(doc(as(id), 'members', 'sara'), { status: 'removed', decided: serverTimestamp() }))
    }
  })
})
describe('the owner deletes an account', () => {
  const word = () => ({ status: 'deleted', decided: serverTimestamp() })
  const everything = (db, id) => getDocs(query(collection(db, 'users', id, 'records'), limit(300)))
  test('first the word, then 300 records at once, and at the end no name is left', async () => {
    await env.withSecurityRulesDisabled(async (c) => {
      const all = writeBatch(c.firestore())
      for (let i = 0; i < 299; i++) all.set(rec(c.firestore(), 'ali', `workout_${i}`), { v: 1, changed: 1, at: Timestamp.now(), data: '{}' })
      await all.commit()
    })
    const db = as('boss')
    await no(everything(db, 'ali'))
    await yes(updateDoc(doc(db, 'members', 'ali'), word()))
    await yes(updateDoc(doc(db, 'members', 'ali'), word()))
    const found = await yes(everything(db, 'ali'))
    assert.equal(found.size, 300)
    const all = writeBatch(db)
    for (const d of found.docs) all.delete(d.ref)
    await yes(all.commit())
    await yes(setDoc(doc(db, 'members', 'ali'), word()))
    await yes(setDoc(doc(db, 'members', 'ali'), word()))
    assert.deepEqual(Object.keys((await yes(getDoc(doc(as('ali'), 'members', 'ali')))).data()).sort(), ['decided', 'status'])
  })
  test('also someone who waits or is blocked, but never an owner, and never without the word first', async () => {
    const db = as('boss')
    for (const id of ['wait', 'gone']) await yes(updateDoc(doc(db, 'members', id), word()))
    await no(updateDoc(doc(db, 'members', 'boss'), word()))
    await no(setDoc(doc(db, 'members', 'ali'), word()))
  })
  test('it cannot be taken back, and the owner writes nothing into it', async () => {
    const db = as('boss')
    await yes(updateDoc(doc(db, 'members', 'ali'), word()))
    for (const status of ['approved', 'removed', 'waiting']) await no(updateDoc(doc(db, 'members', 'ali'), { status, decided: serverTimestamp() }))
    await no(setDoc(rec(db, 'ali'), record()))
    await no(setDoc(doc(db, 'members', 'ali'), { ...word(), note: 'x' }))
  })
  test('the deleted person reads and writes nothing, and may ask again only when all is deleted', async () => {
    await yes(updateDoc(doc(as('boss'), 'members', 'ali'), word()))
    const db = as('ali')
    await no(getDoc(rec(db, 'ali', 'workout_old')))
    await no(setDoc(rec(db, 'ali'), record()))
    await no(setDoc(doc(db, 'members', 'ali'), asked('ali')))
    await no(deleteDoc(doc(db, 'members', 'ali')))
    await yes(setDoc(doc(as('boss'), 'members', 'ali'), word()))
    await no(setDoc(doc(db, 'members', 'ali'), asked('ali', { status: 'approved' })))
    await no(setDoc(doc(db, 'members', 'ali'), asked('ali', { name: 'x' })))
    await no(setDoc(doc(as('sara'), 'members', 'ali'), asked('ali')))
    await yes(setDoc(doc(db, 'members', 'ali'), asked('ali')))
  })
  test('nobody else can delete an account or look into it', async () => {
    await no(updateDoc(doc(as('sara'), 'members', 'ali'), word()))
    await no(updateDoc(doc(as('ali'), 'members', 'ali'), word()))
    await yes(updateDoc(doc(as('boss'), 'members', 'ali'), word()))
    await no(everything(as('sara'), 'ali'))
    await no(deleteDoc(rec(as('sara'), 'ali', 'workout_old')))
  })
})
describe('records', () => {
  test('an approved person writes, changes and reads their own', async () => {
    const db = as('ali')
    for (const id of ['workout_0b7c', 'plan_test-plan', 'own_own-12_3', 'settings_me']) await yes(setDoc(rec(db, 'ali', id), record()))
    await yes(setDoc(rec(db, 'ali'), record({ changed: 5 })))
    await yes(getDoc(rec(db, 'ali')))
    await yes(getDoc(rec(db, 'ali', 'workout_not-there')))
    await yes(getDocs(query(collection(db, 'users', 'ali', 'records'), limit(300))))
  })
  test('many at once', async () => {
    const db = as('ali'); const all = writeBatch(db)
    for (let i = 0; i < 100; i++) all.set(rec(db, 'ali', `workout_${i}`), record())
    await yes(all.commit())
  })
  test('nobody touches the records of someone else', async () => {
    const db = as('ali')
    await no(getDoc(rec(db, 'sara', 'workout_old')))
    await no(getDocs(query(collection(db, 'users', 'sara', 'records'), limit(5))))
    await no(setDoc(rec(db, 'sara'), record()))
    await no(deleteDoc(rec(db, 'sara', 'workout_old')))
  })
  test('waiting, removed and unknown people read and write nothing', async () => {
    for (const id of ['wait', 'gone', 'new']) {
      const db = as(id)
      await no(getDoc(rec(db, id, 'workout_old')))
      await no(getDocs(query(collection(db, 'users', id, 'records'), limit(5))))
      await no(setDoc(rec(db, id), record()))
    }
    await no(getDoc(rec(nobody(), 'ali', 'workout_old')))
  })
  test('a strange record is refused', async () => {
    const db = as('ali')
    const bad = {
      'an extra field': record({ x: 1 }), 'no text': record({ data: 5 }), 'empty text': record({ data: '' }), 'too long': record({ data: 'x'.repeat(200_001) }),
      'time as text': record({ changed: '5' }), 'time below zero': record({ changed: -1 }), 'its own server time': record({ at: Timestamp.fromMillis(5) }), 'no version': (({ v: _, ...r }) => r)(record()), 'version zero': record({ v: 0 }),
    }
    for (const [name, x] of Object.entries(bad)) await no(setDoc(rec(db, 'ali'), x)).catch((e) => { throw new Error(name, { cause: e }) })
    for (const id of ['other_a', 'workout', 'workout_', 'workout_a b', `workout_${'x'.repeat(65)}`]) await no(setDoc(rec(db, 'ali', id), record())).catch((e) => { throw new Error(id, { cause: e }) })
  })
  test('the longest allowed text', () => yes(setDoc(rec(as('ali'), 'ali'), record({ data: 'x'.repeat(200_000) }))))
})
describe('leaving', () => {
  test('a person deletes everything of their own, also after being removed', async () => {
    for (const id of ['ali', 'gone', 'wait']) await yes(deleteDoc(rec(as(id), id, 'workout_old')))
    await yes(deleteDoc(doc(as('ali'), 'members', 'ali')))
    await yes(deleteDoc(doc(as('wait'), 'members', 'wait')))
  })
  test('a removed person cannot delete the decision and ask again', () => no(deleteDoc(doc(as('gone'), 'members', 'gone'))))
  test('nobody deletes someone else', () => no(deleteDoc(doc(as('ali'), 'members', 'sara'))))
})
test('everything else is closed', async () => {
  for (const db of [as('ali'), as('boss'), nobody()]) {
    await no(getDoc(doc(db, 'config', 'owner')))
    await no(setDoc(doc(db, 'anything', 'x'), { a: 1 }))
    await no(setDoc(doc(db, 'users', 'ali'), { a: 1 }))
    await no(setDoc(doc(db, 'users/ali/records/workout_a/more/x'), { a: 1 }))
  }
})
