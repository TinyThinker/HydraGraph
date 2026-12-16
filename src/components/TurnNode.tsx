import { memo } from 'react'
import { Handle, Position, type NodeProps, type Node } from '@xyflow/react'
import {
  GitBranch,
  ChevronRight,
  ChevronDown,
  History,
  Check,
} from 'lucide-react'
import { TurnRoleIcon } from './TurnRoleIcon'
import { useTreeStore, collectSubtreeIds } from '../store/useTreeStore'
import { useSettingsStore } from '../store/settingsStore'
import { useReportStore } from '../store/useReportStore'
import { useSelectionStore } from '../store/useSelectionStore'
import { useStageStore } from '../store/useStageStore'
import { useRenderTally } from '../lib/renderTally'
import { stationSummary, stationQuote } from '../lib/stationSummary'
import { PillActions } from './PillActions'
import type { TurnNodeData } from '../types'

const STALE_SENTENCE =
  'An ancestor changed after this answer was generated — it may be out of date.'

const statusRing: Record<string, string> = {
  idle: 'ring-1 ring-[#22252e]',
  streaming: 'ring-2 ring-cyan-400 animate-pulse',
  error: 'ring-2 ring-red-500',
}

// Compact navigational "station pill" for the Map stage.
export const TurnNodeComponent = memo(function TurnNodeComponent({
  data,
  selected,
}: NodeProps<Node<TurnNodeData>>) {
  useRenderTally(data.id)
  const liveText = useTreeStore((s) => s.liveText.get(data.id))
  const defaultModel = useSettingsStore((s) => s.settings.defaultModel)
  const toggleCollapse = useTreeStore((s) => s.toggleCollapse)
  const hiddenCount = useTreeStore((s) =>
    data.isCollapsed || data.childrenIds.length > 0
      ? collectSubtreeIds(data.id, s.nodes).size - 1
      : 0,
  )

  // One boolean each, so ticking a branch re-renders only the pills it touches.
  const reportMode = useReportStore((s) => s.selecting)
  const ticked = useReportStore((s) => s.leafIds.includes(data.id))
  const onTickedPath = useReportStore((s) => s.includedIds.has(data.id))

  const roleLabel =
    data.parentId === null ? 'Root' : data.userPrompt.trim() ? 'You' : 'Assistant'
  const rawModel = data.modelUsed.trim() || defaultModel
  const modelRef = data.providerOverride === 'ollama' ? `ollama/${rawModel}` : rawModel
  const quote = stationQuote(data)
  const branchCount = data.childrenIds.length
  const showCollapse = data.isCollapsed || branchCount > 0

  return (
    <div
      onDoubleClick={() => {
        useSelectionStore.getState().selectAndFocus(data.id)
        useStageStore.getState().setStage('thread')
      }}
      // Capture phase, so React Flow's own click-to-select never sees it.
      // Buttons inside the pill (collapse, actions) keep working.
      onClickCapture={(e) => {
        if (!reportMode || (e.target as HTMLElement).closest('button')) return
        e.stopPropagation()
        useReportStore.getState().toggle(data.id)
      }}
      data-has-token={liveText ? 'true' : undefined}
      data-report-ticked={ticked ? 'true' : undefined}
      className={`relative flex h-full w-full flex-col justify-center gap-1 rounded-xl border border-[#22252e] bg-[#16181d] px-3.5 py-2 shadow-lg ${
        statusRing[data.status] ?? statusRing.idle
      } ${selected ? 'ring-2 ring-[#6e7bf2] border-[#6e7bf2]' : ''} ${data.stale ? 'opacity-70' : ''} ${
        ticked ? 'outline outline-2 outline-offset-2 outline-[#6e7bf2]' : onTickedPath ? 'outline outline-1 outline-offset-2 outline-[#6e7bf2]/50' : ''
      } ${reportMode ? 'cursor-pointer' : ''}`}
    >
      <Handle type="target" position={Position.Top} className="!border-[#101114] !bg-[#6e7bf2]" />

      <div className="flex items-center justify-between gap-1.5 min-w-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <TurnRoleIcon data={data} />
          <span className="truncate text-[11px] text-slate-400" title={modelRef}>
            {modelRef}
          </span>
          {data.stale && <History size={10} className="shrink-0 text-amber-400" />}
        </div>
        {branchCount > 1 && (
          <span className="flex shrink-0 items-center gap-0.5 rounded-md bg-[#6e7bf2]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#8e98f5]">
            <GitBranch size={10} /> {branchCount}
          </span>
        )}
      </div>

      <div className="line-clamp-2 text-[13px] font-medium leading-[1.3] text-slate-100">
        {stationSummary(data)}
      </div>

      {quote && (
        <div className="truncate text-[10px] leading-tight italic text-slate-400" title={quote}>
          “{quote}”
        </div>
      )}

      {data.systemPromptOverride && (
        <div
          className="truncate text-[10px] leading-tight text-amber-300/90"
          title={data.systemPromptOverride}
        >
          {data.systemPromptOverride.slice(0, 48)}
        </div>
      )}

      <div className="sr-only text-slate-400">
        <span>{roleLabel}</span>
      </div>

      {showCollapse && (
        <button
          onClick={() => toggleCollapse(data.id)}
          title={data.isCollapsed ? `Show ${hiddenCount} hidden` : 'Collapse subtree'}
          className="nodrag absolute -bottom-2.5 left-1/2 -translate-x-1/2 z-10 flex h-5 w-5 items-center justify-center rounded-full border border-[#22252e] bg-[#16181d] text-slate-400 shadow transition-colors hover:text-slate-200"
        >
          {data.isCollapsed ? <ChevronRight size={12} /> : <ChevronDown size={12} />}
        </button>
      )}

      {ticked && (
        <span
          aria-label="In report"
          className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-500 text-white"
        >
          <Check size={10} strokeWidth={3} />
        </span>
      )}

      {data.stale && <span className="sr-only">{STALE_SENTENCE}</span>}

      <PillActions node={data} selected={selected} />

      <Handle type="source" position={Position.Bottom} className="!border-slate-800 !bg-indigo-500" />
    </div>
  )
})
