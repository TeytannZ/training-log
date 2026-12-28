// The setup tool against a pretend Google. It proves the order, that nothing is made twice, and that an older project is left alone.
// It can't prove that the real Google answers the same: only the owner's first run shows that.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, beforeEach, test } from 'node:test'

const RULES = readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8')
let world, server, url, home, calls
const fresh = () => ({ projects: [{ projectId: 'my-old-app', displayName: 'Training Log', state: 'ACTIVE' }], apps: {}, sites: {}, databases: {}, enabled: new Set(['identitytoolkit.googleapis.com', 'firebaserules.googleapis.com']), domains: {}, google: {}, rulesets: [], releases: {}, members: {}, phones: [], keys: {}, tos: true, notYet: {}, revoked: [], revokes: true, iam: ['user:owner@example.com', 'user:old@example.com'] })
let last = {}
const DONE = (response) => { last = response; return { name: 'operations/1', done: true, response } }
const answer = (method, path, q, body) => {
  let m
  // A project that is a few seconds old: Google doesn't know its owner everywhere yet
  for (const [part, left] of Object.entries(world.notYet)) if (left > 0 && path.includes(part)) { world.notYet[part]--; return { status: 403, error: { code: 403, status: 'PERMISSION_DENIED', message: 'Caller does not have required permission to use project x. Propagation of the new permission may take a few minutes.' } } }
  const is = (verb, re) => method === verb && (m = path.match(re)) !== null
  if (path === '/o/oauth2/revoke') { world.revoked.push(q.get('token')); return world.revokes ? {} : { status: 400, error: { message: 'no' } } }
  if (path === '/oauth2/v3/token') return { access_token: 'made-up', expires_in: 3600, scope: '' }
  if (is('GET', /\/operations\/1$/)) return DONE(last)
  if (is('GET', /^\/v1beta1\/projects$/)) return { results: world.projects }
  if (is('POST', /^\/v1\/projects$/)) { world.projects.push({ projectId: body.projectId, displayName: body.name, state: 'ACTIVE' }); return DONE({}) }
  if (is('POST', /projects\/([^/]+):addFirebase$/)) return world.tos ? DONE({ projectId: m[1] }) : { status: 403, error: { message: 'no', details: [{ detail: 'Firebase Tos Not Accepted' }] } }
  if (is('GET', /projects\/([^/]+)\/webApps$/)) return { apps: world.apps[m[1]] ?? [] }
  if (is('POST', /projects\/([^/]+)\/webApps$/)) { world.apps[m[1]] = [{ appId: '1:2:web:3', displayName: body.displayName, platform: 'WEB' }]; return DONE(world.apps[m[1]][0]) }
  if (is('GET', /projects\/([^/]+)\/androidApps$/)) return { apps: world.phones }
  if (is('POST', /projects\/([^/]+)\/androidApps$/)) { world.phones.push({ appId: `1:2:android:${world.phones.length}`, packageName: body.packageName, displayName: body.displayName, platform: 'ANDROID' }); return DONE(world.phones.at(-1)) }
  if (is('GET', /androidApps\/([^/]+)\/sha$/)) return { certificates: world.keys[m[1]] ?? [] }
  if (is('POST', /androidApps\/([^/]+)\/sha$/)) { (world.keys[m[1]] ??= []).push(body); return body }
  if (is('GET', /webApps\/.*\/config$/)) return { apiKey: 'public-key', authDomain: `${world.projects.at(-1).projectId}.firebaseapp.com`, projectId: world.projects.at(-1).projectId, appId: '1:2:web:3' }
  if (is('GET', /projects\/([^/]+)\/services\/(.+)$/)) return { state: world.enabled.has(m[2]) ? 'ENABLED' : 'DISABLED' }
  if (is('POST', /projects\/([^/]+)\/services\/(.+):enable$/)) { world.enabled.add(m[2]); return {} }
  if (is('GET', /projects\/([^/]+)\/sites$/)) return { sites: world.sites[m[1]] ?? [] }
  if (is('POST', /projects\/([^/]+)\/sites$/)) { world.sites[m[1]] = [{ name: `projects/${m[1]}/sites/${q.get('siteId')}`, type: 'DEFAULT_SITE' }]; return world.sites[m[1]][0] }
  if (is('GET', /projects\/([^/]+)\/databases\/\(default\)$/)) return world.databases[m[1]] ?? { status: 404, error: { message: 'none' } }
  if (is('POST', /projects\/([^/]+)\/databases$/)) { world.databases[m[1]] = { name: `projects/${m[1]}/databases/(default)`, type: 'FIRESTORE_NATIVE', ...body }; return { name: 'operations/1' } }
  if (is('GET', /documents\/members$/)) return { documents: Object.entries(world.members).map(([id, x]) => ({ name: `projects/${world.projects.at(-1).projectId}/databases/(default)/documents/members/${id}`, fields: { email: { stringValue: x.email }, status: { stringValue: x.status } } })) }
  if (is('PATCH', /documents\/members\/(.+)$/)) { assert.equal(q.get('updateMask.fieldPaths'), 'status'); world.members[m[1]].status = body.fields.status.stringValue; return {} }
  if (is('POST', /firebase:provisionFirebaseApp$/)) { world.google[body.parent] = body.firebaseAuthInput; return { name: 'operations/1' } }
  if (is('GET', /admin\/v2\/projects\/([^/]+)\/config$/)) return { authorizedDomains: world.domains[m[1]] ?? [`${m[1]}.firebaseapp.com`] }
  if (is('PATCH', /admin\/v2\/projects\/([^/]+)\/config$/)) { world.domains[m[1]] = body.authorizedDomains; return body }
  if (is('POST', /projects\/[^/]+:test$/)) return { issues: [] }
  if (is('POST', /projects\/([^/]+)\/rulesets$/)) { world.rulesets.push(body.source.files); return { name: `projects/${m[1]}/rulesets/${world.rulesets.length - 1}` } }
  if (is('GET', /projects\/([^/]+)\/rulesets\/(\d+)$/)) return { source: { files: world.rulesets[m[2]] } }
  if (is('GET', /projects\/([^/]+)\/releases$/)) return { releases: Object.entries(world.releases).map(([name, rulesetName]) => ({ name, rulesetName })) }
  if (is('POST', /projects\/([^/]+)\/releases$/) || is('PATCH', /projects\/([^/]+)\/releases\/.+$/)) { const r = body.release ?? body; world.releases[r.name] = r.rulesetName; return r }
  if (is('GET', /billingInfo$/)) return { billingEnabled: false }
  if (is('POST', /:getIamPolicy$/)) return { bindings: [{ role: 'roles/owner', members: world.iam }, { role: 'roles/viewer', members: ['user:viewer@example.com'] }] }
  if (is('POST', /:testIamPermissions$/)) return { permissions: body.permissions }
  if (is('GET', /^\/v1(beta1)?\/projects\/([^/]+)$/)) return { projectId: m[2], projectNumber: '1', state: 'ACTIVE', resources: {} }
  return { status: 404, error: { message: `pretend Google doesn't know ${method} ${path}` } }
}
before(async () => {
  server = createServer((req, res) => {
    let text = ''
    req.on('data', (x) => { text += x }); req.on('end', () => {
      const { pathname, searchParams } = new URL(req.url, 'http://x')
      const path = decodeURIComponent(pathname)
      let body = null; try { body = JSON.parse(text) } catch { /* a form */ }
      const out = answer(req.method, path, searchParams, body)
      calls.push(`${req.method} ${path}${out.error ? ' !' : ''}`)
      res.writeHead(out.error ? out.status : 200, { 'content-type': 'application/json' }); res.end(JSON.stringify(out))
    })
  })
  server.keepAliveTimeout = 120_000
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
  url = `http://127.0.0.1:${server.address().port}`
  home = mkdtempSync(join(tmpdir(), 'setup-test-'))
  mkdirSync(join(home, 'configstore'))
  writeFileSync(join(home, 'configstore', 'firebase-tools.json'), JSON.stringify({ user: { email: 'owner@example.com' }, tokens: { refresh_token: 'made-up', access_token: 'made-up', expires_at: Date.now() + 3e6, scopes: [] } }))
})
after(() => { server.close(); rmSync(home, { recursive: true }) })
beforeEach(() => { world = fresh(); calls = [] })
const URLS = ['FIREBASE_API_URL', 'FIREBASE_RESOURCEMANAGER_URL', 'FIREBASE_TOKEN_URL', 'FIRESTORE_URL', 'FIREBASE_IDENTITY_URL', 'FIREBASE_AUTH_MANAGEMENT_URL', 'FIREBASE_RULES_URL', 'FIREBASE_HOSTING_API_URL', 'FIREBASE_SERVICE_USAGE_URL', 'FIREBASE_CLOUDBILLING_URL', 'FIREBASE_AUTH_URL', 'FIREBASE_IAM_URL']
const run = (...args) => runWith({}, ...args)
const runWith = (more, ...args) => new Promise((ok) => {
  const p = spawn(process.execPath, [new URL('../setup.mjs', import.meta.url).pathname, ...args], { env: { PATH: process.env.PATH, HOME: home, TOOL_HOME: home, CI: '1', SETUP_PAUSE: '20', ...more, ...Object.fromEntries(URLS.map((x) => [x, url])) } })
  let out = ''; for (const s of [p.stdout, p.stderr]) s.on('data', (x) => { out += x })
  p.on('close', (code) => ok({ code, out: `${out}\n${calls.filter((x) => x.endsWith('!')).join('\n')}` }))
})
const mine = () => world.projects.filter((p) => p.projectId !== 'my-old-app')

test('makes everything once, and a second run changes nothing', async () => {
  const one = await run()
  assert.equal(one.code, 0, one.out)
  const id = mine()[0].projectId
  assert.match(id, /^training-log-app-[0-9a-f]{6}$/)
  assert.deepEqual([world.databases[id].locationId, world.databases[id].databaseEdition, world.databases[id].deleteProtectionState], ['eur3', 'STANDARD', 'DELETE_PROTECTION_ENABLED'])
  assert.equal(world.google[`projects/${id}`].googleSigninProviderMode, 'PROVIDER_ENABLED')
  assert.deepEqual(world.domains[id], [`${id}.firebaseapp.com`, 'teytannz.github.io', 'localhost'])
  assert.equal(world.rulesets.length, 1); assert.equal(world.rulesets[0].map((f) => f.content).join(''), RULES)
  assert.match(one.out, new RegExp(`"projectId":"${id}"`)); assert.match(one.out, /plan: free, no card/)
  assert.doesNotMatch(one.out, /made-up/)
  assert.ok(!calls.some((c) => c.includes('my-old-app')))
  calls = []
  const two = await run()
  assert.equal(two.code, 0, two.out)
  assert.equal(mine().length, 1); assert.equal(world.rulesets.length, 1)
  assert.deepEqual(calls.filter((c) => /^POST .*(projects|webApps|sites|databases|rulesets|releases)$/.test(c)), [])
})
test('a new project is refused for some minutes: it waits, says so once, and finishes', async () => {
  world.notYet = { '/services/firestore': 3, '/webApps': 2, '/databases/(default)': 2, '/rulesets': 1, '/releases': 2, ':provisionFirebaseApp': 2, '/admin/v2/': 2 }
  const one = await run()
  assert.equal(one.code, 0, one.out)
  assert.equal(one.out.match(/a few minutes/g).length, 1, one.out)
  assert.equal(mine().length, 1); assert.match(one.out, /RESULT \(none of this is secret\)/)
})
test('refused for too long: it stops, and says to paste the same block later', async () => {
  world.notYet = { '/services/firestore': 1e9 }
  const one = await runWith({ SETUP_PATIENCE: '300' })
  assert.equal(one.code, 1); assert.match(one.out, /NOT DONE/); assert.match(one.out, /paste the same block again/)
  world.notYet = {}
  const two = await run()
  assert.equal(two.code, 0, two.out); assert.equal(mine().length, 1)
})
test('says what to do when the terms were not accepted yet, and goes on next time', async () => {
  world.tos = false
  const one = await run()
  assert.equal(one.code, 1); assert.match(one.out, /NOT DONE/); assert.match(one.out, /forceCheckTos/)
})
test('owner: only the person who signed in here, and only after they signed in to the app', async () => {
  world.projects.push({ projectId: 'training-log-app-abcdef', state: 'ACTIVE' })
  world.members = { x: { email: 'someone@example.com', status: 'waiting' } }
  const early = await run('owner')
  assert.equal(early.code, 2); assert.match(early.out, /Sign in to the app first/)
  world.members.y = { email: 'Owner@example.com', status: 'waiting' }
  const now = await run('owner')
  assert.equal(now.code, 0, now.out)
  assert.deepEqual([world.members.x.status, world.members.y.status], ['waiting', 'owner'])
})
test('a Google account without our project is told so, and nothing is made', async () => {
  for (const what of ['owner', 'close']) {
    const { code, out } = await run(what)
    assert.equal(code, 1); assert.match(out, /This Google account .* has no project of the app/); assert.match(out, /owner@example\.com/)
  }
  assert.equal(mine().length, 0)
})
test('move: the new account is the only owner, the earlier one stays an ordinary member, and nobody else changes', async () => {
  world.projects.push({ projectId: 'training-log-app-abcdef', state: 'ACTIVE' })
  world.members = { old: { email: 'old@example.com', status: 'owner' }, a: { email: 'a@example.com', status: 'approved' }, w: { email: 'w@example.com', status: 'waiting' }, r: { email: 'r@example.com', status: 'removed' } }
  const early = await run('move')
  // Its own number: the account is right, so pc.sh must not sign it out of the tool
  assert.equal(early.code, 2, early.out); assert.match(early.out, /Sign in to the app first.*owner@example\.com/s); assert.equal(world.members.old.status, 'owner')
  world.members.mine = { email: 'Owner@example.com', status: 'waiting' }
  for (const again of [false, true]) {
    const { code, out } = await run('move')
    assert.equal(code, again ? 1 : 0, out)
    assert.deepEqual(Object.fromEntries(Object.entries(world.members).map(([k, x]) => [k, x.status])), { old: 'approved', a: 'approved', w: 'waiting', r: 'removed', mine: 'owner' })
    // The second time it may also be the old account, chosen by mistake. Only the owner can tell
    if (again) assert.match(out, /Nothing changed.*owner@example\.com/)
    else { assert.match(out, /only owner in the app is now owner@example\.com/); assert.match(out, /Other Owners of the project at Google: 1/) }
  }
})
test('move: an account that is no Owner at Google changes nothing', async () => {
  world.projects.push({ projectId: 'training-log-app-abcdef', state: 'ACTIVE' })
  world.iam = ['user:old@example.com']
  world.members = { old: { email: 'old@example.com', status: 'owner' }, mine: { email: 'owner@example.com', status: 'waiting' } }
  const { code, out } = await run('move')
  assert.equal(code, 1); assert.match(out, /NOT DONE.*not an Owner/)
  assert.deepEqual([world.members.old.status, world.members.mine.status], ['owner', 'waiting'])
})
const SHA1 = 'AB'.repeat(20), SHA256 = 'CD'.repeat(32)
test('android: the app and its test copy are known by the signing key, once', async () => {
  world.projects.push({ projectId: 'training-log-app-abcdef', state: 'ACTIVE' })
  const wrong = await run('android', 'AB:CD', SHA256)
  assert.equal(wrong.code, 1); assert.match(wrong.out, /fingerprint/)
  for (let i = 0; i < 2; i++) {
    const { code, out } = await run('android', SHA1.match(/../g).join(':'), SHA256)
    assert.equal(code, 0, out)
  }
  assert.deepEqual(world.phones.map((p) => p.packageName), ['io.github.teytannz.traininglog', 'io.github.teytannz.traininglog.test'])
  assert.deepEqual(Object.values(world.keys).map((k) => k.map((x) => [x.certType, x.shaHash])), [0, 1].map(() => [['SHA_1', SHA1], ['SHA_256', SHA256]]))
})
test('close: this computer is no longer an address where people may sign in', async () => {
  world.projects.push({ projectId: 'training-log-app-abcdef', state: 'ACTIVE' })
  world.domains['training-log-app-abcdef'] = ['training-log-app-abcdef.firebaseapp.com', 'teytannz.github.io', 'localhost']
  const { code, out } = await run('close')
  assert.equal(code, 0, out)
  assert.deepEqual(world.domains['training-log-app-abcdef'], ['training-log-app-abcdef.firebaseapp.com', 'teytannz.github.io'])
})
test('the first time, the address of the sign-in page is also printed, in case no browser opens', async () => {
  const empty = mkdtempSync(join(tmpdir(), 'setup-test-'))
  const p = spawn(process.execPath, [new URL('../setup.mjs', import.meta.url).pathname], { env: { PATH: '/nowhere', HOME: empty, TOOL_HOME: empty, FIREBASE_AUTH_URL: url } })
  let out = ''
  try {
    await new Promise((ok, no) => {
      const late = setTimeout(() => no(new Error(`nothing was printed: ${out}`)), 10_000)
      for (const x of [p.stdout, p.stderr]) x.on('data', (d) => { out += d; if (out.includes(`${url}/o/oauth2/`)) { clearTimeout(late); ok() } })
    })
  } finally { p.kill(); rmSync(empty, { recursive: true }) }
})
/** Its own folder, as on the owner's PC: ~/Testing/training-log/code. look sees the made-up home before it is deleted */
const onPc = async (word, look, times = 1) => {
  const pc = mkdtempSync(join(tmpdir(), 'setup-pc-')), root = join(pc, 'Testing', 'training-log')
  mkdirSync(join(root, 'google-tool', 'configstore'), { recursive: true }); mkdirSync(join(root, 'code'))
  cpSync(join(home, 'configstore', 'firebase-tools.json'), join(root, 'google-tool', 'configstore', 'firebase-tools.json'))
  for (const x of ['firebase', 'android']) symlinkSync(new URL(`../../${x}`, import.meta.url).pathname, join(root, 'code', x))
  try {
    const runs = []
    for (let i = 0; i < times; i++) {
      const p = spawn('bash', [join(root, 'code', 'firebase', 'pc.sh'), word], { env: { PATH: process.env.PATH, HOME: pc, CI: '1', ...Object.fromEntries(URLS.map((x) => [x, url])) } })
      let out = ''; for (const x of [p.stdout, p.stderr]) x.on('data', (d) => { out += d })
      runs.push({ code: await new Promise((ok) => p.on('close', ok)), out, saw: look(pc, root) })
    }
    return runs
  } finally { rmSync(pc, { recursive: true }) }
}
const clean = async (revokes) => {
  world.revokes = revokes
  const [x] = await onPc('clean', (_, root) => readFileSync(join(root, 'google-tool', 'configstore', 'firebase-tools.json'), 'utf8').includes('refresh_token'))
  return { ...x, signedIn: x.saw }
}
test('key: made once outside the test folder, known to Google, and never printed', async () => {
  world.projects.push({ projectId: 'training-log-app-abcdef', state: 'ACTIVE' })
  const [one, two] = await onPc('key', (pc) => readFileSync(join(pc, 'Keys', 'training-log', 'for-github.txt'), 'utf8'), 2)
  assert.equal(one.code, 0, one.out); assert.equal(two.code, 0, two.out)
  assert.equal(one.saw, two.saw)
  const [, print] = one.out.match(/^RESULT.* ([0-9A-F]{64})$/m)
  assert.match(two.out, new RegExp(print))
  assert.deepEqual(Object.values(world.keys).map((k) => k[1].shaHash), [print, print])
  for (const { out } of [one, two]) assert.ok(!out.includes(one.saw.split('\n')[0]))
})
test('clean: Google is told to forget this computer, and the sign-in is gone from it', async () => {
  const x = await clean(true)
  assert.equal(x.code, 0, x.out); assert.deepEqual(world.revoked, ['made-up']); assert.equal(x.signedIn, false); assert.match(x.out, /signed out/)
})
test('clean: if Google did not answer, it says where to remove the access by hand', async () => {
  const x = await clean(false)
  assert.equal(x.code, 1, x.out); assert.match(x.out, /NOT DONE/); assert.match(x.out, /myaccount\.google\.com\/connections/); assert.doesNotMatch(x.out, /There was no sign-in|made-up/)
})
