import { useEffect, useMemo, useState } from 'react'
import { Map as MapIcon, PanelLeft, SlidersHorizontal } from 'lucide-react'
import { useTreeStore } from '../store/useTreeStore'
import { useSelectionStore } from '../store/useSelectionStore'
import { useStageStore } from '../store/useStageStore'
import { getAncestryChain } from '../lib/ancestry'
import { isTypingTarget } from '../lib/treeNav'
import { stationSummary } from '../lib/stationSummary'
import { useActiveNodeId } from './useActiveNodeId'
import { TreeSidebar } from './TreeSidebar'
import { ChatStreamView } from './ChatStreamView'
import { ChatInputBar } from './ChatInputBar'
import { NodeDispatchControls } from './NodeDispatchControls'

export function ThreadStage() {
  const [dispatchOpen, setDispatchOpen] = useState(false)
  const sidebarOpen = useStageStore((s) => s.sidebarOpen)
  const toggleSidebar = useStageStore((s) => s.toggleSidebar)
  const nodes = useTreeStore((s) => s.nodes)
  const activeId = useActiveNodeId()
  const activeNode = activeId ? nodes.get(activeId) : undefined

  const chain = useMemo(() => getAncestryChain(nodes, activeId), [nodes, activeId])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === '[') {
        e.preventDefault()
        toggleSidebar()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [toggleSidebar])

  return (
    <div className="flex-1 min-h-0 flex h-full w-full bg-[#090a0c]">
      {sidebarOpen && <TreeSidebar />}

      <div className="flex-1 min-w-0 min-h-0 flex flex-col">
        <div className="shrink-0 flex items-center gap-2 border-b border-[#22252e] bg-[#090a0c] px-4 py-2">
          <button
            type="button"
            onClick={toggleSidebar}
            title="Toggle sidebar ([)"
            aria-label="Toggle sidebar"
            className="shrink-0 rounded p-1 text-slate-400 hover:bg-[#16181d] hover:text-slate-200 transition-colors"
          >
            <PanelLeft size={16} />
          </button>

          <nav
            data-testid="thread-breadcrumbs"
            className="flex-1 min-w-0 flex items-center gap-1.5 text-xs text-slate-400"
          >
            {chain.map((node, i) => (
              <div key={node.id} className="min-w-0 flex items-center gap-1.5">
                {i > 0 && <span className="shrink-0 text-slate-600">/</span>}
                <button
                  type="button"
                  onClick={() => useSelectionStore.getState().selectAndFocus(node.id)}
                  className={`truncate hover:text-slate-200 transition-colors ${
                    node.id === activeId ? 'text-slate-200 font-medium' : ''
                  }`}
                >
                  {stationSummary(node)}
                </button>
              </div>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => useStageStore.getState().setStage('map')}
            className="shrink-0 inline-flex items-center gap-1.5 rounded-md border border-[#22252e] bg-[#101114] px-2.5 py-1 text-xs font-medium text-slate-300 hover:bg-[#16181d] hover:text-slate-100 transition-colors"
          >
            <MapIcon size={12} /> Full Map
          </button>
        </div>

        <div className="flex-1 min-h-0 flex flex-col items-center overflow-hidden">
          <div className="flex-1 min-h-0 w-full max-w-[65ch] flex flex-col">
            <ChatStreamView />
            {activeNode && (
              <div className="shrink-0 px-4 pb-2 space-y-2">
                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => setDispatchOpen((v) => !v)}
                    aria-expanded={dispatchOpen}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium text-slate-400 hover:bg-[#16181d] hover:text-slate-200 transition-colors"
                  >
                    <SlidersHorizontal size={11} /> Dispatch
                  </button>
                </div>
                {dispatchOpen && <NodeDispatchControls node={activeNode} />}
              </div>
            )}
          </div>
        </div>

        <div className="shrink-0 w-full pb-3 pt-1 px-4">
          <div className="mx-auto w-full max-w-[65ch]">
            <ChatInputBar />
          </div>
        </div>
      </div>
    </div>
  )
}
