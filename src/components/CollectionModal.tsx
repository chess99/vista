import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { useWorld } from '../world'
export function CollectionModal({
  label,
  icon,
  children,
}: {
  label: string
  icon: ReactNode
  children: ReactNode
}) {
  const world = useWorld()
  const ref = useRef<HTMLDivElement>(null)
  const close = useRef(world.close)
  close.current = world.close
  useEffect(() => {
    const old = document.activeElement as HTMLElement | null
    const node = ref.current!
    node.focus()
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        close.current()
        return
      }
      if (e.key !== 'Tab') return
      const targets = [
        ...node.querySelectorAll<HTMLElement>(
          'input,textarea,button:not(:disabled),select,a[href],summary',
        ),
      ].filter((n) => n.offsetWidth)
      if (e.shiftKey && (document.activeElement === targets[0] || document.activeElement === node)) {
        targets.at(-1)?.focus()
        e.preventDefault()
      } else if (!e.shiftKey && document.activeElement === targets.at(-1)) {
        targets[0]?.focus()
        e.preventDefault()
      }
    }
    window.addEventListener('keydown', key, true)
    return () => {
      window.removeEventListener('keydown', key, true)
      old?.focus({ preventScroll: true })
    }
  }, [])
  return (
    <div
      className="collection-back"
      onPointerDown={(e) => {
        if (e.currentTarget === e.target) world.close()
      }}
    >
      <div
        className="collection-modal glass"
        role="dialog"
        aria-modal
        aria-label={label}
        tabIndex={-1}
        ref={ref}
      >
        <div className="sheet-heading">
          <h2>
            {icon}
            {label}
          </h2>
          <button className="icon-button close" aria-label="关闭窗口" onClick={world.close}>
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
