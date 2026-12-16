import { useMemo } from 'react'
import { useCompareStore } from '../store/useCompareStore'
import { useTreeStore } from '../store/useTreeStore'
import { useSelectionStore } from '../store/useSelectionStore'
import { CompareColumn } from './CompareColumn'
import { getAncestryChain } from '../lib/ancestry'
import { estimateContextTokens } from '../lib/contextEstimate'
import { stationSummary } from '../lib/stationSummary'

export function CompareStage() {
  const anchorId = useCompareStore((s) => s.anchorId)
  const excludedIds = useCompareStore((s) => s.excludedIds)
  const toggle = useCompareStore((s) => s.toggle)
  const openCompare = useCompareStore((s) => s.openCompare)
  const selectedNodeId = useSelectionStore((s) => s.selectedNodeId)
  const nodes = useTreeStore((s) => s.nodes)

  const forks = useMemo(
    () => Array.from(nodes.values()).filter((n) => n.childrenIds.length >= 2),
    [nodes],
  )

  const effectiveAnchorId = anchorId ?? selectedNodeId ?? forks[0]?.childrenIds[0] ?? null
  const anchor = effectiveAnchorId ? nodes.get(effectiveAnchorId) : undefined

  if (!anchor) {
    return (
      <div className="flex-1 min-h-0 flex items-center justify-center bg-[#090a0c] text-sm text-slate-500">
        Select a branch with siblings to compare.
      </div>
    )
  }

  const siblings = (
    anchor.parentId != null
      ? [...nodes.values()].filter((n) => n.parentId === anchor.parentId)
      : [anchor]
  ).sort((a, b) => a.timestamp - b.timestamp)

  const hasParent = anchor.parentId != null
  const inheritedTurns = hasParent ? getAncestryChain(nodes, anchor.parentId).length : 0
  const sharedTokens = hasParent ? estimateContextTokens(anchor.parentId as string, nodes) : 0
  const columns = siblings.filter((n) => !excludedIds.has(n.id))
  const allPromptsIdentical =
    columns.length > 1 && columns.every((n) => n.userPrompt === columns[0].userPrompt)

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#090a0c]">
      <div className="shrink-0 border-b border-[#22252e] bg-[#090a0c] px-6 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-200">Compare siblings</h2>
            <p className="text-xs text-slate-400">
              {hasParent ? (
                <>
                  Showing {columns.length} of {siblings.length} branches · {inheritedTurns} inherited turns (~
                  {sharedTokens.toLocaleString()} tokens)
                </>
              ) : (
                'Root node — nothing above it to share.'
              )}
            </p>
          </div>
          {forks.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs text-slate-500">Fork:</span>
              {forks.map((f) => {
                const isActiveFork = f.id === anchor.parentId
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      const firstChild = f.childrenIds[0]
                      if (firstChild) openCompare(firstChild)
                    }}
                    className={`rounded-md border px-2.5 py-1 text-xs transition-colors ${
                      isActiveFork
                        ? 'border-[#6e7bf2]/60 bg-[#6e7bf2]/15 text-slate-100'
                        : 'border-[#22252e] bg-[#101114] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {stationSummary(f)} ({f.childrenIds.length})
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <div className="flex gap-2 flex-wrap mt-2.5">
          {siblings.map((n, i) => (
            <label
              key={n.id}
              className="flex items-center gap-1.5 rounded-md border border-[#22252e] bg-[#101114] px-2.5 py-1 text-xs text-slate-300 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={!excludedIds.has(n.id)}
                onChange={() => toggle(n.id)}
                className="accent-[#6e7bf2]"
              />
              <span>{n.modelUsed || `#${i}`}</span>
              {n.systemPromptOverride && (
                <span className="text-[#8e98f5] truncate max-w-[12rem]">
                  · {n.systemPromptOverride.slice(0, 32)}
                </span>
              )}
            </label>
          ))}
        </div>
      </div>

      <div className="flex flex-col flex-1 min-h-0">
        {allPromptsIdentical && (
          <p className="shrink-0 mx-6 mt-3 px-3 py-2 rounded-lg border border-[#22252e] bg-[#101114] text-xs text-slate-300 whitespace-pre-wrap break-words">
            {columns[0].userPrompt}
          </p>
        )}
        <div className="flex gap-4 overflow-x-auto px-6 py-4 flex-1 min-h-0">
          {columns.map((n) => (
            <CompareColumn key={n.id} node={n} promptHidden={allPromptsIdentical} />
          ))}
        </div>
      </div>
    </div>
  )
}
