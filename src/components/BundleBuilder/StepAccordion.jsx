import { useContext } from 'react'
import {
  Camera,
  ChevronDown,
  Grid3X3,
  Shield,
  Wifi,
} from 'lucide-react'
import { BundleContext } from '../../context/BundleContext.jsx'
import ProductCard from './ProductCard.jsx'

// Step icon map
const STEP_ICON = {
  cameras:     Camera,
  plans:       Shield,
  sensors:     Wifi,
  accessories: Grid3X3,
}

/**
 * Accordion wrapper for a single step.
 * Clicking the header toggles open/closed.
 * "Next" button advances to the following step.
 */
export default function StepAccordion({ step, stepIndex, totalSteps }) {
  const { bundleData, activeStep, setActiveStep, selectedCounts } =
    useContext(BundleContext)

  const isOpen = activeStep === step.id
  const count  = selectedCounts[step.id] || 0

  const Icon     = STEP_ICON[step.category] || Shield
  const products = bundleData?.products.filter(p => p.stepId === step.id) || []
  const isLast   = stepIndex === totalSteps - 1
  const nextStep = !isLast ? bundleData?.steps[stepIndex + 1] : null

  function handleNext() {
    if (nextStep) setActiveStep(nextStep.id)
  }

  return (
    <div
      className={[
        'overflow-hidden border-b border-gray-300 bg-white transition-colors duration-150 rounded-lg',
        isOpen ? 'bg-[#eef4ff]' : 'bg-white',
      ].join(' ')}
    >
      {/* ── Header ── */}
      <button
        type="button"
        onClick={() => setActiveStep(step.id)}
        aria-expanded={isOpen}
        data-testid={`step-header-${step.id}`}
        className={[
          'flex w-full items-center justify-between px-3 py-2.5 text-left select-none',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
          isOpen ? 'border-b border-gray-300 bg-[#e9f1fe] rounded-t-lg' : 'bg-white',
        ].join(' ')}
      >
        {/* Left: icon + label */}
        <div className="flex items-center gap-2">
          <div
            className={[
              'flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border transition-colors',
              isOpen
                ? 'border-gray-400 bg-white text-gray-500'
                : 'border-gray-300 bg-white text-gray-400',
            ].join(' ')}
          >
            <Icon size={13} strokeWidth={1.8} />
          </div>

          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-gray-500">
              Step {step.number} of {totalSteps}
            </p>
            <p className="text-[17px] font-semibold leading-tight text-black">
              {step.title}
            </p>
          </div>
        </div>

        {/* Right: count + chevron */}
        <div className="flex shrink-0 items-center gap-2">
          {count > 0 && (
            <span data-testid={`step-count-${step.id}`} className="text-[10px] font-semibold text-primary">
              {count} selected
            </span>
          )}
          <ChevronDown
            size={14}
            className={`text-primary transition-transform ${isOpen ? 'rotate-180' : ''}`}
          />
        </div>
      </button>

      {/* ── Expanded content ── */}
      {isOpen && (
        <div className="bg-[#eaf2ff] px-3 pb-4 pt-3">
          {products.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted">
              No products available.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:justify-items-stretch">
              {products.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {/* Next step button */}
          {!isLast && nextStep && (
            <div className="mt-3 flex justify-center">
              <button
                type="button"
                onClick={handleNext}
                data-testid={`next-step-btn-${step.id}`}
                className="rounded-md border border-primary bg-white px-8 py-2
                           text-[13px] font-semibold text-primary shadow-sm
                           hover:bg-primary-50 active:bg-primary-100 transition-colors"
              >
                Next: {nextStep.title}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
