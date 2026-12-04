import { useCallback, useEffect, useRef, useState } from 'react'

const COPIED_DURATION_MS = 2000

export function useCopyToClipboard() {
  const [copied, setCopied] = useState(false)
  const resetTimer = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (resetTimer.current !== null) window.clearTimeout(resetTimer.current)
    },
    [],
  )

  const copy = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      if (resetTimer.current !== null) window.clearTimeout(resetTimer.current)
      resetTimer.current = window.setTimeout(() => setCopied(false), COPIED_DURATION_MS)
    } catch {
      setCopied(false)
    }
  }, [])

  return { copied, copy }
}
