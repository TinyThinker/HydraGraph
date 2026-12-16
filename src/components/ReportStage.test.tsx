import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { ReportStage } from './ReportStage'
import { useStageStore } from '../store/useStageStore'
import { useReportStore } from '../store/useReportStore'
import { useTreeStore } from '../store/useTreeStore'
import { db } from '../db/ChatDatabase'
import type { ConversationTree, TurnNode } from '../types'

function makeNode(overrides: Partial<TurnNode>): TurnNode {
  return {
    id: 'n',
    treeId: 't1',
    parentId: null,
    childrenIds: [],
    userPrompt: 'Prompt',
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

describe('ReportStage', () => {
  beforeEach(async () => {
    await db.delete()
    await db.open()
    const t1: ConversationTree = {
      id: 't1',
      title: 'Tree 1',
      rootNodeId: 'r1',
      defaultSystemPrompt: '',
      createdAt: 1,
      updatedAt: 1,
    }
    const t2: ConversationTree = {
      id: 't2',
      title: 'Tree 2',
      rootNodeId: 'r2',
      defaultSystemPrompt: '',
      createdAt: 2,
      updatedAt: 2,
    }
    await db.trees.bulkPut([t1, t2])
    await db.nodes.bulkPut([
      makeNode({ id: 'r1', treeId: 't1' }),
      makeNode({ id: 'r2', treeId: 't2' }),
    ])

    useStageStore.setState({ stage: 'report', sidebarOpen: true, sidebarTab: 'outline' })
    useReportStore.setState({
      selecting: false,
      leafIds: [],
      includedIds: new Set(),
      panelOpen: false,
      composing: true,
      activeReportId: null,
      generating: false,
      liveText: null,
      error: null,
    })
    useTreeStore.setState({
      trees: [t1, t2],
      activeTreeId: 't1',
      nodes: new Map([['r1', makeNode({ id: 'r1', treeId: 't1' })]]),
    })
  })

  afterEach(async () => {
    await db.delete()
  })

  it('renders left REPORTS and BRANCHES sidebar with composer and round-trips Pick on map -> Back to Report', () => {
    const { container } = render(<ReportStage />)
    expect(container.firstElementChild?.className).not.toMatch(/\bfixed\b/)

    expect(screen.getByText(/^REPORTS$/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /\+ New/i })).toBeInTheDocument()
    expect(screen.getByText(/^BRANCHES$/i)).toBeInTheDocument()
    expect(screen.getByText(/New synthesis report/i)).toBeInTheDocument()

    const pickBtn = screen.getByRole('button', { name: /Pick on map/i })
    fireEvent.click(pickBtn)

    expect(useReportStore.getState().selecting).toBe(true)
    expect(useStageStore.getState().stage).toBe('map')

    const backBtn = screen.getByRole('button', { name: /Back to Report/i })
    fireEvent.click(backBtn)

    expect(useReportStore.getState().selecting).toBe(false)
    expect(useStageStore.getState().stage).toBe('report')
  })

  it('resets useReportStore when switching trees', async () => {
    useReportStore.setState({
      selecting: true,
      leafIds: ['r1'],
      includedIds: new Set(['r1']),
      activeReportId: 'rep-1',
      composing: true,
      error: 'stale error',
    })

    await act(async () => {
      await useTreeStore.getState().loadTree('t2')
    })

    const state = useReportStore.getState()
    expect(state.selecting).toBe(false)
    expect(state.leafIds).toEqual([])
    expect(state.includedIds.size).toBe(0)
    expect(state.activeReportId).toBeNull()
    expect(state.composing).toBe(false)
    expect(state.error).toBeNull()
  })

  it('auto-displays the first existing report when activeReportId is null and not composing', () => {
    const existingTree = useTreeStore.getState().trees[0]
    useTreeStore.setState({
      trees: [
        {
          ...existingTree,
          reports: [
            {
              id: 'rep-seeded',
              createdAt: 1,
              updatedAt: 1,
              title: 'Seeded Synthesis',
              leafIds: ['r1'],
              brief: 'Brief',
              provider: 'openrouter',
              model: 'openai/gpt-4o-mini',
              text: '# Seeded Synthesis\n\nBody with [t1].',
              status: 'idle',
              sourceDigest: 'deadbeef',
            },
          ],
        },
      ],
    })
    useReportStore.setState({ composing: false, activeReportId: null, generating: false })

    render(<ReportStage />)
    expect(screen.getByRole('heading', { level: 1, name: 'Seeded Synthesis' })).toBeInTheDocument()
    expect(screen.getByText(/Body with \[t1\]/)).toBeInTheDocument()
  })

  it('surfaces persona and model badges with styled dark checkboxes on sibling branches', () => {
    useTreeStore.setState({
      nodes: new Map([
        ['r1', makeNode({ id: 'r1', treeId: 't1', childrenIds: ['b1', 'b2'] })],
        [
          'b1',
          makeNode({
            id: 'b1',
            treeId: 't1',
            parentId: 'r1',
            userPrompt: 'Same prompt',
            modelUsed: 'anthropic/claude-3.5-sonnet',
            systemPromptOverride: 'Skeptical reviewer',
          }),
        ],
        [
          'b2',
          makeNode({
            id: 'b2',
            treeId: 't1',
            parentId: 'r1',
            userPrompt: 'Same prompt',
            modelUsed: 'openai/gpt-4o-mini',
            systemPromptOverride: 'Optimist builder',
          }),
        ],
      ]),
    })

    render(<ReportStage />)
    expect(screen.getByText('Skeptical reviewer')).toBeInTheDocument()
    expect(screen.getByText('Optimist builder')).toBeInTheDocument()
    expect(screen.getByText('claude-3.5-sonnet')).toBeInTheDocument()
    expect(screen.getByText('gpt-4o-mini')).toBeInTheDocument()

    const checkboxes = screen.getAllByRole('checkbox')
    expect(checkboxes).toHaveLength(2)
    expect(checkboxes[0].className).toContain('sr-only')
  })
})
