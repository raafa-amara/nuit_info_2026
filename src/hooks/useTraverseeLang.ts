'use client'

import { useEffect, useRef } from 'react'
import { museumActions, useMuseumStore } from '@/src/lib/store'

export function useTraverseeLang(enabled: boolean) {
  const lang = useMuseumStore(state => state.lang)
  const langRef = useRef(lang)
  langRef.current = lang

  useEffect(() => {
    if (!enabled || !window.Traversee) return

    const unsubscribe = window.Traversee.on('lang', detail => {
      const nextLang = detail.lang
      if ((nextLang === 'fr' || nextLang === 'en') && nextLang !== langRef.current) {
        langRef.current = nextLang
        museumActions.setLang(nextLang)
      }
    })

    return unsubscribe
  }, [enabled])

  useEffect(() => {
    if (enabled && window.Traversee && window.Traversee.getLang() !== lang) {
      window.Traversee.setLang(lang)
    }
  }, [enabled, lang])
}
