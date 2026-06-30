import { useContext } from 'react'
import { ShieldCheck, Truck } from 'lucide-react'
import { BundleContext } from '../../context/BundleContext.jsx'
import QuantityStepper from '../QuantityStepper.jsx'

// Category display order + labels
const CATEGORY_ORDER  = ['cameras', 'sensors', 'accessories']
const CATEGORY_LABELS = {
  cameras:     'Cameras',
  sensors:     'Sensors',
  accessories: 'Accessories',
}

// ─── Sub-components ────────────────────────────────────────────────────────

/** Circular satisfaction guarantee badge */
function GuaranteeBadge() {
  return (
    <div className="relative flex h-[64px] w-[64px] shrink-0 rotate-[-12deg] items-center justify-center rounded-full bg-primary text-white shadow-sm">
      {/* Outer ring */}
      <div className="absolute inset-1 rounded-full border border-white/70" />
      {/* Inner ring */}
      <div className="absolute inset-[7px] rounded-full border border-white/40" />
      {/* Content */}
      <div className="flex flex-col items-center justify-center text-center">
        <ShieldCheck size={14} className="mb-0.5 text-white" strokeWidth={2.2} />
        <p className="text-[11px] font-extrabold leading-none">100%</p>
        <p className="mt-0.5 text-[7px] font-semibold leading-tight">
          satisfaction
          <br />guarantee
        </p>
      </div>
    </div>
  )
}

/** Return policy card */
function ReturnPolicy() {
  return (
    <div className="flex items-center gap-3">
      <GuaranteeBadge />
      <div className="min-w-0 flex-1 text-right rounded-md">
        <p className="inline-block bg-primary px-2 py-0.5 text-[9px] font-bold text-white">
          as low as $12.99 /mo
        </p>
      </div>
    </div>
  )
}

/** Single line-item row in the review panel */
function LineItem({ item, onIncrement, onDecrement }) {
  const lineTotal    = item.qty * item.unitPrice
  const lineOriginal = item.qty * item.originalUnitPrice
  const hasDiscount  = lineOriginal > lineTotal + 0.005

  return (
    <div
      data-testid={`review-item-${item.key}`}
      className="grid grid-cols-[34px_1fr_auto_auto] items-center gap-2 py-1.5"
    >
      <div className="flex h-8 w-8 items-center justify-center bg-white">
        <img
          src={item.product.imageUrl}
          alt=""
          className="max-h-7 max-w-7 object-contain"
          loading="lazy"
        />
      </div>

      {/* Name */}
      <p className="min-w-0 text-[11px] font-semibold leading-tight text-gray-800">
        {item.product.title}
        {item.variantName && (
          <span className="block font-normal text-muted">{item.variantName}</span>
        )}
      </p>

      <QuantityStepper
        value={item.qty}
        onIncrement={onIncrement}
        onDecrement={onDecrement}
        size="xs"
      />

      {/* Price */}
      <div className="shrink-0 text-right">
        {item.isFree ? (
          <span className="text-[10px] font-bold text-primary">FREE</span>
        ) : (
          <>
            {hasDiscount && (
              <span className="block text-[9px] leading-none text-gray-400 line-through">
                ${lineOriginal.toFixed(2)}
              </span>
            )}
            <span className="text-[10px] font-bold text-primary">
              ${lineTotal.toFixed(2)}
            </span>
          </>
        )}
      </div>
    </div>
  )
}

/** Plan line-item (shows /mo pricing, no stepper) */
function PlanItem({ item }) {
  return (
    <div
      data-testid={`review-item-${item.key}`}
      className="flex items-center gap-2 py-1.5"
    >
      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-sm border border-primary/20 bg-white">
        <ShieldCheck size={13} className="text-primary" strokeWidth={2.3} />
      </div>

      <p className="min-w-0 flex-1 text-[11px] font-bold text-primary">
        {item.product.title}
      </p>

      <div className="shrink-0 text-right">
        {item.originalUnitPrice > item.unitPrice + 0.005 && (
          <span className="block text-[9px] leading-none text-gray-400 line-through">
            ${item.originalUnitPrice.toFixed(2)}/mo
          </span>
        )}
        <span className="text-[10px] font-bold text-primary">
          ${item.unitPrice.toFixed(2)}/mo
        </span>
      </div>
    </div>
  )
}

// ─── Main component ─────────────────────────────────────────────────────────

export default function ReviewPanel() {
  const {
    lineItems,
    totals,
    incrementQuantity,
    decrementQuantity,
    openCheckout,
    saveConfiguration,
  } = useContext(BundleContext)

  // Group non-plan items by category (in display order)
  const grouped = {}
  for (const cat of CATEGORY_ORDER) {
    const items = lineItems.filter(i => i.category === cat && !i.isPlan)
    if (items.length > 0) grouped[cat] = items
  }
  const planItem = lineItems.find(i => i.isPlan)
  const hasItems = lineItems.length > 0

  return (
    <div
      data-testid="review-panel"
      className="overflow-hidden bg-[#eaf2ff] px-5 py-4 shadow-review rounded-lg"
    >
      {/* ── Header ── */}
      <div className="pb-3">
        <p className="mb-3 text-[9px] font-bold uppercase tracking-[0.18em] text-gray-500">Review</p>
        <h2 className="text-[17px] font-extrabold leading-tight text-gray-900">Your security system</h2>
        <p className="mt-1 max-w-[245px] text-[11px] leading-snug text-gray-500">
          Review your personalized protection system designed to keep what matters most safe.
        </p>
      </div>

      {/* ── Items ── */}
      <div className="scrollbar-thin max-h-[630px] overflow-y-auto">
        {!hasItems ? (
          <p className="py-6 text-center text-sm text-muted">
            Add products to build your system.
          </p>
        ) : (
          <div className="space-y-3">

            {/* Regular categories */}
            {CATEGORY_ORDER.map(cat => {
              const items = grouped[cat]
              if (!items) return null
              return (
                <section key={cat}>
                  <h3 className="mb-1 text-[9px] font-bold uppercase tracking-[0.12em] text-gray-400">
                    {CATEGORY_LABELS[cat]}
                  </h3>
                  <div className="divide-y divide-gray-200/70">
                    {items.map(item => (
                      <LineItem
                        key={item.key}
                        item={item}
                        onIncrement={() => incrementQuantity(item.product.id, item.variantId)}
                        onDecrement={() => decrementQuantity(item.product.id, item.variantId)}
                      />
                    ))}
                  </div>
                </section>
              )
            })}

            {/* Plan */}
            {planItem && (
              <section>
                <h3 className="mb-1 text-[9px] font-bold uppercase tracking-[0.12em] text-gray-400">
                  Plan
                </h3>
                <PlanItem item={planItem} />
              </section>
            )}

            {/* Shipping */}
            <div className="flex items-center justify-between border-t border-gray-200/70 py-2">
              <div className="flex items-center gap-2 text-[11px] font-semibold text-gray-800">
                <Truck size={18} className="text-teal-500" strokeWidth={2} />
                Fast Shipping
              </div>
              <div className="text-right">
                <span className="block text-[9px] leading-none text-gray-400 line-through">$5.00</span>
                <span className="text-[10px] font-bold text-primary">FREE</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── Totals + CTA ── */}
      <div className="space-y-2 pt-2">

        {/* Return / guarantee */}
        {hasItems && <ReturnPolicy />}

        {/* Savings banner */}
        {totals.savings > 0.01 && (
          <div className="text-center">
            <p className="text-[10px] font-semibold text-accent">
              Congrats! You&apos;re saving{' '}
              <strong>${totals.savings.toFixed(2)}</strong> on your security bundle!
            </p>
          </div>
        )}

        {/* Total row */}
        {hasItems && (
          <div className="flex items-end justify-between">
            <div>
              {totals.plan && (
                <p className="text-[9px] text-muted">one-time total</p>
              )}
            </div>
            <div className="text-right">
              {totals.savings > 0.01 && (
                <span className="mr-2 text-[12px] text-gray-400 line-through">
                  ${totals.originalSubtotal.toFixed(2)}
                </span>
              )}
              <span data-testid="review-total" className="text-[22px] font-extrabold text-primary">
                ${totals.total.toFixed(2)}
              </span>
            </div>
          </div>
        )}

        {/* Checkout */}
        <button
          type="button"
          onClick={openCheckout}
          disabled={!hasItems}
          data-testid="checkout-btn"
          className="btn-primary rounded-md"
        >
          Checkout
        </button>

        {/* Save for later */}
        <button
          type="button"
          onClick={saveConfiguration}
          data-testid="save-btn"
          className="w-full text-center text-[12px] font-semibold text-primary
                     hover:underline focus-visible:underline"
        >
          Save my system for later
        </button>
      </div>
    </div>
  )
}
