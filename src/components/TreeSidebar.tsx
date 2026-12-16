import { useMemo } from 'react'
import { GitBranch } from 'lucide-react'
import { useTreeStore } from '../store/useTreeStore'
import { useSelectionStore } from '../store/useSelectionStore'
import { useStageStore } from '../store/useStageStore'
import { stationSummary } from '../lib/stationSummary'
import type { TurnNode } from '../types'

interface FlatRow {
  node: TurnNode
  depth: number
}

function flattenTree(nodes: Map<string, TurnNode>): FlatRow[] {
  const roots = Array.from(nodes.values())
    .filter((n) => n.parentId == null)
    .sort((a, b) => a.timestamp - b.timestamp)
  const rows: FlatRow[] = []
  const visit = (node: TurnNode, depth: number) => {
    rows.push({ node, depth })
    const children = node.childrenIds
      .map((id) => nodes.get(id))
      .filter((n): n is TurnNode => Boolean(n))
    for (const child of children) visit(child, depth + 1)
  }
  for (const r of roots) visit(r, 0)
  return rows
}

export function TreeSidebar() {
  const nodes = useTreeStore((s) => s.nodes)
  const selectedNodeId = useSelectionStore((s) => s.selectedNodeId)
  const sidebarTab = useStageStore((s) => s.sidebarTab)
  const setSidebarTab = useStageStore((s) => s.setSidebarTab)

  const rows = useMemo(() => flattenTree(nodes), [nodes])

  return (
    <aside className="w-64 shrink-0 border-r border-[#22252e] bg-[#101114] flex flex-col min-h-0">
      <div className="shrink-0 flex items-center justify-between gap-2 border-b border-[#22252e] px-3 py-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          BRANCHES ({rows.length})
        </span>
        <div className="flex items-center rounded-md border border-[#22252e] bg-[#090a0c] p-0.5 gap-0.5">
          <button
            type="button"
            onClick={() => setSidebarTab('outline')}
            className={`rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
              sidebarTab === 'outline'
                ? 'bg-[#16181d] text-slate-100'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Outline
          </button>
          <button
            type="button"
            onClick={() => setSidebarTab('graph')}
            className={`rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
              sidebarTab === 'graph'
                ? 'bg-[#16181d] text-slate-100'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Graph
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto p-2 space-y-0.5">
        {rows.map(({ node, depth }) => {
          const active = node.id === selectedNodeId
          const shortModel = node.modelUsed.split('/').pop() || node.modelUsed
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => useSelectionStore.getState().selectAndFocus(node.id)}
              style={{ paddingLeft: `${8 + depth * 12}px` }}
              className={`w-full flex items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-xs transition-colors ${
                active
                  ? 'bg-[#6e7bf2]/15 text-slate-100 ring-1 ring-[#6e7bf2]/40'
                  : 'text-slate-300 hover:bg-[#16181d]'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                  active ? 'bg-[#6e7bf2]' : 'bg-slate-600'
                }`}
              />
              {sidebarTab === 'graph' && node.childrenIds.length > 1 && (
                <GitBranch size={11} className="shrink-0 text-slate-500" />
              )}
              <span className="truncate flex-1">{stationSummary(node)}</span>
              {shortModel && (
                <span className="shrink-0 max-w-[76px] truncate text-[10px] text-slate-500">
                  {shortModel}
                </span>
              )}
            </button>
          )
        })}
      </div>

      <div className="shrink-0 flex items-center justify-between border-t border-[#22252e] px-3 py-2 text-[11px] text-slate-500">
        <span>Select text to branch</span>
        <kbd className="rounded border border-[#22252e] bg-[#16181d] px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
          [
        </kbd>
      </div>
    </aside>
  )
}
