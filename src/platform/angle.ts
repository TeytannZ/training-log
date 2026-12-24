// The phone's own tilt sensor. Lying on a bench, it says how steep the bench is.
const RAD = Math.PI / 180
/** The slope of the surface the phone lies on, whichever way it is turned. front and side are the two tilts the browser gives */
export const slopeOf = (front: number, side: number): number => Math.acos(Math.min(1, Math.abs(Math.cos(front * RAD) * Math.cos(side * RAD)))) / RAD

type Ask = { requestPermission?: () => Promise<string> }
/** Tells the slope again and again. Some phones ask the person first, so call it from a tap. Gives back how to stop */
export const watchSlope = (tell: (degrees: number) => void): (() => void) => {
  const read = (e: DeviceOrientationEvent): void => { if (e.beta !== null && e.gamma !== null) tell(Math.round(slopeOf(e.beta, e.gamma))) }
  let on = true
  const begin = (): void => { if (on) addEventListener('deviceorientation', read) }
  const ask = typeof DeviceOrientationEvent === 'undefined' ? undefined : (DeviceOrientationEvent as unknown as Ask).requestPermission
  if (ask) ask.call(DeviceOrientationEvent).then((said) => { if (said === 'granted') begin() }).catch(() => {})
  else begin()
  return () => { on = false; removeEventListener('deviceorientation', read) }
}
