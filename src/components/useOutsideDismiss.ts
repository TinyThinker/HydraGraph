import { useEffect, type RefObject } from 'react'

/**
 * Closes a popover/dropdown when the user clicks outside (capture phase so
 * widgets like React Flow that stop propagation still dismiss it), moves focus
 * elsewhere, or presses Escape.
 */
export function useOutsideDismiss(
  open: boolean,
  ref: RefObject<HTMLElement | null>,
  onClose: () => void,
) {
  useEffect(() => {
    if (!open) return

    const handleOutside = (e: Event) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose()
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }

    document.addEventListener('pointerdown', handleOutside, true)
    document.addEventListener('focusin', handleOutside)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handleOutside, true)
      document.removeEventListener('focusin', handleOutside)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, ref, onClose])
}
