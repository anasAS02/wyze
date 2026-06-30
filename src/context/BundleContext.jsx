import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
} from 'react'

// ─── Constants ───────────────────────────────────────────────────────────────

const LS_KEY   = 'wyze_bundle_v1'
const API_BASE = '/api'

// ─── Initial State ────────────────────────────────────────────────────────────

const INIT = {
  bundleData:    null,
  loading:       true,
  error:         null,
  quantities:    {},
  selectedVariants: {},
  activeStep:    1,
  showCheckout:  false,
  toast: { visible: false, message: '' },
}

// ─── Reducer ─────────────────────────────────────────────────────────────────

function reducer(state, action) {
  switch (action.type) {

    case 'BUNDLE_LOADED': {
      const { bundleData, saved } = action.payload
      const seed = bundleData.initialState
      return {
        ...state,
        bundleData,
        loading:          false,
        quantities:       saved?.quantities       ?? deepClone(seed.quantities),
        selectedVariants: saved?.selectedVariants ?? deepClone(seed.selectedVariants),
        activeStep:       saved?.activeStep       ?? seed.activeStep,
      }
    }

    case 'BUNDLE_ERROR':
      return { ...state, loading: false, error: action.payload }

    // Toggle – clicking the already-open step closes it (sets null)
    case 'SET_ACTIVE_STEP':
      return {
        ...state,
        activeStep: state.activeStep === action.payload ? null : action.payload,
      }

    case 'SET_VARIANT':
      return {
        ...state,
        selectedVariants: {
          ...state.selectedVariants,
          [action.payload.productId]: action.payload.variantId,
        },
      }

    case 'SET_QUANTITY': {
      const { productId, variantId, qty } = action.payload
      return {
        ...state,
        quantities: {
          ...state.quantities,
          [productId]: {
            ...(state.quantities[productId] || {}),
            [variantId]: Math.max(0, qty),
          },
        },
      }
    }

    case 'INC_QUANTITY': {
      const { productId, variantId } = action.payload
      const cur = (state.quantities[productId] || {})[variantId] || 0
      return {
        ...state,
        quantities: {
          ...state.quantities,
          [productId]: { ...(state.quantities[productId] || {}), [variantId]: cur + 1 },
        },
      }
    }

    case 'DEC_QUANTITY': {
      const { productId, variantId } = action.payload
      const cur = (state.quantities[productId] || {})[variantId] || 0
      return {
        ...state,
        quantities: {
          ...state.quantities,
          [productId]: { ...(state.quantities[productId] || {}), [variantId]: Math.max(0, cur - 1) },
        },
      }
    }

    case 'SHOW_CHECKOUT': return { ...state, showCheckout: true  }
    case 'HIDE_CHECKOUT': return { ...state, showCheckout: false }

    case 'SHOW_TOAST':
      return { ...state, toast: { visible: true, message: action.payload } }
    case 'HIDE_TOAST':
      return { ...state, toast: { ...state.toast, visible: false } }

    default: return state
  }
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj))
}

// ─── Context ─────────────────────────────────────────────────────────────────

export const BundleContext = createContext(null)

// ─── Provider ────────────────────────────────────────────────────────────────

export function BundleProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, INIT)

  // ── Bootstrap: load data + restore config ──────────────────────────────────

  useEffect(() => {
    let cancelled = false

    async function bootstrap() {
      try {
        const dataRes = await fetch(`${API_BASE}/bundle-data`).then(r => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`)
          return r.json()
        })

        if (cancelled) return

        const bundleData = dataRes

        // Browser storage is the only automatic restore path so seeded state is
        // deterministic in clean clones and test runs.
        let saved = null
        try {
          const raw = localStorage.getItem(LS_KEY)
          if (raw) saved = JSON.parse(raw)
        } catch { /* ignore */ }

        dispatch({ type: 'BUNDLE_LOADED', payload: { bundleData, saved } })
      } catch (err) {
        if (!cancelled) dispatch({ type: 'BUNDLE_ERROR', payload: err.message })
      }
    }

    bootstrap()
    return () => { cancelled = true }
  }, [])

  // ── Toast helper ───────────────────────────────────────────────────────────

  const triggerToast = useCallback((msg) => {
    dispatch({ type: 'SHOW_TOAST', payload: msg })
    setTimeout(() => dispatch({ type: 'HIDE_TOAST' }), 3500)
  }, [dispatch])

  // ── Actions ────────────────────────────────────────────────────────────────

  const setActiveStep = useCallback(
    (id) => dispatch({ type: 'SET_ACTIVE_STEP', payload: id }), [dispatch])

  const setVariant = useCallback(
    (productId, variantId) => dispatch({ type: 'SET_VARIANT', payload: { productId, variantId } }),
    [dispatch])

  const incrementQuantity = useCallback(
    (productId, variantId) => dispatch({ type: 'INC_QUANTITY', payload: { productId, variantId } }),
    [dispatch])

  const decrementQuantity = useCallback(
    (productId, variantId) => dispatch({ type: 'DEC_QUANTITY', payload: { productId, variantId } }),
    [dispatch])

  const setQuantity = useCallback(
    (productId, variantId, qty) => dispatch({ type: 'SET_QUANTITY', payload: { productId, variantId, qty } }),
    [dispatch])

  const openCheckout  = useCallback(() => dispatch({ type: 'SHOW_CHECKOUT' }), [dispatch])
  const closeCheckout = useCallback(() => dispatch({ type: 'HIDE_CHECKOUT' }), [dispatch])

  const saveConfiguration = useCallback(async () => {
    const config = {
      quantities:       state.quantities,
      selectedVariants: state.selectedVariants,
      activeStep:       state.activeStep,
    }

    // Local persist
    try { localStorage.setItem(LS_KEY, JSON.stringify(config)) } catch { /* ignore */ }

    // Remote persist (best-effort)
    try {
      await fetch(`${API_BASE}/save-configuration`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(config),
      })
    } catch (err) {
      console.warn('Remote save failed (localStorage persisted):', err.message)
    }

    triggerToast('Your system has been saved!')
  }, [state.quantities, state.selectedVariants, state.activeStep, triggerToast])

  // ── Derived: line items ────────────────────────────────────────────────────

  const lineItems = useMemo(() => {
    if (!state.bundleData) return []
    const result = []

    for (const product of state.bundleData.products) {
      const pQtys      = state.quantities[product.id] || {}
      const hasVariants = Array.isArray(product.variants) && product.variants.length > 0

      if (hasVariants) {
        for (const variant of product.variants) {
          const qty = pQtys[variant.id] || 0
          if (qty > 0) {
            result.push(makeLineItem(product, variant.id, variant.name, variant.colorCode, qty))
          }
        }
      } else {
        const qty = pQtys['default'] || 0
        if (qty > 0) {
          result.push(makeLineItem(product, 'default', null, null, qty))
        }
      }
    }

    return result
  }, [state.bundleData, state.quantities])

  // ── Derived: totals ────────────────────────────────────────────────────────

  const totals = useMemo(() => {
    const regular = lineItems.filter(i => !i.isPlan)
    const plan    = lineItems.find(i => i.isPlan) || null

    let subtotal = 0, originalSubtotal = 0
    for (const item of regular) {
      subtotal         += item.qty * item.unitPrice
      originalSubtotal += item.qty * item.originalUnitPrice
    }

    const savings = Math.max(0, originalSubtotal - subtotal)
    return { subtotal, originalSubtotal, savings, total: subtotal, shipping: 0, plan }
  }, [lineItems])

  // ── Derived: selected count per step ──────────────────────────────────────

  const selectedCounts = useMemo(() => {
    if (!state.bundleData) return {}
    const counts = {}
    for (const step of state.bundleData.steps) {
      const products = state.bundleData.products.filter(p => p.stepId === step.id)
      let n = 0
      for (const p of products) {
        const total = Object.values(state.quantities[p.id] || {}).reduce((a, b) => a + b, 0)
        if (total > 0) n++
      }
      counts[step.id] = n
    }
    return counts
  }, [state.bundleData, state.quantities])

  // ── Context value ──────────────────────────────────────────────────────────

  const value = useMemo(() => ({
    // raw state
    bundleData:       state.bundleData,
    loading:          state.loading,
    error:            state.error,
    quantities:       state.quantities,
    selectedVariants: state.selectedVariants,
    activeStep:       state.activeStep,
    showCheckout:     state.showCheckout,
    toast:            state.toast,
    // actions
    setActiveStep,
    setVariant,
    incrementQuantity,
    decrementQuantity,
    setQuantity,
    openCheckout,
    closeCheckout,
    saveConfiguration,
    // derived
    lineItems,
    totals,
    selectedCounts,
  }), [
    state,
    setActiveStep, setVariant, incrementQuantity, decrementQuantity,
    setQuantity, openCheckout, closeCheckout, saveConfiguration,
    lineItems, totals, selectedCounts,
  ])

  return <BundleContext.Provider value={value}>{children}</BundleContext.Provider>
}

// ─── Factory ─────────────────────────────────────────────────────────────────

function makeLineItem(product, variantId, variantName, colorCode, qty) {
  return {
    key:               `${product.id}::${variantId}`,
    product,
    variantId,
    variantName,
    colorCode,
    qty,
    unitPrice:         product.pricing.active  ?? 0,
    originalUnitPrice: product.pricing.original ?? product.pricing.active ?? 0,
    category:          product.category,
    isFree:            (product.pricing.active ?? 0) === 0,
    isPlan:            product.isPlan ?? false,
  }
}
