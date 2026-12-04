import type { Metadata } from 'next'
import { EscapePage } from '@/src/components/escape/EscapePage'

export const metadata: Metadata = {
  title: 'Alerte au musée · ChronoMusée',
  description: 'Un escape game de cybersécurité entièrement simulé en quatre étapes.',
}

export default function Page() {
  return <EscapePage />
}
