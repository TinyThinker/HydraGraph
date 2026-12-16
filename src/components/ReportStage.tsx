import { useMemo } from 'react'
import { Check } from 'lucide-react'
import { useReportStore } from '../store/useReportStore'
import { useTreeStore } from '../store/useTreeStore'
import { useStageStore } from '../store/useStageStore'
import { stationSummary } from '../lib/stationSummary'
import { personaLabel } from '../lib/personaPresets'
import { ReportComposer } from './ReportComposer'
import { ReportView } from './ReportView'

export function ReportStage() {
  const selecting = useReportStore((s) => s.selecting)
  const composing = useReportStore((s) => s.composing)
  const generating = useReportStore((s) => s.generating)
  const activeReportId = useReportStore((s) => s.activeReportId)
  const leafIds = useReportStore((s) => s.leafIds)
  const nodes = useTreeStore((s) => s.nodes)
  const tree = useTreeStore((s) => s.trees.find((t) => t.id === s.activeTreeId))
  const reports = tree?.reports ?? []
  const report =
    reports.find((r) => r.id === activeReportId) ??
    (!composing && !generating ? reports[0] : undefined)

  const branches = useMemo(
    () => Array.from(nodes.values()).filter((n) => n.childrenIds.length === 0),
    [nodes],
  )

  if (!tree) {
    return (
      <div className="flex-1 min-h-0 flex items-center justify-center bg-[#090a0c] text-sm text-slate-500">
        No active tree loaded.
      </div>
    )
  }

  const showComposer = composing || (!report && !generating)
  const { compose, cancel, stopSelecting, setActiveReport, toggle, startSelecting } =
    useReportStore.getState()

  return (
    <div className="flex-1 min-h-0 flex h-full w-full bg-[#090a0c] overflow-hidden">
      <aside className="w-64 shrink-0 border-r border-[#22252e] bg-[#101114] flex flex-col min-h-0">
        <div className="shrink-0 border-b border-[#22252e] p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              REPORTS
            </span>
            <button
              type="button"
              onClick={() => compose()}
              className="rounded border border-[#22252e] bg-[#16181d] px-2 py-0.5 text-[11px] font-medium text-slate-200 hover:bg-[#22252e] transition-colors"
            >
              + New
            </button>
          </div>
          {reports.length === 0 ? (
            <p className="text-xs text-slate-500">No reports generated yet.</p>
          ) : (
            <div className="space-y-1 max-h-40 overflow-y-auto">
              {reports.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setActiveReport(r.id)}
                  className={`w-full truncate rounded px-2 py-1 text-left text-xs transition-colors ${
                    r.id === report?.id && !showComposer
                      ? 'bg-[#6e7bf2]/15 text-slate-100 ring-1 ring-[#6e7bf2]/40'
                      : 'text-slate-300 hover:bg-[#16181d]'
                  }`}
                >
                  {r.title}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex-1 min-h-0 flex flex-col p-3 overflow-hidden">
          <div className="shrink-0 flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              BRANCHES
            </span>
            {!showComposer && (
              <button
                type="button"
                onClick={() => {
                  startSelecting(leafIds)
                  useStageStore.getState().setStage('map')
                }}
                className="text-[11px] text-[#8e98f5] hover:text-slate-200"
              >
                Pick on Map
              </button>
            )}
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto space-y-1">
            {branches.map((b) => {
              const checked = leafIds.includes(b.id)
              const persona = personaLabel(b.systemPromptOverride)
              const shortModel = b.modelUsed.split('/').pop() || b.modelUsed
              return (
                <label
                  key={b.id}
                  className="flex items-start gap-2 rounded px-1.5 py-1.5 text-xs text-slate-300 hover:bg-[#16181d] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggle(b.id)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border transition-colors ${
                      checked
                        ? 'border-[#6e7bf2] bg-[#6e7bf2] text-white'
                        : 'border-[#2e323e] bg-[#090a0c]'
                    }`}
                  >
                    {checked && <Check size={10} strokeWidth={3} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate">{stationSummary(b)}</div>
                    {(persona || shortModel) && (
                      <div className="flex items-center gap-1.5 text-[10px] mt-0.5">
                        {persona && <span className="truncate text-[#8e98f5]">{persona}</span>}
                        {shortModel && (
                          <span className="shrink-0 truncate max-w-[96px] text-slate-500">
                            {shortModel}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </label>
              )
            })}
          </div>
        </div>
      </aside>

      <div className="flex-1 min-w-0 min-h-0 flex flex-col">
        <div className="shrink-0 border-b border-[#22252e] bg-[#090a0c] px-6 py-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-200">
            {showComposer ? 'New synthesis report' : report?.title ?? 'Report'}
          </h2>
          <div className="flex items-center gap-2">
            {selecting && (
              <button
                type="button"
                onClick={() => {
                  stopSelecting()
                  useStageStore.getState().setStage('report')
                }}
                className="rounded-md bg-[#6e7bf2] px-3 py-1 text-xs font-medium text-white hover:bg-[#5c6ae8] transition-colors"
              >
                Back to Report
              </button>
            )}
            {generating && (
              <button
                type="button"
                onClick={cancel}
                className="rounded-md bg-[#16181d] border border-[#22252e] px-2.5 py-1 text-xs text-slate-200 hover:bg-[#22252e]"
              >
                Stop
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto px-6 py-6">
          <div className="mx-auto w-full max-w-[65ch]">
            {showComposer ? <ReportComposer /> : <ReportView tree={tree} report={report} />}
          </div>
        </div>
      </div>
    </div>
  )
}
