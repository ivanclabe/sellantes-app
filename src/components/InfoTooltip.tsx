import { useId, useState } from 'react'
import { Info } from 'lucide-react'

export function InfoTooltip({ text, className = '' }: { text: string; className?: string }) {
  const [open, setOpen] = useState(false)
  const id = useId()

  return (
    <span className={`relative inline-flex ${className}`}>
      <button
        type="button"
        aria-describedby={open ? id : undefined}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={(e) => {
          e.stopPropagation()
          setOpen(true)
        }}
        className="flex h-4 w-4 items-center justify-center rounded-full text-gray-400 transition hover:text-indigo-500 dark:text-gray-500 dark:hover:text-indigo-400"
      >
        <Info className="h-3.5 w-3.5" />
        <span className="sr-only">Más información</span>
      </button>
      {open && (
        <span
          id={id}
          role="tooltip"
          className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 w-52 -translate-x-1/2 rounded-lg bg-gray-900 px-3 py-2 text-[11px] font-normal normal-case leading-relaxed text-white shadow-lg dark:bg-gray-700"
        >
          {text}
          <span className="absolute left-1/2 top-full -mt-1 h-2 w-2 -translate-x-1/2 rotate-45 bg-gray-900 dark:bg-gray-700" />
        </span>
      )}
    </span>
  )
}
