import { Eye, EyeOff } from 'lucide-react'

interface MaskedInputProps {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  showPassword: boolean
  onToggleShow: () => void
  /** Optional id, wired to the label's `htmlFor` for accessible lookup. */
  id?: string
  name?: string
}

export function MaskedInput({
  label,
  value,
  onChange,
  placeholder,
  showPassword,
  onToggleShow,
  id,
  name,
}: MaskedInputProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-slate-400 mb-2">
        {label}
      </label>
      <div className="flex gap-2 items-center">
        <input
          id={id}
          name={name ?? id}
          type={showPassword ? 'text' : 'password'}
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          placeholder={placeholder}
        />
        <button
          type="button"
          onClick={onToggleShow}
          aria-label={showPassword ? 'Hide value' : 'Show value'}
          className="text-slate-400 hover:text-slate-300 transition-colors p-2"
        >
          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </div>
  )
}
