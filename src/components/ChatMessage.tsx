import { memo } from 'react'
import { useTreeStore } from '../store/useTreeStore'
import { useCatalogStore } from '../store/catalogStore'
import { MarkdownContent } from './MarkdownContent'
import { MessageActions } from './MessageActions'
import { useThrottledText } from './useThrottledText'
import { turnCostUSD, formatUSD } from '../lib/pricing'
import type { TurnNode } from '../types'

interface ChatMessageProps {
  node: TurnNode
  isActive: boolean
  onSelect: (id: string) => void
}

/**
 * One turn of the ancestry stream: an optional right-aligned user bubble and a
 * left-aligned assistant bubble with full Markdown + token telemetry. Clicking
 * anywhere in the turn selects its node.
 */
export const ChatMessage = memo(function ChatMessage({ node, isActive, onSelect }: ChatMessageProps) {
  const liveText = useTreeStore((s) => s.liveText.get(node.id))
  const isStreaming = liveText !== undefined || node.status === 'streaming'
  const answer = liveText !== undefined ? liveText : node.assistantResponse
  // In-flight text settles on a throttle so a long response doesn't re-parse
  // its whole Markdown document on every token; the final text is published
  // the moment streaming stops.
  const settledAnswer = useThrottledText(answer, isStreaming)

  const models = useCatalogStore((s) => s.models)
  const hasTokens = node.inputTokens != null && node.outputTokens != null
  const cost = turnCostUSD(node, models)

  return (
    <div
      onClick={() => onSelect(node.id)}
      className={`cursor-pointer rounded-lg px-3 py-3 space-y-3 transition-colors ${
        isActive ? 'bg-[#101114]/70' : 'hover:bg-[#101114]/40'
      }`}
      data-testid="chat-message"
      data-node-id={node.id}
    >
      {node.userPrompt && (
        <div className="border-l-2 border-[#6e7bf2]/70 pl-3 py-0.5 text-sm font-medium text-slate-100 whitespace-pre-wrap break-words">
          {node.userPrompt}
        </div>
      )}

      {(answer || isStreaming || node.status === 'error' || node.userPrompt) && (
        <div className="text-slate-200 leading-relaxed">
          {node.status === 'error' && node.errorMessage ? (
            <p className="text-xs text-red-300 whitespace-pre-wrap break-words">⚠ {node.errorMessage}</p>
          ) : (
            <MarkdownContent markdown={settledAnswer || '…'} />
          )}
          <div className="mt-2 flex items-center gap-2 text-[11px] text-slate-500">
            <span>{node.modelUsed}</span>
            {isStreaming && <span className="text-cyan-400 animate-pulse">streaming…</span>}
            {!isStreaming && hasTokens && (
              <span>
                {node.inputTokens!.toLocaleString()} in · {node.outputTokens!.toLocaleString()} out tokens
                {cost != null && ` · ${formatUSD(cost)}`}
              </span>
            )}
            <span className="ml-auto">
              <MessageActions node={node} isActive={isActive} />
            </span>
          </div>
        </div>
      )}
    </div>
  )
})
