import { describe, it, expect, beforeEach, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MapStage } from './MapStage'
import { useStageStore } from '../store/useStageStore'
import { useTreeStore } from '../store/useTreeStore'
import { useSelectionStore } from '../store/useSelectionStore'
import type { TurnNode } from '../types'

vi.mock('./Canvas', () => ({
  Canvas: () => <div data-testid="mock-canvas" />,
}))

function makeNode(overrides: Partial<TurnNode>): TurnNode {
  return {
    id: 'n',
    treeId: 't1',
    parentId: null,
    childrenIds: [],
    userPrompt: 'Prompt text',
    assistantResponse: 'Response text',
    positionX: 0,
    positionY: 0,
    isCollapsed: false,
    status: 'idle',
    modelUsed: 'openai/gpt-4o-mini',
    timestamp: 0,
    ...overrides,
  }
}

describe('MapStage', () => {
  beforeEach(() => {
    useStageStore.setState({ stage: 'map', sidebarOpen: true, sidebarTab: 'outline' })
    useSelectionStore.setState({ selectedNodeId: null })
    useTreeStore.setState({
      activeTreeId: 't1',
      nodes: new Map([
        ['root', makeNode({ id: 'root', childrenIds: ['a', 'b'] })],
        ['a', makeNode({ id: 'a', parentId: 'root' })],
        ['b', makeNode({ id: 'b', parentId: 'root' })],
      ]),
    })
  })

  it('hides bottom action dock when no node is selected', () => {
    render(<MapStage />)
    expect(screen.queryByRole('button', { name: /Open Thread/i })).not.toBeInTheDocument()
  })

  it('shows bottom action dock on node selection without wrapping and opens Thread on click', () => {
    useSelectionStore.setState({ selectedNodeId: 'a' })
    render(<MapStage />)

    const openThreadBtn = screen.getByRole('button', { name: /Open Thread/i })
    const compareBtn = screen.getByRole('button', { name: /Compare/i })
    expect(openThreadBtn).toBeInTheDocument()
    expect(compareBtn).toBeInTheDocument()
    expect(openThreadBtn.closest('[data-testid="map-action-dock"]')?.className).toMatch(
      /whitespace-nowrap/,
    )

    fireEvent.click(openThreadBtn)
    expect(useStageStore.getState().stage).toBe('thread')
  })

  it('opens Thread on Enter when a node is selected', () => {
    useSelectionStore.setState({ selectedNodeId: 'a' })
    render(<MapStage />)

    fireEvent.keyDown(window, { key: 'Enter' })
    expect(useStageStore.getState().stage).toBe('thread')
  })
})
