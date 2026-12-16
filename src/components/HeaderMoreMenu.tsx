import { useCallback, useRef, useState } from 'react'
import { LayoutGrid, MoreHorizontal } from 'lucide-react'
import { ExportButton } from './ExportButton'
import { ImportButton } from './ImportButton'
import { useOutsideDismiss } from './useOutsideDismiss'

export function HeaderMoreMenu({ onRelayout }: { onRelayout: () => void }) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const close = useCallback(() => setOpen(false), [])
  useOutsideDismiss(open, menuRef, close)

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title="More actions"
        aria-label="More actions"
        className="text-slate-400 hover:text-slate-200 transition-colors p-2"
      >
        <MoreHorizontal size={20} />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 z-30 flex items-center gap-1 rounded-lg border border-[#22252e] bg-[#101114] p-1 shadow-2xl">
          <button
            type="button"
            onClick={() => {
              setOpen(false)
              onRelayout()
            }}
            className="text-slate-400 hover:text-slate-200 transition-colors p-2"
            title="Re-run auto-layout for the whole tree"
          >
            <LayoutGrid size={18} />
          </button>
          <ExportButton />
          <ImportButton />
        </div>
      )}
    </div>
  )
}
