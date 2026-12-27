// The very first opening: the film, then installing. Installing comes before signing in, because an iPhone keeps the two apart
// and would ask to sign in twice.
import { useState } from 'react'
import { shouldAsk } from '../../platform/install'
import { Install } from '../install/Install'
import { Intro } from './Intro'

export const Welcome = ({ onEnd }: { onEnd: () => void }) => {
  const [install, setInstall] = useState(false)
  return install ? <Install onEnd={onEnd} /> : <Intro onEnd={() => (shouldAsk('first') ? setInstall(true) : onEnd())} />
}
