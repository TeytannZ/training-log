// Sets up the server of the app in the owner's own Google account, with Google's official tool (firebase-tools).
//   node setup.mjs           makes everything. Whatever exists already is left as it is, so it can be run again at any time
//   node setup.mjs owner     makes the person who signed in here the owner of the app (after they signed in to the app once)
//   node setup.mjs move      the same for a new Google account. Whoever was the owner before becomes an ordinary member and keeps their workouts
//   node setup.mjs android SHA1 SHA256   lets the Android app and its test copy sign in. The two fingerprints name the signing key and are public
//   node setup.mjs close     before the release: people can't sign in at http://localhost any more
//   node setup.mjs leave     signs this computer out of the tool
// It never links a payment card, so the project stays on the free plan. What it prints is public, never a password or key to keep.
import { spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const need = createRequire(import.meta.url)
// The tool remembers the sign-in in a file. TOOL_HOME keeps it in our own test folder, and the browser that opens must not notice
const { TOOL_HOME, XDG_CONFIG_HOME } = process.env
if (TOOL_HOME) process.env.XDG_CONFIG_HOME = TOOL_HOME
const tool = (x) => need(`firebase-tools/lib/${x}`)
const auth = tool('auth'), projects = tool('management/projects'), apps = tool('management/apps'), hosting = tool('hosting/api')
const { requireAuth } = tool('requireAuth'), { ensure } = tool('ensureApiEnabled'), { provisionFirebaseApp } = tool('management/provisioning/provision')
const { getIamPolicy } = tool('gcp/resourceManager'), { Client } = tool('apiv2'), api = tool('api'), rules = tool('gcp/rules'), billing = tool('gcp/cloudbilling')
if (TOOL_HOME) { if (XDG_CONFIG_HOME === undefined) delete process.env.XDG_CONFIG_HOME; else process.env.XDG_CONFIG_HOME = XDG_CONFIG_HOME }
const HERE = dirname(fileURLToPath(import.meta.url))
const PREFIX = 'training-log-app-'
const NAME = 'Training Log'
/** Many countries of Europe at once, and it can never be changed later */
const PLACE = 'eur3'
/** Where people may sign in: the website, and this computer for trying it */
const SITES = ['teytannz.github.io', 'localhost']
const store = new Client({ urlPrefix: api.firestoreOrigin(), apiVersion: 'v1', auth: true })
const say = (x) => console.log(`  ${x}`)
class Stop extends Error {}
/** The Google account is the right one, only the app hasn't seen it yet */
class NotInApp extends Stop {}

/** Google needs some minutes until every part of it knows who owns a new project, and until a new service is switched on. Until then it refuses (403) */
const PAUSE = Number(process.env.SETUP_PAUSE ?? 15_000), PATIENCE = Number(process.env.SETUP_PATIENCE ?? 600_000)
const refused = (e) => [e, e.original].some((x) => x?.status === 403 || x?.context?.response?.statusCode === 403 || /HTTP Error: 403|PERMISSION_DENIED/.test(x?.message ?? ''))
let told = false
/** Every step looks first at what is already there, so it can simply be done again */
const patient = async (step) => {
  const end = Date.now() + PATIENCE
  for (;;) {
    try { return await step() } catch (e) {
      if (!refused(e)) throw e
      if (Date.now() > end) throw new Stop(`Google still refuses. Wait half an hour, then paste the same block again. Nothing is made twice.\n  ${e.message}`)
      if (!told) say('The project is new, and Google needs a few minutes to open it to you. Waiting, up to 10 minutes for each step. Leave this open')
      told = true
      await new Promise((ok) => setTimeout(ok, PAUSE))
    }
  }
}

const who = async () => {
  if (!auth.getGlobalDefaultAccount()) {
    say('Google opens in your browser now. Choose your account and allow it.')
    // Lets the tool print the address of that page, in case the browser doesn't open
    process.env.IS_FIREBASE_CLI = 'true'
    tool('logger').useConsoleLoggers()
    auth.recordCredentials(await auth.loginGoogle(true))
  }
  const { user, tokens } = auth.getGlobalDefaultAccount()
  await requireAuth({ user, tokens, projectRoot: null })
  return user.email
}
/** Only projects this tool made. An older project of the owner is never touched */
const ours = async () => (await projects.listFirebaseProjects()).find((p) => p.projectId.startsWith(PREFIX) && (p.state ?? 'ACTIVE') === 'ACTIVE')?.projectId
const project = async () => {
  const there = await ours()
  if (there) return there
  const id = PREFIX + randomBytes(3).toString('hex')
  try { await projects.createFirebaseProjectAndLog(id, { displayName: NAME }) } catch (e) {
    throw new Stop(`Google did not make the project: ${e.message}\n  Open https://console.firebase.google.com/?forceCheckTos=true in your browser, accept the terms if it asks, then paste the same block again.`)
  }
  return id
}
const app = async (id) => {
  const there = (await apps.listFirebaseApps(id, apps.AppPlatform.WEB))[0]
  return (there ?? (await apps.createWebApp(id, { displayName: NAME }))).appId
}
/** Google's sign-in window comes from this address of the project, though our website is elsewhere */
const windowSite = async (id) => { if (!(await hosting.listSites(id)).some((s) => s.type === hosting.SiteType.DEFAULT_SITE)) await hosting.createSite(id, id) }
const database = async (id) => {
  const read = async () => { try { return (await store.get(`/projects/${id}/databases/(default)`)).body } catch (e) { if (e.status === 404) return null; throw e } }
  if (await read()) return
  await store.post(`/projects/${id}/databases`, { locationId: PLACE, type: 'FIRESTORE_NATIVE', databaseEdition: 'STANDARD', deleteProtectionState: 'DELETE_PROTECTION_ENABLED' }, { queryParams: { databaseId: '(default)' } })
  for (let i = 0; i < 90; i++) { if (await read()) return; await new Promise((ok) => setTimeout(ok, 2000)) }
  throw new Stop('The database is not ready yet. Wait two minutes, then paste the same block again.')
}
const google = (id, appId, email) => provisionFirebaseApp({
  project: { parent: { type: 'existing_project', projectId: id } }, app: { platform: apps.AppPlatform.WEB, appId },
  features: { firebaseAuthInput: { googleSigninProviderMode: 'PROVIDER_ENABLED', googleSigninProviderConfig: { publicDisplayName: NAME, customerSupportEmail: email } } },
})
const RELEASE = 'cloud.firestore'
const liveRules = async (id) => {
  const set = await rules.getLatestRulesetName(id, RELEASE, await rules.listAllReleases(id))
  return set ? (await rules.getRulesetContent(set)).map((f) => f.content).join('') : null
}
const guard = async (id) => {
  const wanted = readFileSync(join(HERE, 'firestore.rules'), 'utf8')
  if ((await liveRules(id)) === wanted) return
  const r = spawnSync(process.execPath, [need.resolve('firebase-tools/lib/bin/firebase.js'), 'deploy', '--only', 'firestore:rules', '--project', id, '--non-interactive'], { cwd: HERE, encoding: 'utf8', env: { ...process.env, ...(TOOL_HOME ? { XDG_CONFIG_HOME: TOOL_HOME } : {}) } })
  if ((await liveRules(id)) !== wanted) throw new Stop(`The security rules were not accepted.\n${r.stdout}\n${r.stderr}`)
}

const make = async () => {
  const email = await who()
  const id = await project(); say(`1 of 7  project: ${id}`)
  for (const x of ['firestore', 'identitytoolkit', 'firebaserules']) await patient(() => ensure(id, `https://${x}.googleapis.com`, 'setup', true))
  const appId = await patient(() => app(id)); say('2 of 7  the website is known to it')
  await patient(() => windowSite(id)); say('3 of 7  the address of the sign-in window')
  await patient(() => database(id)); say('4 of 7  the database')
  await patient(() => guard(id)); say('5 of 7  the security rules, read back and the same as ours')
  await patient(() => google(id, appId, email)); say('6 of 7  signing in with Google')
  const domains = (await patient(() => hosting.addAuthDomains(id, SITES))) ?? []
  if (!SITES.every((x) => domains.includes(x))) throw new Stop('The website was not added to the allowed addresses.')
  say('7 of 7  the website may use it')
  const paid = await billing.checkBillingEnabled(id).catch(() => null)
  const { apiKey, authDomain, projectId } = await patient(() => apps.getAppConfig(appId, apps.AppPlatform.WEB))
  console.log('\nRESULT (none of this is secret)')
  console.log(JSON.stringify({ apiKey, authDomain, projectId, appId }))
  console.log(paid === null ? 'plan: could not be read' : paid ? 'plan: A PAYMENT CARD IS LINKED. Tell Claude' : 'plan: free, no card')
}
/** For everything after the first run. Another Google account than the one that made the project sees nothing */
const theirs = async (email) => {
  const id = await ours()
  if (!id) throw new Stop(`This Google account (${email}) has no project of the app. Is it the right one? "clean" signs it out, so another can be chosen.`)
  return id
}
const setStatus = (d, status) => store.patch(`/${d.name}`, { fields: { status: { stringValue: status } } }, { queryParams: { 'updateMask.fieldPaths': 'status' } })
/** Everybody in the app, and the person who signed in here */
const people = async (id, email) => {
  const { documents = [] } = (await store.get(`/projects/${id}/databases/(default)/documents/members`, { queryParams: { pageSize: '300' } })).body
  const mine = documents.find((d) => d.fields.email?.stringValue?.toLowerCase() === email.toLowerCase())
  if (!mine) throw new NotInApp(`Sign in to the app first. It has not seen ${email} yet.\n  Open ${process.env.APP_AT ?? 'the app'} in your browser, sign in there with ${email}, and wait until it says "وصل طلبك" (your request arrived).`)
  return { mine, others: documents.filter((d) => d !== mine) }
}
const owner = async () => {
  const email = await who()
  await setStatus((await people(await theirs(email), email)).mine, 'owner')
  console.log('\nRESULT\nYou are the owner now. Close the app and open it again.')
}
const move = async () => {
  const email = await who()
  const id = await theirs(email)
  const owners = ((await getIamPolicy(id)).bindings ?? []).filter((b) => b.role === 'roles/owner').flatMap((b) => b.members)
  const others = owners.filter((x) => x.toLowerCase() !== `user:${email.toLowerCase()}`)
  if (others.length === owners.length) throw new Stop(`This Google account (${email}) is not an Owner of ${id} at Google. Nothing was changed.`)
  const all = await people(id, email)
  const before = all.others.filter((d) => d.fields.status?.stringValue === 'owner')
  if (before.length === 0 && all.mine.fields.status?.stringValue === 'owner') throw new Stop(`Nothing changed: the only owner in the app is ${email} already. If this is the new address, all is well. If it is the old one, choose the new one next time.`)
  // The new one first, so there is never a moment without an owner
  await setStatus(all.mine, 'owner')
  for (const d of before) await setStatus(d, 'approved')
  console.log(`\nRESULT\nThe only owner in the app is now ${email}. Earlier owners who are ordinary members now: ${before.length}\nOther Owners of the project at Google: ${others.length}`)
}
const PHONES = [['io.github.teytannz.traininglog', NAME], ['io.github.teytannz.traininglog.test', `${NAME} Test`]]
const android = async () => {
  const prints = process.argv.slice(3, 5).map((x) => x.replaceAll(':', '').toUpperCase())
  if (!/^[0-9A-F]{40}$/.test(prints[0]) || !/^[0-9A-F]{64}$/.test(prints[1])) throw new Stop('The fingerprints of the signing key are missing or not whole.')
  const id = await theirs(await who())
  const there = await apps.listFirebaseApps(id, apps.AppPlatform.ANDROID)
  for (const [packageName, displayName] of PHONES) {
    const { appId } = there.find((x) => x.packageName === packageName) ?? (await apps.createAndroidApp(id, { packageName, displayName }))
    const known = (await patient(() => apps.listAppAndroidSha(id, appId))).map((x) => x.shaHash.toUpperCase())
    for (const [i, certType] of ['SHA_1', 'SHA_256'].entries()) if (!known.includes(prints[i])) await patient(() => apps.createAppAndroidSha(id, appId, { shaHash: prints[i], certType }))
    say(`${displayName}: known`)
  }
  console.log('\nRESULT\nThe Android app may sign in now.')
}
const close = async () => {
  const left = await hosting.removeAuthDomain(await theirs(await who()), 'localhost')
  if (left?.includes('localhost')) throw new Stop('localhost is still allowed.')
  console.log('\nRESULT\nOnly the website may be used to sign in now.')
}
const leave = async () => {
  const account = auth.getGlobalDefaultAccount()
  // The tool's own message would show the secret sign-in, so it is never passed on
  try { if (account) await auth.logout(account.tokens.refresh_token) } catch { throw new Stop('This computer forgot the sign-in, but Google did not confirm it.\n  Open https://myaccount.google.com/connections, choose "Firebase CLI" and remove its access.') }
  console.log('\nRESULT\nThis computer is signed out of the tool.')
}
const what = { undefined: make, owner, move, android, close, leave }[process.argv[2]]
try { if (!what) throw new Stop('Use: node setup.mjs, or with owner, move, android, close or leave'); await what(); process.exit(0) } catch (e) {
  console.log(`\nRESULT\nNOT DONE: ${e.message}`)
  // The reason Google gave. It holds no key
  const why = e.original?.message ?? e.context?.body?.error?.message
  if (why && why !== e.message) console.log(`why: ${why}`)
  process.exit(e instanceof NotInApp ? 2 : 1)
}
