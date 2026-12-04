import { useSyncExternalStore } from 'react'
import { useMuseumStore } from '@/src/lib/store'

function subscribeToNetwork(onChange: () => void) {
  window.addEventListener('online', onChange)
  window.addEventListener('offline', onChange)
  return () => {
    window.removeEventListener('online', onChange)
    window.removeEventListener('offline', onChange)
  }
}

function readOnline(): boolean {
  return navigator.onLine
}

export function useNetworkOnline(): boolean {
  return useSyncExternalStore(subscribeToNetwork, readOnline, () => true)
}

export function useIsOffline(): boolean {
  const online = useNetworkOnline()
  const simulatedOffline = useMuseumStore(state => state.simulatedOffline)
  return simulatedOffline || !online
}
