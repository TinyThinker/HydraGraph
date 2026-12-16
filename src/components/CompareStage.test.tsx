import { describe, it, expect, beforeEach } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { CompareStage } from './CompareStage'
import { useStageStore } from '../store/useStageStore'
import { useCompareStore } from '../store/useCompareStore'
import { useTreeStore } from '../store/useTreeStore'
import { useSelectionStore } from '../store/useSelectionStore'
import type { TurnNode } from '../types'

function makeNode(overrides: Partial<TurnNode>): TurnNode {
  return {
    id: 'n',
    treeId: 't1',
    parentId: null,
    childrenIds: [],
    userPrompt: 'Shared prompt?',
    assistantResponse: 'Answer',
    positionX: 0,
    positionY: 0,
    isCollapsed: false,
    status: 'idle',
    modelUsed: 'openai/gpt-4o-mini',
    timestamp: 0,
    ...overrides,
  }
}

describe('CompareStage', () => {
  beforeEach(() => {
    useStageStore.setState({ stage: 'compare', sidebarOpen: true, sidebarTab: 'outline' })
    useCompareStore.setState({ open: true, anchorId: 'a1', excludedIds: new Set() })
    useSelectionStore.setState({ selectedNodeId: 'a1' })
    useTreeStore.setState({
      activeTreeId: 't1',
      nodes: new Map([
        ['root', makeNode({ id: 'root', childrenIds: ['a1', 'a2'], userPrompt: 'Root' })],
        [
          'a1',
          makeNode({
            id: 'a1',
            parentId: 'root',
            modelUsed: 'openai/gpt-4o-mini',
            systemPromptOverride: 'Skeptical reviewer',
            assistantResponse: 'Alpha response',
            childrenIds: ['b1', 'b2'],
            timestamp: 1,
          }),
        ],
        [
          'a2',
          makeNode({
            id: 'a2',
            parentId: 'root',
            modelUsed: 'openai/gpt-4o-mini',
            systemPromptOverride: 'Optimist builder',
            assistantResponse: 'Beta response',
            timestamp: 2,
          }),
        ],
        ['b1', makeNode({ id: 'b1', parentId: 'a1', modelUsed: 'model-b1', timestamp: 3 })],
        ['b2', makeNode({ id: 'b2', parentId: 'a1', modelUsed: 'model-b2', timestamp: 4 })],
      ]),
    })
  })

  it('renders inline with Fork pill buttons, prompt deduplication, persona snippet labels, and Continue -> in card header', () => {
    const { container } = render(<CompareStage />)

    expect(container.firstElementChild?.className).not.toMatch(/\bfixed\b/)
    expect(screen.getByText(/Fork:/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Root.*2/i })).toBeInTheDocument()
    const secondForkPill = screen.getByRole('button', { name: /Shared prompt.*2/i })
    expect(secondForkPill).toBeInTheDocument()

    // Identical prompt deduplicated once at the top
    expect(screen.getAllByText('Shared prompt?')).toHaveLength(1)

    // Persona snippet shown on checkboxes and column headers
    expect(screen.getAllByText(/Skeptical reviewer/).length).toBeGreaterThanOrEqual(2)
    expect(screen.getAllByText(/Optimist builder/).length).toBeGreaterThanOrEqual(2)

    const continueBtns = screen.getAllByRole('button', { name: /Continue/i })
    const firstCard = continueBtns[0].closest('[data-node-id="a1"]')
    expect(firstCard?.className).toContain('flex-1')
    expect(firstCard?.className).toContain('min-w-[20rem]')
    expect(firstCard?.className).toContain('max-w-[36rem]')
    expect(firstCard?.firstElementChild).toContainElement(continueBtns[0])

    fireEvent.click(continueBtns[0])
    expect(useSelectionStore.getState().selectedNodeId).toBe('a1')
    expect(useStageStore.getState().stage).toBe('thread')

    // Clicking second fork pill switches active fork
    useStageStore.setState({ stage: 'compare' })
    fireEvent.click(secondForkPill)
    expect(useCompareStore.getState().anchorId).toBe('b1')
  })
})
