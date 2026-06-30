import { useContext } from 'react'
import { CheckCircle } from 'lucide-react'
import { BundleContext } from '../context/BundleContext.jsx'

/**
 * Animated toast notification – rendered at the bottom-centre of the screen.
 * Visibility is driven by BundleContext.toast state.
 */
export default function Toast() {
  const { toast } = useContext(BundleContext)

  if (!toast.visible) return null

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="toast"
      className={[
        'fixed bottom-6 left-1/2 z-50 -translate-x-1/2',
        'flex items-center gap-2.5 rounded-2xl bg-gray-900 px-5 py-3.5',
        'text-white shadow-modal',
        'animate-slide-up',
      ].join(' ')}
    >
      <CheckCircle size={17} className="shrink-0 text-accent" strokeWidth={2.5} />
      <span className="text-sm font-semibold whitespace-nowrap">{toast.message}</span>
    </div>
  )
}
