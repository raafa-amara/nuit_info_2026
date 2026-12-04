'use client'

import { Check, Copy, Eye, EyeOff } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { useCopyToClipboard } from '@/src/hooks/useCopyToClipboard'
import { useI18n } from '@/src/hooks/useI18n'
import { createMcpConfigJson } from '@/src/lib/mcp'

export function McpConfigSnippet() {
  const { t } = useI18n()
  const { copied, copy } = useCopyToClipboard()
  const [config, setConfig] = useState(() => createMcpConfigJson())
  const [showConfig, setShowConfig] = useState(false)
  const [endpointStatus, setEndpointStatus] = useState<'checking' | 'active' | 'unavailable'>('checking')

  useEffect(() => {
    setConfig(createMcpConfigJson(window.location.origin))

    let active = true
    void fetch('/api/mcp', { method: 'GET', cache: 'no-store' })
      .then(response => {
        if (active) setEndpointStatus(response.status === 401 ? 'active' : 'unavailable')
      })
      .catch(() => {
        if (active) setEndpointStatus('unavailable')
      })

    return () => {
      active = false
    }
  }, [])

  return (
    <section aria-labelledby="mcp-config-title" className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <h3 id="mcp-config-title" className="font-heading text-xl font-semibold">
        {t('mcpConfigTitle')}
      </h3>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="outline"
          aria-expanded={showConfig}
          aria-controls="mcp-config-json"
          onClick={() => setShowConfig(visible => !visible)}
        >
          {showConfig ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
          {t(showConfig ? 'mcpHideConfig' : 'mcpShowConfig')}
        </Button>
        <p
          role="status"
          aria-live="polite"
          className={`flex items-center gap-2 text-xs ${
            endpointStatus === 'active' ? 'text-signal' : 'text-muted-foreground'
          }`}
        >
          <span
            aria-hidden="true"
            className={`size-2 rounded-full ${
              endpointStatus === 'active'
                ? 'bg-signal'
                : endpointStatus === 'unavailable'
                  ? 'bg-destructive'
                  : 'bg-muted-foreground'
            }`}
          />
          {t(
            endpointStatus === 'checking'
              ? 'mcpStatusChecking'
              : endpointStatus === 'active'
                ? 'mcpStatusActive'
                : 'mcpStatusUnavailable',
          )}
        </p>
      </div>
      <div id="mcp-config-json" hidden={!showConfig} className="mt-4 space-y-3">
        <pre className="overflow-x-auto rounded-xl bg-muted p-4 font-mono text-xs leading-relaxed">
          <code>{config}</code>
        </pre>
        <Button variant="outline" onClick={() => void copy(config)}>
          {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          {copied ? t('mcpCopied') : t('mcpCopy')}
        </Button>
      </div>
    </section>
  )
}
