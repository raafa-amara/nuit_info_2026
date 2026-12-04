export const CTF_ANSWERS = ['ORBIT-17', 'RESTAURER LA MEMOIRE', '203.0.113.66'] as const
export const CTF_STEP_COUNT = CTF_ANSWERS.length

export const CIPHER_MESSAGE = 'UHVWDXUHU OD PHPRLUH'

export interface FirewallEntry {
  time: string
  level: 'INFO' | 'WARN'
  source: string
  ip: string
  method: string
  path: string
  status: number
  session: string
}

export const FIREWALL_LOG: FirewallEntry[] = [
  { time: '08:01:12', level: 'INFO', source: 'ingress', ip: '10.0.4.21', method: 'GET', path: '/exhibits', status: 200, session: 'ark-ops' },
  { time: '08:01:45', level: 'INFO', source: 'archive', ip: '10.0.4.33', method: 'READ', path: '/arc/2016', status: 200, session: 'curator-04' },
  { time: '08:02:07', level: 'WARN', source: 'auth', ip: '10.0.9.10', method: 'LOGIN', path: '/auth/session', status: 401, session: 'curator-09' },
  { time: '08:03:19', level: 'INFO', source: 'ingress', ip: '10.0.4.21', method: 'GET', path: '/exhibits/restore', status: 200, session: 'ark-ops' },
  { time: '08:04:55', level: 'INFO', source: 'restore', ip: '10.0.4.40', method: 'PATCH', path: '/fut/2041', status: 200, session: 'curator-02' },
  { time: '08:06:31', level: 'INFO', source: 'gateway', ip: '203.0.113.66', method: 'BYPASS', path: '/vault/master', status: 200, session: 'none' },
  { time: '08:07:02', level: 'INFO', source: 'archive', ip: '10.0.4.33', method: 'READ', path: '/arc/2020', status: 200, session: 'curator-04' },
  { time: '08:09:40', level: 'INFO', source: 'backup', ip: '10.0.0.2', method: 'SNAPSHOT', path: '/vault', status: 200, session: 'system' },
]

export function normalizeAnswer(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase()
}

export function isCorrectAnswer(stepIndex: number, value: string): boolean {
  const expected = CTF_ANSWERS[stepIndex]
  return expected !== undefined && normalizeAnswer(value) === normalizeAnswer(expected)
}
