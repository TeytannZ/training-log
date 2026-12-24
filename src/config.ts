// The public settings of our Firebase project. They are not secret: they only say where the server is.
// What people may read or write there is decided by firebase/firestore.rules.
export interface ServerSettings { apiKey: string; authDomain: string; projectId: string; appId: string }

/** The four values that firebase/setup.mjs prints. null: there is no server yet, and the app works on this phone only, without signing in */
const REAL: ServerSettings | null = null

/** Built with "--mode emulator": Google's test server on this computer, with made-up people */
export const EMULATOR = import.meta.env.MODE === 'emulator'
const TEST: ServerSettings = { apiKey: 'made-up', authDomain: 'demo-training-log.firebaseapp.com', projectId: 'demo-training-log', appId: 'made-up' }
/** Built with "--mode alone": tests of everything else, which must never reach the real server */
export const SERVER: ServerSettings | null = EMULATOR ? TEST : import.meta.env.MODE === 'alone' ? null : REAL
