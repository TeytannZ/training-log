// The public settings of our Firebase project. They are not secret: they only say where the server is.
// What people may read or write there is decided by firebase/firestore.rules.
export interface ServerSettings { apiKey: string; authDomain: string; projectId: string; appId: string
  /** Names our server when Android asks Google who the person is */
  client?: string }

/** The four values that firebase/setup.mjs prints. null: there is no server yet, and the app works on this phone only, without signing in */
const REAL: ServerSettings | null = {
  apiKey: 'AIzaSyC54vxApFgOOHEFjL3_Dft2W3lkg0NFYtw',
  authDomain: 'training-log-app-ba6619.firebaseapp.com',
  projectId: 'training-log-app-ba6619',
  appId: '1:222549678506:web:24e3a3cb3e39d2b05373d3',
  client: '222549678506-82vjilbqvau4ak686vdt99oinsbh9k49.apps.googleusercontent.com',
}

/** Built with "--mode emulator": Google's test server on this computer, with made-up people */
export const EMULATOR = import.meta.env.MODE === 'emulator'
const TEST: ServerSettings = { apiKey: 'made-up', authDomain: 'demo-training-log.firebaseapp.com', projectId: 'demo-training-log', appId: 'made-up' }
/** Built with "--mode alone": tests of everything else, which must never reach the real server */
export const SERVER: ServerSettings | null = EMULATOR ? TEST : import.meta.env.MODE === 'alone' ? null : REAL
/** The Android app's file. Offered to people only once a first version is really there: then write true here */
const RELEASED = false
export const ANDROID_FILE = RELEASED || SERVER !== REAL ? 'https://github.com/TeytannZ/training-log/releases/latest/download/training-log.apk' : null
