import { describe, it, expect, beforeEach } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { ThreadStage } from './ThreadStage'
import { CodeBlock } from './CodeBlock'
import { useStageStore } from '../store/useStageStore'
import { useTreeStore } from '../store/useTreeStore'
import { useSelectionStore } from '../store/useSelectionStore'
import type { TurnNode } from '../types'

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

describe('ThreadStage', () => {
  beforeEach(() => {
    useStageStore.setState({ stage: 'thread', sidebarOpen: true, sidebarTab: 'outline' })
    useTreeStore.setState({
      activeTreeId: 't1',
      liveText: new Map(),
      nodes: new Map([
        ['root', makeNode({ id: 'root', userPrompt: 'Root topic', childrenIds: ['c1'] })],
        [
          'c1',
          makeNode({
            id: 'c1',
            parentId: 'root',
            userPrompt: 'Very long follow-up question that should truncate cleanly in breadcrumbs',
          }),
        ],
      ]),
    })
    useSelectionStore.setState({ selectedNodeId: 'c1' })
  })

  it('renders 65ch stream, truncating breadcrumbs + Full Map, BRANCHES sidebar, Dispatch toggle, and [ shortcut', () => {
    const { container } = render(<ThreadStage />)

    expect(container.querySelector('.max-w-\\[65ch\\]')).toBeInTheDocument()
    expect(container.querySelector('[data-testid="thread-breadcrumbs"] .truncate')).toBeInTheDocument()

    expect(screen.getByText(/BRANCHES \(2\)/i)).toBeInTheDocument()
    expect(screen.getByText(/Select text to branch/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Outline/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Graph/i })).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/Write a follow-up/i)).toBeInTheDocument()

    // Dispatch controls hidden until Dispatch toggle is clicked
    expect(screen.queryByText(/Changes apply on the next Regenerate/i)).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Dispatch/i }))
    expect(screen.getByText(/Changes apply on the next Regenerate/i)).toBeInTheDocument()

    fireEvent.keyDown(window, { key: '[' })
    expect(useStageStore.getState().sidebarOpen).toBe(false)

    fireEvent.click(screen.getByRole('button', { name: /Full Map/i }))
    expect(useStageStore.getState().stage).toBe('map')
  })

  it('renders persona badge on sibling nodes and tree rails when Graph tab is active', () => {
    useTreeStore.setState({
      nodes: new Map([
        ['root', makeNode({ id: 'root', userPrompt: 'Root topic', childrenIds: ['c1', 'c2'] })],
        [
          'c1',
          makeNode({
            id: 'c1',
            parentId: 'root',
            userPrompt: 'Same prompt',
            systemPromptOverride: 'Performance Engineer',
          }),
        ],
        [
          'c2',
          makeNode({
            id: 'c2',
            parentId: 'root',
            userPrompt: 'Same prompt',
            systemPromptOverride: 'Security Auditor',
          }),
        ],
      ]),
    })

    const { container } = render(<ThreadStage />)
    expect(screen.getByText('Performance Engineer')).toBeInTheDocument()
    expect(screen.getByText('Security Auditor')).toBeInTheDocument()
    expect(container.querySelectorAll('[data-testid="tree-graph-rails"]')).toHaveLength(0)

    fireEvent.click(screen.getByRole('button', { name: /Graph/i }))
    expect(container.querySelectorAll('[data-testid="tree-graph-rails"]')).toHaveLength(2)
  })
})

describe('CodeBlock', () => {
  it('adds pr-11 on pre so long lines clear the copy button', () => {
    const { container } = render(<CodeBlock>const x = 1;</CodeBlock>)
    const pre = container.querySelector('pre')
    expect(pre?.className).toMatch(/\bpr-11\b/)
  })
})
