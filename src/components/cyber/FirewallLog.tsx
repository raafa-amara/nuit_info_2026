import type { FirewallEntry } from '@/src/lib/ctf'

const COLUMNS = ['time', 'level', 'source', 'ip', 'method', 'path', 'status', 'session']

interface FirewallLogProps {
  entries: FirewallEntry[]
  caption: string
}

export function FirewallLog({ entries, caption }: FirewallLogProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-background">
      <table className="w-full min-w-[40rem] border-collapse text-left font-mono text-xs">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-muted text-muted-foreground">
          <tr>
            {COLUMNS.map(column => (
              <th key={column} scope="col" className="px-3 py-2 font-semibold">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {entries.map(entry => (
            <tr key={entry.time} className="border-t border-border">
              <td className="px-3 py-2 tabular-nums">{entry.time}</td>
              <td className="px-3 py-2">{entry.level}</td>
              <td className="px-3 py-2">{entry.source}</td>
              <td className="px-3 py-2 tabular-nums">{entry.ip}</td>
              <td className="px-3 py-2">{entry.method}</td>
              <td className="px-3 py-2">{entry.path}</td>
              <td className="px-3 py-2 tabular-nums">{entry.status}</td>
              <td className="px-3 py-2">{entry.session}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
