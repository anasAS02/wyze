import { useContext } from 'react'
import { BundleContext } from './context/BundleContext.jsx'
import StepAccordion from './components/BundleBuilder/StepAccordion.jsx'
import ReviewPanel from './components/ReviewPanel/ReviewPanel.jsx'
import CheckoutModal from './components/CheckoutModal.jsx'
import Toast from './components/Toast.jsx'

// ─── Loading skeleton ─────────────────────────────────────────────────────────

function Skeleton() {
  return (
    <div className="space-y-3 animate-pulse">
      {[1, 2, 3, 4].map(i => (
        <div key={i} className="h-[60px] bg-white shadow-card" />
      ))}
    </div>
  )
}

// ─── Error state ──────────────────────────────────────────────────────────────

function ErrorState({ message }) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
      <p className="text-sm font-semibold text-red-700">Failed to load bundle data</p>
      <p className="mt-1 text-xs text-red-500">{message}</p>
      <button
        onClick={() => window.location.reload()}
        className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
      >
        Retry
      </button>
    </div>
  )
}

// ─── App ─────────────────────────────────────────────────────────────────────

export default function App() {
  const { bundleData, loading, error } = useContext(BundleContext)

  return (
    <div className="min-h-screen bg-white">
      {/* ── Page header ── */}
      <header className="border-b border-gray-100 bg-white">
        <div className="mx-auto flex max-w-[1070px] items-center gap-3 px-4 py-3">
          {/* Wyze wordmark */}
          <span className="text-[22px] font-extrabold tracking-tight text-primary">
            wyze
          </span>
          <span className="h-5 w-px bg-gray-200" aria-hidden="true" />
          <span className="text-[13px] font-semibold text-gray-500">
            Build your security system
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-[1070px] px-4 py-7">
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,690px)_356px]">
          <div className="w-full">
            {loading ? (
              <Skeleton />
            ) : error ? (
              <ErrorState message={error} />
            ) : (
              <div className="space-y-3">
                {bundleData.steps.map((step, idx) => (
                  <StepAccordion
                    key={step.id}
                    step={step}
                    stepIndex={idx}
                    totalSteps={bundleData.steps.length}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="w-full lg:sticky lg:top-7">
            {!loading && <ReviewPanel />}
          </div>
        </div>
      </main>

      {/* ── Overlays ── */}
      <CheckoutModal />
      <Toast />
    </div>
  )
}
