import { useCallback, useMemo } from 'react'
import { useIsOffline } from '@/src/hooks/useNetwork'
import { buildExhibitRecords, type ExhibitRecord } from '@/src/lib/exhibits'
import { museumActions, useMuseumStore } from '@/src/lib/store'
import type { ContributionInput } from '@/src/types/museum'

export function useExhibitRecords(): ExhibitRecord[] {
  const contributions = useMuseumStore(state => state.visitorContributions)
  const integrity = useMuseumStore(state => state.integrity)
  return useMemo(() => buildExhibitRecords(contributions, integrity), [contributions, integrity])
}

export function useExhibitActions() {
  const offline = useIsOffline()
  const restore = useCallback(
    (exhibitId: string) => museumActions.restoreExhibit(exhibitId, offline),
    [offline],
  )
  const contribute = useCallback(
    (input: ContributionInput) => museumActions.addContribution(input, offline),
    [offline],
  )
  return { restore, contribute }
}
