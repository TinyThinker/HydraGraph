import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ReactFlowProvider, type NodeProps, type Node } from '@xyflow/react'
import { TurnNodeComponent } from './TurnNode'
import { useTreeStore } from '../store/useTreeStore'
import { useSettingsStore, DEFAULT_SETTINGS } from '../store/settingsStore'
import { stationQuote } from '../lib/stationSummary'
import { NODE_HEIGHT } from '../lib/nodeDimensions'
import type { TurnNodeData } from '../types'

function makeProps(overrides: Partial<TurnNodeData>): NodeProps<Node<TurnNodeData>> {
  const data: TurnNodeData = {
    id: 'n1',
    treeId: 't1',
    parentId: 'root',
    childrenIds: [],
    userPrompt: 'Explain caching strategies',
    assistantResponse: 'Here are three strategies',
    positionX: 0,
    positionY: 0,
    isCollapsed: false,
    status: 'idle',
    modelUsed: DEFAULT_SETTINGS.defaultModel,
    timestamp: 0,
    ...overrides,
  }
  return {
    id: data.id,
    data,
    type: 'turnNode',
    selected: false,
    isConnectable: true,
    zIndex: 0,
    positionAbsoluteX: 0,
    positionAbsoluteY: 0,
    dragging: false,
    selectable: true,
    deletable: true,
    draggable: true,
  }
}

describe('TurnNodeComponent', () => {
  beforeEach(() => {
    useSettingsStore.setState({ settings: { ...DEFAULT_SETTINGS }, hydrated: true })
    useTreeStore.setState({ nodes: new Map(), liveText: new Map() })
  })

  it('renders rectangular rounded-xl card and always shows modelUsed, falling back to defaultModel when empty', () => {
    const { container, rerender } = render(
      <ReactFlowProvider>
        <TurnNodeComponent {...makeProps({ modelUsed: DEFAULT_SETTINGS.defaultModel })} />
      </ReactFlowProvider>,
    )
    const card = container.querySelector('[class*="rounded-xl"]')
    expect(card).toBeInTheDocument()
    expect(container.querySelector('[class*="rounded-full"]')).not.toBe(card)
    expect(screen.getByText(DEFAULT_SETTINGS.defaultModel)).toBeInTheDocument()

    rerender(
      <ReactFlowProvider>
        <TurnNodeComponent {...makeProps({ modelUsed: '' })} />
      </ReactFlowProvider>,
    )
    expect(screen.getByText(DEFAULT_SETTINGS.defaultModel)).toBeInTheDocument()
  })

  it('shows stationQuote for quote branches and persona snippet when systemPromptOverride is set', () => {
    const prompt = '> Quoted paragraph from parent\n\nWhy does this hold?'
    expect(stationQuote({ userPrompt: prompt })).toContain('Quoted paragraph')

    render(
      <ReactFlowProvider>
        <TurnNodeComponent
          {...makeProps({
            userPrompt: prompt,
            systemPromptOverride: 'Skeptical security auditor',
          })}
        />
      </ReactFlowProvider>,
    )

    expect(screen.getByText(/Quoted paragraph/)).toBeInTheDocument()
    expect(screen.getByText(/Skeptical security auditor/)).toBeInTheDocument()
  })

  it('allocates enough NODE_HEIGHT for a 2-line prompt plus quote and persona subtitles', () => {
    // 18px vertical padding+border + 16px header + 34px 2-line summary + 2*13px subtitles + 3*4px gaps = 106px
    expect(NODE_HEIGHT).toBeGreaterThanOrEqual(108)
  })
})
