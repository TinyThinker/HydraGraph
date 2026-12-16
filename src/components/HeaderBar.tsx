import { useCallback, useRef, useState, type ComponentType } from 'react'
import { Columns3, DollarSign, FileText, Map as MapIcon, MessageSquareText, Settings } from 'lucide-react'
import { useTreeStore } from '../store/useTreeStore'
import { useCompareStore } from '../store/useCompareStore'
import { useSettingsModalStore } from '../store/useSettingsModalStore'
import { useStageStore, type Stage } from '../store/useStageStore'
import { useActiveNodeId } from './useActiveNodeId'
import { SettingsModal } from './SettingsModal'
import { TreeSwitcher } from './TreeSwitcher'
import { SearchBar } from './SearchBar'
import { HeaderMoreMenu } from './HeaderMoreMenu'
import { BuildStamp } from './BuildStamp'
import { CostReceipt } from './CostReceipt'
import { useOutsideDismiss } from './useOutsideDismiss'
import { ProviderBanner } from './ProviderBanner'
import { StorageBanner } from './StorageBanner'
import { ExportNudge } from './ExportNudge'

const STAGES: { id: Stage; label: string; keyHint: string; Icon: ComponentType<{ size?: number }> }[] = [
  { id: 'map', label: 'Map', keyHint: '1', Icon: MapIcon },
  { id: 'thread', label: 'Thread', keyHint: '2', Icon: MessageSquareText },
  { id: 'compare', label: 'Compare', keyHint: '3', Icon: Columns3 },
  { id: 'report', label: 'Report', keyHint: '4', Icon: FileText },
]

export function HeaderBar() {
  const modalOpen = useSettingsModalStore((s) => s.open)
  const openSettings = useSettingsModalStore((s) => s.openSettings)
  const closeSettings = useSettingsModalStore((s) => s.closeSettings)
  const [confirmRelayout, setConfirmRelayout] = useState(false)
  const [showReceipt, setShowReceipt] = useState(false)
  const receiptRef = useRef<HTMLDivElement>(null)
  const closeReceipt = useCallback(() => setShowReceipt(false), [])
  useOutsideDismiss(showReceipt, receiptRef, closeReceipt)
  const relayoutActiveTree = useTreeStore((s) => s.relayoutActiveTree)

  const activeId = useActiveNodeId()
  const siblingCount = useTreeStore((s) => {
    const active = activeId ? s.nodes.get(activeId) : undefined
    if (!active || active.parentId == null) return 0
    let count = 0
    for (const n of s.nodes.values()) if (n.parentId === active.parentId) count++
    return count
  })
  const canCompare = siblingCount >= 2

  const stage = useStageStore((s) => s.stage)
  const setStage = useStageStore((s) => s.setStage)

  const handleStageClick = (id: Stage) => {
    if (id === 'compare') {
      if (!canCompare || !activeId) return
      useCompareStore.getState().openCompare(activeId)
    }
    setStage(id)
  }

  return (
    <>
      <div className="h-12 flex items-center justify-between gap-3 px-4 border-b border-[#22252e] bg-[#101114]">
        <div className="flex-1 min-w-0 flex items-center gap-2">
          <TreeSwitcher />
          <BuildStamp />
        </div>
        <div className="shrink-0 flex items-center gap-0.5 rounded-full border border-[#22252e] bg-[#090a0c] p-0.5">
          {STAGES.map(({ id, label, keyHint, Icon }) => {
            const disabled = id === 'compare' && !canCompare
            const active = stage === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleStageClick(id)}
                disabled={disabled}
                title={id === 'compare' ? 'Compare sibling branches' : `${label} (${keyHint})`}
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[#6e7bf2]/60 bg-[#16181d] text-slate-100'
                    : disabled
                      ? 'border-transparent text-slate-600 opacity-50 cursor-not-allowed'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon size={13} />
                <span>{label}</span>
                <span className="rounded bg-[#22252e]/80 px-1.5 py-0.5 text-[10px] leading-none text-slate-400">
                  {keyHint}
                </span>
              </button>
            )
          })}
        </div>
        <div className="relative flex-1 min-w-0 flex items-center justify-end gap-1">
          <SearchBar />
          <div ref={receiptRef} className="relative">
            <button
              type="button"
              onClick={() => setShowReceipt((v) => !v)}
              title="Cost receipt for this tree"
              aria-label="Cost receipt for this tree"
              className={`transition-colors p-2 ${
                showReceipt ? 'text-slate-200' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <DollarSign size={20} />
            </button>
            {showReceipt && (
              <div className="absolute right-0 top-full mt-1 z-20">
                <CostReceipt />
              </div>
            )}
          </div>
          <HeaderMoreMenu onRelayout={() => setConfirmRelayout(true)} />
          <button
            type="button"
            onClick={openSettings}
            aria-label="Settings"
            title="Settings"
            className="text-slate-400 hover:text-slate-200 transition-colors p-2"
          >
            <Settings size={20} />
          </button>
        </div>
      </div>
      {confirmRelayout && (
        <div className="bg-amber-950/40 border-b border-amber-800/50 text-amber-300 text-sm px-4 py-3">
          <div className="mb-2">Re-running auto-layout will discard your manual node positions.</div>
          <div className="flex gap-2">
            <button
              onClick={async () => {
                await relayoutActiveTree()
                setConfirmRelayout(false)
              }}
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium px-3 py-1 rounded transition-colors nodrag"
            >
              Re-layout
            </button>
            <button
              onClick={() => setConfirmRelayout(false)}
              className="bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-medium px-3 py-1 rounded transition-colors nodrag"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
      <StorageBanner />
      <ProviderBanner onOpenSettings={openSettings} />
      <ExportNudge />
      <SettingsModal open={modalOpen} onClose={closeSettings} />
    </>
  )
}
