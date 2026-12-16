import { useEffect } from 'react'
import { useSelectionStore } from '../store/useSelectionStore'
import { useTreeStore } from '../store/useTreeStore'
import { useStageStore } from '../store/useStageStore'
import { useCompareStore } from '../store/useCompareStore'
import { useReportStore } from '../store/useReportStore'
import { isTypingTarget } from '../lib/treeNav'
import { stationSummary } from '../lib/stationSummary'
import { Canvas } from './Canvas'

export function MapStage() {
  const selectedNodeId = useSelectionStore((s) => s.selectedNodeId)
  const nodes = useTreeStore((s) => s.nodes)
  const reportSelecting = useReportStore((s) => s.selecting)

  const selectedNode = selectedNodeId ? nodes.get(selectedNodeId) : undefined
  let siblingCount = 0
  if (selectedNode && selectedNode.parentId != null) {
    for (const n of nodes.values()) {
      if (n.parentId === selectedNode.parentId) siblingCount++
    }
  }
  const canCompare = siblingCount >= 2

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'Enter' && useSelectionStore.getState().selectedNodeId) {
        e.preventDefault()
        useStageStore.getState().setStage('thread')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <div className="relative flex-1 min-h-0 h-full w-full">
      <Canvas />

      {reportSelecting && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 whitespace-nowrap rounded-full border border-indigo-500/40 bg-slate-900/95 px-4 py-1.5 text-xs text-slate-200 shadow-2xl">
          <span>Click branches on the map to include in report</span>
          <button
            type="button"
            onClick={() => {
              useReportStore.getState().stopSelecting()
              useStageStore.getState().setStage('report')
            }}
            className="rounded-full bg-indigo-600 px-3 py-1 font-medium text-white hover:bg-indigo-500 transition-colors"
          >
            Back to Report
          </button>
        </div>
      )}

      {selectedNode && !reportSelecting && (
        <div
          data-testid="map-action-dock"
          className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 whitespace-nowrap rounded-2xl border border-[#22252e] bg-[#16181d]/95 px-3.5 py-2 shadow-2xl"
        >
          <span className="max-w-[240px] truncate text-xs font-medium text-slate-200 px-1">
            {stationSummary(selectedNode)}
          </span>
          <button
            type="button"
            onClick={() => useStageStore.getState().setStage('thread')}
            className="rounded-lg bg-[#6e7bf2] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#5c6ae8] transition-colors"
          >
            Open Thread →
          </button>
          <button
            type="button"
            disabled={!canCompare}
            onClick={() => {
              useCompareStore.getState().openCompare(selectedNode.id)
              useStageStore.getState().setStage('compare')
            }}
            className="rounded-lg border border-[#22252e] bg-[#101114] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-[#22252e] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Compare
          </button>
          <button
            type="button"
            aria-label="Close"
            onClick={() => useSelectionStore.getState().setSelectedNodeId(null)}
            className="rounded-lg p-1 text-slate-400 hover:bg-[#22252e] hover:text-slate-200 transition-colors"
          >
            ×
          </button>
        </div>
      )}
    </div>
  )
}
