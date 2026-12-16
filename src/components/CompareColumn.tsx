import { useTreeStore } from '../store/useTreeStore'
import { useCatalogStore } from '../store/catalogStore'
import { useSelectionStore } from '../store/useSelectionStore'
import { useStageStore } from '../store/useStageStore'
import { MarkdownContent } from './MarkdownContent'
import { useThrottledText } from './useThrottledText'
import { turnCostUSD, formatUSD } from '../lib/pricing'
import type { TurnNode } from '../types'

/**
 * One sibling's column in {@link CompareView}. Pure rendering — the only store
 * read is this node's live streaming text.
 */
export function CompareColumn({
  node,
  promptHidden = false,
}: {
  node: TurnNode
  promptHidden?: boolean
}) {
  const live = useTreeStore((s) => s.liveText.get(node.id))
  const models = useCatalogStore((s) => s.models)
  const cost = turnCostUSD(node, models)
  const body = live ?? (node.assistantResponse || '…')
  // Compare is where this matters most: N columns streaming at once each used
  // to re-parse their full document on every token.
  const settledBody = useThrottledText(body, live !== undefined || node.status === 'streaming')

  return (
    <div
      data-node-id={node.id}
      className="flex-1 min-w-[20rem] max-w-[36rem] flex flex-col border border-[#22252e] rounded-xl bg-[#101114] overflow-hidden"
    >
      <div className="shrink-0 flex items-start justify-between gap-2 border-b border-[#22252e] px-3.5 py-2.5">
        <div className="min-w-0 flex-1">
          <div className="text-sm font-medium text-slate-200 flex items-center gap-2 flex-wrap">
            <span className="truncate">{node.modelUsed || 'unknown model'}</span>
            {node.provider && <span className="text-xs text-slate-500">{node.provider}</span>}
            {node.systemPromptOverride && (
              <span
                className="text-[10px] tracking-wide rounded bg-[#6e7bf2]/20 text-[#8e98f5] px-1.5 py-0.5 truncate max-w-[14rem]"
                title={node.systemPromptOverride.slice(0, 120)}
              >
                {node.systemPromptOverride.slice(0, 48)}
              </span>
            )}
          </div>
          {node.inputTokens != null && node.outputTokens != null && (
            <div className="text-xs text-slate-500 mt-1">
              {node.inputTokens.toLocaleString()} in · {node.outputTokens.toLocaleString()} out
              {cost != null && ` · ${formatUSD(cost)}`}
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            useSelectionStore.getState().selectAndFocus(node.id)
            useStageStore.getState().setStage('thread')
          }}
          className="shrink-0 rounded-md border border-[#22252e] bg-[#16181d] px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-[#22252e] transition-colors"
        >
          Continue →
        </button>
      </div>
      {!promptHidden && (
        <p className="shrink-0 px-3.5 py-2 text-xs text-slate-400 whitespace-pre-wrap break-words border-b border-[#22252e]/60">
          {node.userPrompt}
        </p>
      )}
      <div className="flex-1 min-h-0 min-w-0 overflow-y-auto px-3.5 py-3 text-sm text-slate-200">
        {node.status === 'error' ? (
          <p className="text-red-400 whitespace-pre-wrap break-words">
            {node.errorMessage || 'Generation failed.'}
          </p>
        ) : (
          <MarkdownContent markdown={settledBody} />
        )}
      </div>
    </div>
  )
}
