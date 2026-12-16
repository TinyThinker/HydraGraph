import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { HeaderBar } from './HeaderBar'
import { useSettingsStore, DEFAULT_SETTINGS } from '../store/settingsStore'
import { useTreeStore } from '../store/useTreeStore'
import { useSelectionStore } from '../store/useSelectionStore'
import { useSettingsModalStore } from '../store/useSettingsModalStore'
import { useStageStore } from '../store/useStageStore'
import { db } from '../db/ChatDatabase'
import type { TurnNode } from '../types'

const BANNER = /No LLM provider configured/i

beforeEach(async () => {
  await db.delete()
  await db.open()
  // Default settings: Ollama at its default URL, no API keys → "needs provider".
  useSettingsStore.setState({ settings: DEFAULT_SETTINGS, hydrated: true })
})

afterEach(async () => {
  await db.delete()
})

describe('HeaderBar first-run banner', () => {
  it('shows the banner when no provider is configured', () => {
    render(<HeaderBar />)
    expect(screen.getByText(BANNER)).toBeInTheDocument()
  })

  it('clears the banner as soon as a key lands in the settings store — no reload', async () => {
    render(<HeaderBar />)
    expect(screen.getByText(BANNER)).toBeInTheDocument()

    // The Settings modal writes through useSettingsStore; HeaderBar must react to
    // that same store rather than a stale private copy.
    await act(async () => {
      await useSettingsStore.getState().updateSettings({ openRouterApiKey: 'or-key' })
    })

    expect(screen.queryByText(BANNER)).not.toBeInTheDocument()
  })
})

function node(overrides: Partial<TurnNode>): TurnNode {
  return {
    id: 'x', treeId: 't', parentId: null, childrenIds: [], userPrompt: 'q',
    assistantResponse: 'a', positionX: 0, positionY: 0, isCollapsed: false,
    status: 'idle', modelUsed: 'm', timestamp: 0, ...overrides,
  }
}

describe('HeaderBar Compare button', () => {
  afterEach(() => {
    useTreeStore.setState({ nodes: new Map() })
    useSelectionStore.setState({ selectedNodeId: null })
  })

  it('is disabled with no siblings and enabled with >=2', () => {
    useTreeStore.setState({ nodes: new Map([['root', node({ id: 'root' })]]) })
    useSelectionStore.setState({ selectedNodeId: 'root' })
    const solo = render(<HeaderBar />)
    expect(screen.getByTitle('Compare sibling branches')).toBeDisabled()
    solo.unmount()

    useTreeStore.setState({
      nodes: new Map([
        ['root', node({ id: 'root' })],
        ['a', node({ id: 'a', parentId: 'root' })],
        ['b', node({ id: 'b', parentId: 'root' })],
      ]),
    })
    useSelectionStore.setState({ selectedNodeId: 'a' })
    render(<HeaderBar />)
    expect(screen.getByTitle('Compare sibling branches')).toBeEnabled()
  })
})

describe('HeaderBar Settings modal', () => {
  afterEach(() => useSettingsModalStore.setState({ open: false }))

  it('opens from the shared store, so other components can open it', () => {
    render(<HeaderBar />)
    expect(screen.queryByRole('heading', { name: 'Settings' })).not.toBeInTheDocument()
    act(() => useSettingsModalStore.getState().openSettings())
    expect(screen.getByRole('heading', { name: 'Settings' })).toBeInTheDocument()
  })

  it('exposes aria-label on the Settings button and dismisses CostReceipt on outside click or Escape', () => {
    render(<HeaderBar />)
    expect(screen.getByRole('button', { name: 'Settings' })).toBeInTheDocument()

    const receiptBtn = screen.getByRole('button', { name: 'Cost receipt for this tree' })
    fireEvent.click(receiptBtn)
    expect(screen.getByText(/No priced turns yet/i)).toBeInTheDocument()

    fireEvent.pointerDown(document.body)
    expect(screen.queryByText(/No priced turns yet/i)).not.toBeInTheDocument()

    fireEvent.click(receiptBtn)
    expect(screen.getByText(/No priced turns yet/i)).toBeInTheDocument()
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByText(/No priced turns yet/i)).not.toBeInTheDocument()
  })
})

describe('HeaderBar mode switcher', () => {
  afterEach(() => {
    useTreeStore.setState({ nodes: new Map() })
    useSelectionStore.setState({ selectedNodeId: null })
    useStageStore.setState({ stage: 'map' })
  })

  it('disables Compare when selected node has <2 siblings and enables it with >=2', () => {
    useTreeStore.setState({ nodes: new Map([['root', node({ id: 'root' })]]) })
    useSelectionStore.setState({ selectedNodeId: 'root' })
    const solo = render(<HeaderBar />)

    expect(screen.getByRole('button', { name: /Map/i })).toBeEnabled()
    expect(screen.getByRole('button', { name: /Thread/i })).toBeEnabled()
    expect(screen.getByRole('button', { name: /^Compare/i })).toBeDisabled()
    expect(screen.getByRole('button', { name: /Report/i })).toBeEnabled()
    solo.unmount()

    useTreeStore.setState({
      nodes: new Map([
        ['root', node({ id: 'root', childrenIds: ['a', 'b'] })],
        ['a', node({ id: 'a', parentId: 'root' })],
        ['b', node({ id: 'b', parentId: 'root' })],
      ]),
    })
    useSelectionStore.setState({ selectedNodeId: 'a' })
    render(<HeaderBar />)
    expect(screen.getByRole('button', { name: /^Compare/i })).toBeEnabled()
  })
})
