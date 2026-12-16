import { useEffect, useRef, useState } from 'react'
import { SendHorizontal, Split } from 'lucide-react'
import { useTreeStore } from '../store/useTreeStore'
import { useSelectionStore } from '../store/useSelectionStore'
import { useComposerStore } from '../store/useComposerStore'
import { useActiveNodeId } from './useActiveNodeId'
import { FanOutModal } from './FanOutModal'

const MAX_INPUT_HEIGHT = 200

/**
 * Fixed bottom input for the chat pane. Submitting forks a fresh child off the
 * active node, dispatches the prompt into it, and moves the active selection to
 * that new child (which also re-focuses the graph).
 *
 * The draft lives in `useComposerStore` rather than local state so "branch on
 * this" can seed it with a quoted passage from a response.
 */
export function ChatInputBar() {
  const forkAndSubmit = useTreeStore((s) => s.forkAndSubmit)
  const activeId = useActiveNodeId()
  const draft = useComposerStore((s) => s.draft)
  const setDraft = useComposerStore((s) => s.setDraft)
  const focusNonce = useComposerStore((s) => s.focusNonce)
  const [busy, setBusy] = useState(false)
  const [fanOpen, setFanOpen] = useState(false)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  // Auto-grow the textarea as draft changes (e.g. seeded quotes) up to MAX_INPUT_HEIGHT.
  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.style.height = 'auto'
    if (draft && el.scrollHeight > 0) {
      el.style.height = `${Math.min(el.scrollHeight, MAX_INPUT_HEIGHT)}px`
    } else {
      el.style.height = ''
    }
  }, [draft])

  // A seeded quote should leave the caret below it, ready to type the question.
  useEffect(() => {
    if (focusNonce === 0) return
    const el = inputRef.current
    if (!el) return
    el.focus()
    el.setSelectionRange(el.value.length, el.value.length)
  }, [focusNonce])

  const send = async () => {
    const text = draft.trim()
    if (!text || !activeId || busy) return
    setBusy(true)
    setDraft('')
    try {
      const childId = await forkAndSubmit(activeId, text)
      if (childId) useSelectionStore.getState().selectAndFocus(childId)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="shrink-0 rounded-xl border border-[#22252e] bg-[#101114] p-3">
      <textarea
        ref={inputRef}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            send()
          }
        }}
        placeholder={activeId ? 'Write a follow-up…' : 'Select a node to start…'}
        disabled={!activeId || busy}
        rows={2}
        data-testid="chat-input"
        className="max-h-[200px] w-full resize-none overflow-y-auto bg-transparent text-sm text-slate-200 placeholder-slate-500 focus:outline-none disabled:opacity-50"
      />
      <div className="mt-2 flex items-center justify-between gap-2">
        <button
          onClick={() => setFanOpen(true)}
          disabled={!activeId}
          title="Fan-out to several models"
          data-testid="chat-fanout"
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-400 transition-colors hover:bg-[#16181d] hover:text-slate-200 disabled:opacity-40"
        >
          <Split size={13} /> Fan-out
        </button>
        <button
          onClick={send}
          disabled={!draft.trim() || !activeId || busy}
          data-testid="chat-send"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#6e7bf2] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#5c6ae8] disabled:opacity-40"
        >
          Send <SendHorizontal size={13} />
        </button>
      </div>
      <FanOutModal open={fanOpen} onClose={() => setFanOpen(false)} />
    </div>
  )
}
