const ANSWER_CHECKS = [
  {
    salt: 'cm-escape-v1-1-aece057e5a2b46de2241aa8c',
    digest: '12dfed0ccb3b975bdf95cdf4ffc39570df8ef9f83c3c28ea27560d51b72d7780',
  },
  {
    salt: 'cm-escape-v1-2-f54111b1fea3de2d94379d74',
    digest: 'cd3925496593baf37ec220e95a266cdff9db7b2df22262aca63b8955f1f512b3',
  },
  {
    salt: 'cm-escape-v1-3-a8b8aa7c101d11100b973d12',
    digest: '5e129039e03d5335e9e9fd6d01e70cc99d43ac96bda615097eb31eb8d1c136f4',
  },
  {
    salt: 'cm-escape-v1-4-f7076842860d9c09477814a6',
    digest: '348d085f40e2baf0c6fe9520acaf1af54213b773e41db6828557468192c19019',
  },
] as const

export const ESCAPE_STAGE_COUNT = ANSWER_CHECKS.length

export function normalizeEscapeAnswer(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '')
}

export async function verifyEscapeAnswer(stageIndex: number, answer: string): Promise<boolean> {
  const check = ANSWER_CHECKS[stageIndex]
  if (!check) return false
  if (!globalThis.crypto?.subtle) {
    throw new Error('Web Crypto SHA-256 is unavailable in this browser context.')
  }

  const normalized = normalizeEscapeAnswer(answer)
  const bytes = new TextEncoder().encode(`${check.salt}:${normalized}`)
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes)
  const actual = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('')

  return actual === check.digest
}
