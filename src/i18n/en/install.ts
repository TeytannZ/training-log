// Words for putting the app on the home screen.
export const INSTALL = {
  title: 'Install it', line: 'The browser bar goes away, and it opens without internet.', go: 'Install the app', stay: 'Stay in the browser', inChrome: 'Open in Chrome', copy: 'Copy the link', copied: 'Link copied',
  done: 'It is installed', doneLine: 'From now on, open it with its icon.', noIcon: 'No icon?',
  noIconText: ['Wait half a minute, then look for it among your apps.', 'Xiaomi phones may block it. Open the phone settings, then Apps, then Chrome, then Other permissions, and allow home screen shortcuts. Then install it again.'],
  how: {
    ask: ['Your device asks you once. Say yes.'],
    menu: ['Open the browser menu, the three dots.', 'Pick "Install" or "Add to Home screen".'],
    iphone: ['Tap the share button. If you do not see it, tap the three dots first.', 'Scroll down a little and pick "Add to Home Screen".', 'Tap "Add".'],
    computer: ['Look for the install sign at the end of the address bar, or in the browser menu.'],
    mac: ['In the File menu, pick "Add to Dock".'],
    inside: ['You opened the link inside another app, and it cannot be installed from here.'],
    insideIphone: ['You opened the link inside another app, and it cannot be installed from here.', 'Copy the link and open it in Safari.'],
    other: ['This browser may not be able to install it. Open the website in Chrome or Edge.'],
  },
  android: {
    title: 'Android app', line: 'It rings when the rest is over, even when the phone is locked.', go: 'Download the app',
    steps: ['Download the file, then open it.', 'The phone asks whether to allow installing from here. Allow it.', 'Sign in with the same account, and your workouts are there.'],
  },
}
