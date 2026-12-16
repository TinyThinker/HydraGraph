import { describe, it, expect, beforeEach, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { StageView } from './StageView'
import { useStageStore } from '../store/useStageStore'
import { useTreeStore } from '../store/useTreeStore'
import { useSelectionStore } from '../store/useSelectionStore'
import type { TurnNode } from '../types'

vi.mock('./MapStage', () => ({
  MapStage: () => <div data-testid="stage-map">MapStage</div>,
}))
vi.mock('./ThreadStage', () => ({
  ThreadStage: () => <div data-testid="stage-thread">ThreadStage</div>,
}))
vi.mock('./CompareStage', () => ({
  CompareStage: () => <div data-testid="stage-compare">CompareStage</div>,
}))
vi.mock('./ReportStage', () => ({
  ReportStage: () => <div data-testid="stage-report">ReportStage</div>,
}))

function makeNode(overrides: Partial<TurnNode>): TurnNode {
  return {
    id: 'n',
    treeId: 't1',
    parentId: null,
    childrenIds: [],
    userPrompt: 'q',
    assistantResponse: 'a',
    positionX: 0,
    positionY: 0,
    isCollapsed: false,
    status: 'idle',
    modelUsed: 'm',
    timestamp: 0,
    ...overrides,
  }
}

describe('StageView', () => {
  beforeEach(() => {
    useStageStore.setState({ stage: 'map', sidebarOpen: true, sidebarTab: 'outline' })
    useSelectionStore.setState({ selectedNodeId: null })
    useTreeStore.setState({ nodes: new Map(), activeTreeId: 't1' })
  })

  it('mounts only the active stage and never hides MapStage with display:none', () => {
    const { rerender } = render(<StageView />)
    expect(screen.getByTestId('stage-map')).toBeInTheDocument()
    expect(screen.queryByTestId('stage-thread')).not.toBeInTheDocument()
    expect(screen.queryByTestId('stage-compare')).not.toBeInTheDocument()
    expect(screen.queryByTestId('stage-report')).not.toBeInTheDocument()

    act(() => useStageStore.setState({ stage: 'thread' }))
    rerender(<StageView />)
    expect(screen.queryByTestId('stage-map')).not.toBeInTheDocument()
    expect(screen.getByTestId('stage-thread')).toBeInTheDocument()

    act(() => useStageStore.setState({ stage: 'compare' }))
    rerender(<StageView />)
    expect(screen.queryByTestId('stage-map')).not.toBeInTheDocument()
    expect(screen.getByTestId('stage-compare')).toBeInTheDocument()

    act(() => useStageStore.setState({ stage: 'report' }))
    rerender(<StageView />)
    expect(screen.queryByTestId('stage-map')).not.toBeInTheDocument()
    expect(screen.getByTestId('stage-report')).toBeInTheDocument()
  })

  it('switches stages via 1-4 shortcuts when >=2 siblings exist for Compare', () => {
    useTreeStore.setState({
      nodes: new Map([
        ['root', makeNode({ id: 'root', childrenIds: ['a', 'b'] })],
        ['a', makeNode({ id: 'a', parentId: 'root' })],
        ['b', makeNode({ id: 'b', parentId: 'root' })],
      ]),
    })
    useSelectionStore.setState({ selectedNodeId: 'a' })

    render(<StageView />)

    fireEvent.keyDown(window, { key: '2' })
    expect(useStageStore.getState().stage).toBe('thread')

    fireEvent.keyDown(window, { key: '3' })
    expect(useStageStore.getState().stage).toBe('compare')

    fireEvent.keyDown(window, { key: '4' })
    expect(useStageStore.getState().stage).toBe('report')

    fireEvent.keyDown(window, { key: '1' })
    expect(useStageStore.getState().stage).toBe('map')
  })

  it('ignores 1-4 shortcuts when typing in an input or textarea', () => {
    render(
      <div>
        <input data-testid="typing-input" />
        <StageView />
      </div>,
    )
    const input = screen.getByTestId('typing-input')
    fireEvent.keyDown(input, { key: '2' })
    expect(useStageStore.getState().stage).toBe('map')
  })

  it('ignores shortcut 3 when selected node has fewer than 2 siblings', () => {
    useTreeStore.setState({
      nodes: new Map([['root', makeNode({ id: 'root' })]]),
    })
    useSelectionStore.setState({ selectedNodeId: 'root' })

    render(<StageView />)
    fireEvent.keyDown(window, { key: '3' })
    expect(useStageStore.getState().stage).toBe('map')
  })
})
