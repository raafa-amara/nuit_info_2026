import { useCallback, useEffect, useRef } from 'react'
import { museumActions } from '@/src/lib/store'

const SWELL_DURATION_MS = 700

export function useEventSimulator() {
  const crossingTimers = useRef<number[]>([])
  const swellTimer = useRef<number | null>(null)

  const cancelCrossing = useCallback(() => {
    crossingTimers.current.forEach(timerId => window.clearTimeout(timerId))
    crossingTimers.current = []
  }, [])

  const swell = useCallback(() => {
    museumActions.setSwelling(true)
    if (swellTimer.current !== null) window.clearTimeout(swellTimer.current)
    swellTimer.current = window.setTimeout(() => museumActions.setSwelling(false), SWELL_DURATION_MS)
  }, [])

  const startCrossing = useCallback(() => {
    cancelCrossing()
    museumActions.setCrossingRunning(true)
    const script: [number, () => void][] = [
      [0, swell],
      [1500, () => museumActions.setTunnel(true)],
      [3500, () => museumActions.setLang('en')],
      [6000, () => museumActions.setLang('fr')],
      [7000, () => museumActions.setTunnel(false)],
      [7500, () => museumActions.setCrossingRunning(false)],
    ]
    crossingTimers.current = script.map(([delay, run]) => window.setTimeout(run, delay))
  }, [cancelCrossing, swell])

  const stopCrossing = useCallback(() => {
    cancelCrossing()
    museumActions.setCrossingRunning(false)
  }, [cancelCrossing])

  useEffect(
    () => () => {
      cancelCrossing()
      if (swellTimer.current !== null) window.clearTimeout(swellTimer.current)
    },
    [cancelCrossing],
  )

  return { swell, startCrossing, stopCrossing }
}
