import { useContext, useEffect } from 'react'
import { CheckCircle, X } from 'lucide-react'
import { BundleContext } from '../context/BundleContext.jsx'

/**
 * Checkout modal – appears when the user clicks "Checkout" in the review panel.
 * Shows a full order summary with line items, totals, and a confirm button.
 */
export default function CheckoutModal() {
  const { showCheckout, closeCheckout, lineItems, totals } = useContext(BundleContext)

  // Close on Escape
  useEffect(() => {
    if (!showCheckout) return
    function onKey(e) { if (e.key === 'Escape') closeCheckout() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [showCheckout, closeCheckout])

  // Prevent body scroll while open
  useEffect(() => {
    document.body.style.overflow = showCheckout ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [showCheckout])

  if (!showCheckout) return null

  function handleShellClick(e) {
    if (e.target === e.currentTarget) closeCheckout()
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
      data-testid="checkout-modal"
      onClick={handleShellClick}
      className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
        onClick={closeCheckout}
        aria-hidden="true"
      />

      {/* Modal card */}
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-modal animate-scale-in">

        {/* Header */}
        <div className="flex items-center justify-between bg-primary px-6 py-4">
          <div className="flex items-center gap-2">
            <CheckCircle size={18} className="text-white" strokeWidth={2.2} />
            <h2 id="checkout-modal-title" className="text-base font-bold text-white">
              Order Summary
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close checkout"
            onClick={closeCheckout}
            className="rounded-full p-1 text-white/70 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Line items */}
        <div className="scrollbar-thin max-h-64 overflow-y-auto px-6 py-4">
          {lineItems.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted">
              Your cart is empty.
            </p>
          ) : (
            <ul className="divide-y divide-border-base">
              {lineItems.map(item => (
                <li
                  key={item.key}
                  className="flex items-center justify-between gap-2 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-800 leading-tight">
                      {item.product.title}
                      {item.variantName && (
                        <span className="font-normal text-muted"> – {item.variantName}</span>
                      )}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted">Qty: {item.qty}</p>
                  </div>

                  <p className="shrink-0 text-sm font-bold text-gray-900">
                    {item.isFree ? (
                      <span className="text-accent">FREE</span>
                    ) : item.isPlan ? (
                      `$${item.unitPrice.toFixed(2)}/mo`
                    ) : (
                      `$${(item.qty * item.unitPrice).toFixed(2)}`
                    )}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Totals */}
        <div className="border-t border-border-base bg-gray-50 px-6 py-4 space-y-1.5">
          {totals.plan && (
            <div className="flex justify-between text-[12px] text-muted">
              <span>Monthly plan</span>
              <span className="font-semibold text-primary">
                ${totals.plan.unitPrice.toFixed(2)}/mo
              </span>
            </div>
          )}
          {totals.savings > 0.01 && (
            <div className="flex justify-between text-[12px]">
              <span className="text-accent font-medium">Bundle savings</span>
              <span className="font-bold text-accent">−${totals.savings.toFixed(2)}</span>
            </div>
          )}
          <div className="flex items-baseline justify-between pt-1 border-t border-border-base mt-2">
            <span className="text-base font-extrabold text-gray-900">Total</span>
            <span className="text-2xl font-extrabold text-gray-900">
              ${totals.total.toFixed(2)}
            </span>
          </div>
          <p className="text-[10px] text-muted">+ applicable taxes · free shipping included</p>
        </div>

        {/* Actions */}
        <div className="px-6 pb-6 pt-3 space-y-2">
          <button
            type="button"
            className="btn-primary rounded-md"
            onClick={closeCheckout}
          >
            Confirm Order
          </button>
          <button
            type="button"
            onClick={closeCheckout}
            className="w-full text-center text-sm text-muted hover:text-gray-700 transition-colors"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  )
}
