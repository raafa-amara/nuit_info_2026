'use client'

import { McpConfigSnippet } from '@/src/components/mcp/McpConfigSnippet'
import { McpPlayground } from '@/src/components/mcp/McpPlayground'
import { McpToolList } from '@/src/components/mcp/McpToolList'
import { useI18n } from '@/src/hooks/useI18n'

export function McpView() {
  const { t } = useI18n()

  return (
    <section aria-labelledby="mcp-title" className="space-y-10">
      <header className="max-w-3xl">
        <h2 id="mcp-title" className="font-heading text-3xl font-bold text-balance sm:text-4xl">
          {t('mcpTitle')}
        </h2>
        <p className="mt-4 leading-relaxed text-muted-foreground">{t('mcpIntro')}</p>
      </header>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <McpToolList />
        <div className="space-y-8">
          <McpPlayground />
          <McpConfigSnippet />
        </div>
      </div>
    </section>
  )
}
