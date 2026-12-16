import { useEffect } from 'react'
import { useStageStore } from '../store/useStageStore'
import { useTreeStore } from '../store/useTreeStore'
import { useSelectionStore } from '../store/useSelectionStore'
import { useCompareStore } from '../store/useCompareStore'
import { isTypingTarget } from '../lib/treeNav'
import { MapStage } from './MapStage'
import { ThreadStage } from './ThreadStage'
import { CompareStage } from './CompareStage'
import { ReportStage } from './ReportStage'

function hasComparableSiblings(): string | null {
  const selectedId = useSelectionStore.getState().selectedNodeId
  if (!selectedId) return null
  const nodes = useTreeStore.getState().nodes
  const node = nodes.get(selectedId)
  if (!node || node.parentId == null) return null
  let count = 0
  for (const n of nodes.values()) {
    if (n.parentId === node.parentId) count++
  }
  return count >= 2 ? selectedId : null
}

export function StageView() {
  const stage = useStageStore((s) => s.stage)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return
      if (e.metaKey || e.ctrlKey || e.altKey) return

      const { setStage } = useStageStore.getState()
      switch (e.key) {
        case '1':
          setStage('map')
          break
        case '2':
          setStage('thread')
          break
        case '3': {
          const anchor = hasComparableSiblings()
          if (!anchor) return
          useCompareStore.getState().openCompare(anchor)
          setStage('compare')
          break
        }
        case '4':
          setStage('report')
          break
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <main className="flex-1 min-h-0 flex">
      {stage === 'map' && <MapStage />}
      {stage === 'thread' && <ThreadStage />}
      {stage === 'compare' && <CompareStage />}
      {stage === 'report' && <ReportStage />}
    </main>
  )
}
