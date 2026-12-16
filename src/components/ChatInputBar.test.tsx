import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import { ChatInputBar } from './ChatInputBar'
import { useSelectionStore } from '../store/useSelectionStore'
import { useComposerStore } from '../store/useComposerStore'

const forkAndSubmit = vi.fn(async () => 'child-9')

vi.mock('../store/useTreeStore', () => ({
  useTreeStore: (selector: (s: unknown) => unknown) =>
    selector({ forkAndSubmit, nodes: new Map() }),
}))

beforeEach(() => {
  forkAndSubmit.mockClear()
  useSelectionStore.setState({ selectedNodeId: 'root-1', focusNonce: 0 })
  useComposerStore.setState({ draft: '', focusNonce: 0 })
})

describe('ChatInputBar', () => {
  it('forks a child off the active node and shifts selection to it', async () => {
    render(<ChatInputBar />)
    fireEvent.change(screen.getByTestId('chat-input'), { target: { value: 'hello there' } })
    fireEvent.click(screen.getByTestId('chat-send'))

    await waitFor(() => expect(forkAndSubmit).toHaveBeenCalledWith('root-1', 'hello there'))
    await waitFor(() => expect(useSelectionStore.getState().selectedNodeId).toBe('child-9'))
    expect(useSelectionStore.getState().focusNonce).toBe(1)
  })

  it('does not submit blank input', () => {
    render(<ChatInputBar />)
    fireEvent.change(screen.getByTestId('chat-input'), { target: { value: '   ' } })
    fireEvent.click(screen.getByTestId('chat-send'))
    expect(forkAndSubmit).not.toHaveBeenCalled()
  })

  it('submits on Enter without Shift', async () => {
    render(<ChatInputBar />)
    const input = screen.getByTestId('chat-input')
    fireEvent.change(input, { target: { value: 'via enter' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    await waitFor(() => expect(forkAndSubmit).toHaveBeenCalledWith('root-1', 'via enter'))
  })

  it('auto-grows textarea height up to 200px when a quote is seeded and resets when cleared', () => {
    render(<ChatInputBar />)
    const input = screen.getByTestId('chat-input') as HTMLTextAreaElement
    Object.defineProperty(input, 'scrollHeight', { configurable: true, value: 120 })

    act(() => {
      useComposerStore.getState().seedQuote('A multi-line quoted passage from an assistant reply.')
    })
    expect(input.style.height).toBe('120px')

    Object.defineProperty(input, 'scrollHeight', { configurable: true, value: 320 })
    act(() => {
      useComposerStore.getState().seedQuote('Another very tall quoted passage.')
    })
    expect(input.style.height).toBe('200px')

    act(() => {
      useComposerStore.getState().setDraft('')
    })
    expect(input.style.height).toBe('')
  })
})
