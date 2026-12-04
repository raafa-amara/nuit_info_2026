import { useCallback } from 'react'
import { type MessageKey, translate } from '@/src/lib/i18n'
import { useMuseumStore } from '@/src/lib/store'

export function useI18n() {
  const lang = useMuseumStore(state => state.lang)
  const t = useCallback(
    (key: MessageKey, values?: Record<string, string | number>) => translate(lang, key, values),
    [lang],
  )
  return { lang, t }
}
