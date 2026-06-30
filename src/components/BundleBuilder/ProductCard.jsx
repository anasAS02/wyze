import { useContext } from 'react'
import { CheckCircle } from 'lucide-react'
import { BundleContext } from '../../context/BundleContext.jsx'
import QuantityStepper from '../QuantityStepper.jsx'

/**
 * Individual product card rendered inside a step accordion.
 * Handles:
 *   - Variant (colour) swatch selection – persists per-variant quantities independently
 *   - Quantity stepper bound to the active variant
 *   - Selected border highlight when any variant has qty > 0
 */
export default function ProductCard({ product }) {
  const {
    quantities,
    selectedVariants,
    setVariant,
    incrementQuantity,
    decrementQuantity,
  } = useContext(BundleContext)

  const pQtys       = quantities[product.id] || {}
  const hasVariants = Array.isArray(product.variants) && product.variants.length > 0

  // Pre-populated products show a read-only card; no add/remove controls
  const isPrepopulated = product.isPrepopulatedOnly ?? false

  // Plan products use radio-style selection (qty is 0 or 1, no stepper)
  const isPlan = product.isPlan ?? false

  // Active variant for this card (drives the stepper display)
  const activeVariantId = hasVariants
    ? (selectedVariants[product.id] || product.variants[0].id)
    : 'default'

  // Stepper value = qty of the currently selected variant
  const currentQty = pQtys[activeVariantId] || 0

  // Card is "selected" if ANY variant has qty > 0
  const totalQty   = Object.values(pQtys).reduce((a, b) => a + b, 0)
  const isSelected = totalQty > 0

  const hasDiscount = product.pricing?.original != null &&
                      product.pricing.original > product.pricing.active
  const isFree      = (product.pricing?.active ?? 0) === 0

  // Plan: selecting the card sets qty to 1; clicking again deselects (sets to 0)
  function handlePlanToggle() {
    const qty = pQtys['default'] || 0
    if (qty > 0) {
      decrementQuantity(product.id, 'default')
    } else {
      incrementQuantity(product.id, 'default')
    }
  }

  return (
    <div
      data-testid={`product-card-${product.id}`}
      className={[
        'relative flex min-h-[142px] bg-white border overflow-hidden rounded-lg',
        'transition-colors duration-150',
        product.id === 'wyze-battery-cam-pro' ? 'sm:col-span-2 sm:mx-auto sm:w-full sm:max-w-[calc(50%-6px)]' : '',
        isSelected
          ? 'border-primary shadow-[0_0_0_1px_#4f35e5]'
          : 'border-transparent shadow-card hover:border-primary/30',
      ].join(' ')}
    >
      {/* ── Image ── */}
      <div className="relative flex w-[115px] shrink-0 items-center justify-center bg-white p-4">
        {product.badge && (
          <span className="badge-save" data-testid={`badge-${product.id}`}>
            {product.badge}
          </span>
        )}
        <img
          src={product.imageUrl}
          alt={product.title}
          className="max-h-[92px] w-full object-contain drop-shadow-sm"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src =
              'https://placehold.co/400x200/f3f6fc/3F32A3?text=Wyze'
          }}
        />
      </div>

      {/* ── Body ── */}
      <div className="flex min-w-0 flex-1 flex-col p-3.5 pl-1">
        {/* Title */}
        <h3 className="text-[13px] font-bold leading-tight text-gray-950">
          {product.title}
        </h3>

        {/* Description */}
        {product.description && (
          <p className="mt-1 text-[10px] leading-snug text-gray-500 line-clamp-2">
            {product.description}
          </p>
        )}

        {/* Learn More */}
        {product.learnMoreUrl && (
          <a
            href={product.learnMoreUrl}
            onClick={(e) => e.preventDefault()}
            className="mt-0.5 w-fit text-[10px] font-bold text-primary hover:underline"
            tabIndex={-1}
          >
            Learn More
          </a>
        )}

        {/* Plan badge */}
        {product.isPlan && (
          <span className="mt-1 self-start rounded-sm bg-primary-50 px-2 py-0.5 text-[10px] font-semibold text-primary">
            Included in plan
          </span>
        )}

        {/* Colour choices */}
        {hasVariants && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5" role="group" aria-label="Colour options">
            {product.variants.map((v) => {
              const isActive = activeVariantId === v.id
              const isLight  = v.colorCode === '#FFFFFF' || v.colorCode?.toLowerCase() === '#ffffff'
              return (
                <button
                  key={v.id}
                  type="button"
                  aria-label={`Select ${v.name}`}
                  aria-pressed={isActive}
                  data-testid={`variant-${product.id}-${v.id}`}
                  onClick={() => setVariant(product.id, v.id)}
                  className={[
                    'inline-flex h-6 items-center gap-1 rounded-sm border px-2 text-[9px] font-semibold',
                    'text-gray-700 transition-colors',
                    isActive ? 'border-primary bg-primary-50' : 'border-gray-200 bg-white hover:border-primary/40',
                  ].join(' ')}
                >
                  <span
                    className={[
                      'h-2.5 w-2.5 rounded-full',
                      isLight ? 'border border-gray-300' : '',
                    ].join(' ')}
                    style={{ backgroundColor: v.colorCode }}
                  />
                  {v.name}
                </button>
              )
            })}
          </div>
        )}

        {/* Stepper + Price */}
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          {/* Pre-populated: no add-control; show a read-only included label */}
          {isPrepopulated ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-accent">
              <CheckCircle size={12} strokeWidth={2.5} />
              Included
            </span>
          ) : isPlan ? (
            /* Plan: single radio-style select button */
            <button
              type="button"
              aria-pressed={isSelected}
              onClick={handlePlanToggle}
              className={[
                'inline-flex items-center gap-1.5 rounded-sm border px-3 py-1.5 text-[11px] font-semibold transition-colors',
                isSelected
                  ? 'border-primary bg-primary text-white'
                  : 'border-primary bg-white text-primary hover:bg-primary-50',
              ].join(' ')}
            >
              {isSelected && <CheckCircle size={12} strokeWidth={2.5} />}
              {isSelected ? 'Selected' : 'Select plan'}
            </button>
          ) : (
            /* Regular product: quantity stepper */
            <QuantityStepper
              value={currentQty}
              onIncrement={() => incrementQuantity(product.id, activeVariantId)}
              onDecrement={() => decrementQuantity(product.id, activeVariantId)}
              size="sm"
            />
          )}

          <div className="text-right">
            {isFree ? (
              <span className="text-[12px] font-bold text-primary">FREE</span>
            ) : (
              <div className="flex flex-col items-end">
                {hasDiscount && (
                  <span className="text-[10px] leading-none text-red-400 line-through">
                    ${product.pricing.original.toFixed(2)}
                  </span>
                )}
                <span className="text-[13px] font-semibold leading-tight text-gray-700">
                  ${product.pricing.active.toFixed(2)}
                </span>
              </div>
            )}
            {product.isPlan && (
              <p className="text-[9px] text-muted">/mo</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
