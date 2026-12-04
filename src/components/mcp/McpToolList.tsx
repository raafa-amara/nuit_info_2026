'use client'

import { useI18n } from '@/src/hooks/useI18n'
import { MCP_CROSSING_TOOL, MCP_TOOLS } from '@/src/lib/mcp'
import { pick } from '@/src/lib/text'

export function McpToolList() {
  const { lang, t } = useI18n()
  const tools =
    process.env.NEXT_PUBLIC_MCP_CROSSING_BRIDGE === 'true'
      ? [...MCP_TOOLS, MCP_CROSSING_TOOL]
      : MCP_TOOLS

  return (
    <section aria-labelledby="mcp-tools-title">
      <h3 id="mcp-tools-title" className="font-heading text-xl font-semibold">
        {t('mcpToolsTitle')}
      </h3>
      <ul className="mt-4 space-y-3">
        {tools.map(tool => (
          <li key={tool.name} className="rounded-2xl border border-border bg-card p-5">
            <p className="font-mono text-sm font-semibold text-primary">{tool.name}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{pick(tool.description, lang)}</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {tool.parameters.map(parameter => (
                <li key={parameter} className="rounded-md bg-muted px-2 py-1 font-mono text-xs">
                  {parameter}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  )
}
