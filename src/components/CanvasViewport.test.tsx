import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, waitFor } from '@testing-library/react'
import { CanvasViewport } from './CanvasViewport'
import { FIT_VIEW_PADDING } from '../lib/viewportCenter'
import { useTreeStore } from '../store/useTreeStore'
import { db } from '../db/ChatDatabase'

const fitViewMock = vi.fn()
const setViewportMock = vi.fn()

vi.mock('@xyflow/react', () => ({
  useReactFlow: () => ({
    fitView: fitViewMock,
    setViewport: setViewportMock,
  }),
  useNodesInitialized: () => true,
  useStore: (selector: (s: { transform: [number, number, number] }) => unknown) =>
    selector({ transform: [0, 0, 1] }),
}))

describe('CanvasViewport', () => {
  beforeEach(async () => {
    vi.clearAllMocks()
    await db.delete()
    await db.open()
    await db.trees.bulkPut([
      {
        id: 't1',
        title: 'Tree 1',
        rootNodeId: 'r1',
        defaultSystemPrompt: '',
        createdAt: 1,
        updatedAt: 1,
        viewportX: 120,
        viewportY: 80,
        viewportZoom: 1.5,
      },
      {
        id: 't2',
        title: 'Tree 2',
        rootNodeId: 'r2',
        defaultSystemPrompt: '',
        createdAt: 2,
        updatedAt: 2,
        viewportX: 300,
        viewportY: 200,
        viewportZoom: 0.75,
      },
    ])
    useTreeStore.setState({ activeTreeId: 't1' })
  })

  afterEach(async () => {
    await db.delete()
  })

  it('fits and centers the tree on first opening after switching trees', async () => {
    const { rerender } = render(<CanvasViewport />)
    await waitFor(() => expect(fitViewMock).toHaveBeenCalledTimes(1))
    expect(fitViewMock).toHaveBeenLastCalledWith({ padding: FIT_VIEW_PADDING })

    useTreeStore.setState({ activeTreeId: 't2' })
    rerender(<CanvasViewport />)

    await waitFor(() => expect(fitViewMock).toHaveBeenCalledTimes(2))
    expect(fitViewMock).toHaveBeenLastCalledWith({ padding: FIT_VIEW_PADDING })
  })
})
