/**
 * Shared quantity stepper used in both the product cards and the review panel.
 * Props:
 *   value       – current quantity (number)
 *   onIncrement – () => void
 *   onDecrement – () => void
 *   size        – 'sm' (default, for product cards) | 'xs' (for review panel)
 */
export default function QuantityStepper({
  value,
  onIncrement,
  onDecrement,
  size = 'sm',
}) {
  const xs = size === 'xs'

  return (
    <div
      className="inline-flex items-center gap-1"
      data-testid="quantity-stepper"
    >
      <button
        type="button"
        onClick={onDecrement}
        disabled={value === 0}
        aria-label="Decrease quantity"
        className={`stepper-btn ${xs ? 'w-6 h-6 text-xs' : 'w-7 h-7 text-sm'}`}
      >
        −
      </button>

      <span
        data-testid="stepper-value"
        className={`text-center font-semibold text-gray-800 tabular-nums select-none
                    ${xs ? 'w-5 text-xs' : 'w-7 text-sm'}`}
      >
        {value}
      </span>

      <button
        type="button"
        onClick={onIncrement}
        aria-label="Increase quantity"
        className={`stepper-btn ${xs ? 'w-6 h-6 text-xs' : 'w-7 h-7 text-sm'}`}
      >
        +
      </button>
    </div>
  )
}
