// @ts-check
import { test, expect } from '@playwright/test'

// ─── JSDoc Types ──────────────────────────────────────────────────────────────

/** @typedef {{ id: number, number: number, title: string, category: string }} BundleStep */
/** @typedef {{ id: string, stepId: number, category: string, pricing: { active: number, original?: number } }} BundleProduct */
/** @typedef {{ steps: BundleStep[], products: BundleProduct[], initialState: object }} BundleData */

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Reset localStorage and reload to a clean initial state
 * @param {import('@playwright/test').Page} page
 */
async function freshLoad(page) {
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  // Wait until the first step header is visible (data loaded)
  await page.waitForSelector('[data-testid="step-header-1"]', { timeout: 15_000 })
}

// ─── Suite ────────────────────────────────────────────────────────────────────

test.describe('Wyze Bundle Builder – E2E Suite', () => {

  // ── 1. Initial Load ────────────────────────────────────────────────────────

  test('Initial Load: pre-populated items render with correct quantities and review panel', async ({ page }) => {
    await freshLoad(page)

    // Step 1 accordion is open
    const step1Header = page.getByTestId('step-header-1')
    await expect(step1Header).toBeVisible()

    // Wyze Cam v4 card exists and stepper shows 1
    const v4Card = page.getByTestId('product-card-wyze-cam-v4')
    await expect(v4Card).toBeVisible()
    await expect(v4Card.getByTestId('stepper-value')).toHaveText('1')

    // Wyze Cam Pan v3 stepper shows 2
    const panCard = page.getByTestId('product-card-wyze-cam-pan-v3')
    await expect(panCard).toBeVisible()
    await expect(panCard.getByTestId('stepper-value')).toHaveText('2')

    // Wyze Cam Floodlight v2 starts at 0
    const floodCard = page.getByTestId('product-card-wyze-cam-floodlight-v2')
    await expect(floodCard.getByTestId('stepper-value')).toHaveText('0')

    // Review panel is visible
    const review = page.getByTestId('review-panel')
    await expect(review).toBeVisible()

    // Pre-populated items appear in review panel
    await expect(review.getByTestId('review-item-wyze-cam-v4::white')).toBeVisible()
    await expect(review.getByTestId('review-item-wyze-cam-pan-v3::white')).toBeVisible()
    await expect(review.getByTestId('review-item-wyze-sense-motion-sensor::default')).toBeVisible()
    await expect(review.getByTestId('review-item-wyze-sense-hub::default')).toBeVisible()
    await expect(review.getByTestId('review-item-wyze-microsd-card-128gb::default')).toBeVisible()

    // Savings banner shown (initial state has discounted items)
    await expect(review.locator('text=Congrats')).toBeVisible()

    // Checkout button is enabled
    await expect(review.getByTestId('checkout-btn')).toBeEnabled()
  })

  // ── 2. Accordion & Navigation ─────────────────────────────────────────────

  test('Accordion: clicking headers opens/collapses steps; Next advances correctly', async ({ page }) => {
    await freshLoad(page)

    // Step 1 is open – Wyze Cam v4 card visible
    await expect(page.getByTestId('product-card-wyze-cam-v4')).toBeVisible()

    // Click step 1 header → collapses
    await page.getByTestId('step-header-1').click()
    await expect(page.getByTestId('product-card-wyze-cam-v4')).not.toBeVisible()

    // Click step 2 header → opens plan step
    await page.getByTestId('step-header-2').click()
    await expect(page.getByTestId('product-card-cam-unlimited-plan')).toBeVisible()

    // Click step 2 header again → collapses
    await page.getByTestId('step-header-2').click()
    await expect(page.getByTestId('product-card-cam-unlimited-plan')).not.toBeVisible()

    // Open step 1, then click Next → should open step 2
    await page.getByTestId('step-header-1').click()
    await expect(page.getByTestId('product-card-wyze-cam-v4')).toBeVisible()

    await page.getByTestId('next-step-btn-1').click()
    // After clicking Next: step 2 opens
    await expect(page.getByTestId('product-card-cam-unlimited-plan')).toBeVisible()
    // Step 1 collapses
    await expect(page.getByTestId('product-card-wyze-cam-v4')).not.toBeVisible()

    // Advance step 2 → step 3
    await page.getByTestId('next-step-btn-2').click()
    await expect(page.getByTestId('product-card-wyze-sense-motion-sensor')).toBeVisible()

    // Advance step 3 → step 4
    await page.getByTestId('next-step-btn-3').click()
    await expect(page.getByTestId('product-card-wyze-microsd-card-128gb')).toBeVisible()
  })

  // ── 3. Variant & Stepper Sync ─────────────────────────────────────────────

  test('Variant Sync: selecting different colour variants preserves separate quantities', async ({ page }) => {
    await freshLoad(page)

    const v4Card = page.getByTestId('product-card-wyze-cam-v4')

    // White is active by default – stepper shows 1
    await expect(v4Card.getByTestId('stepper-value')).toHaveText('1')

    // Switch to Black variant
    await v4Card.getByTestId('variant-wyze-cam-v4-black').click()

    // Black qty is 0
    await expect(v4Card.getByTestId('stepper-value')).toHaveText('0')

    // Confirm White row is in review, Black is NOT yet
    const review = page.getByTestId('review-panel')
    await expect(review.getByTestId('review-item-wyze-cam-v4::white')).toBeVisible()
    await expect(review.getByTestId('review-item-wyze-cam-v4::black')).not.toBeVisible()

    // Add 2 black units
    const stepper = v4Card.getByTestId('quantity-stepper')
    await stepper.getByLabel('Increase quantity').click()
    await stepper.getByLabel('Increase quantity').click()
    await expect(v4Card.getByTestId('stepper-value')).toHaveText('2')

    // Both White ×1 and Black ×2 appear in review panel as separate rows
    await expect(review.getByTestId('review-item-wyze-cam-v4::white')).toBeVisible()
    await expect(review.getByTestId('review-item-wyze-cam-v4::black')).toBeVisible()

    // Switch back to White – stepper should restore to 1
    await v4Card.getByTestId('variant-wyze-cam-v4-white').click()
    await expect(v4Card.getByTestId('stepper-value')).toHaveText('1')

    // Reduce black qty via the review panel stepper to 0 – row disappears
    const blackRow = review.getByTestId('review-item-wyze-cam-v4::black')
    await blackRow.getByLabel('Decrease quantity').click()
    await blackRow.getByLabel('Decrease quantity').click()
    await expect(review.getByTestId('review-item-wyze-cam-v4::black')).not.toBeVisible()

    // Confirm black card stepper now shows 0 after switching
    await v4Card.getByTestId('variant-wyze-cam-v4-black').click()
    await expect(v4Card.getByTestId('stepper-value')).toHaveText('0')
  })

  // ── 4. Review Panel Cross-Sync ────────────────────────────────────────────

  test('Cross-Sync: review panel stepper changes reflect in builder card', async ({ page }) => {
    await freshLoad(page)

    // Cam Pan v3 starts at white ×2
    const panCard = page.getByTestId('product-card-wyze-cam-pan-v3')
    await expect(panCard.getByTestId('stepper-value')).toHaveText('2')

    // Decrement via review panel
    const review  = page.getByTestId('review-panel')
    const panRow  = review.getByTestId('review-item-wyze-cam-pan-v3::white')
    await panRow.getByLabel('Decrease quantity').click()

    // Builder card stepper should now show 1
    await expect(panCard.getByTestId('stepper-value')).toHaveText('1')

    // Increment via review panel
    await panRow.getByLabel('Increase quantity').click()
    await panRow.getByLabel('Increase quantity').click()
    await expect(panCard.getByTestId('stepper-value')).toHaveText('3')
  })

  // ── 5. Checkout Modal ─────────────────────────────────────────────────────

  test('Checkout modal: opens on button click, shows totals, closes with Escape', async ({ page }) => {
    await freshLoad(page)

    // Modal not visible initially
    await expect(page.getByTestId('checkout-modal')).not.toBeVisible()

    // Click Checkout
    await page.getByTestId('checkout-btn').click()
    await expect(page.getByTestId('checkout-modal')).toBeVisible()

    // Total is displayed
    await expect(page.getByTestId('checkout-modal').locator('text=Total')).toBeVisible()

    // Close with Escape
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('checkout-modal')).not.toBeVisible()

    // Re-open and close with backdrop click
    await page.getByTestId('checkout-btn').click()
    await page.getByTestId('checkout-modal').locator('[aria-hidden="true"]').first().click({ position: { x: 8, y: 8 } })
    await expect(page.getByTestId('checkout-modal')).not.toBeVisible()
  })

  // ── 6. Persistence ────────────────────────────────────────────────────────

  test('Persistence: save + reload restores exact configuration', async ({ page }) => {
    await freshLoad(page)

    const v4Card = page.getByTestId('product-card-wyze-cam-v4')

    // Switch to Black and add 3 units
    await v4Card.getByTestId('variant-wyze-cam-v4-black').click()
    const stepper = v4Card.getByTestId('quantity-stepper')
    await stepper.getByLabel('Increase quantity').click()
    await stepper.getByLabel('Increase quantity').click()
    await stepper.getByLabel('Increase quantity').click()
    await expect(v4Card.getByTestId('stepper-value')).toHaveText('3')

    // Save
    await page.getByTestId('save-btn').click()
    await expect(page.getByTestId('toast')).toBeVisible()

    // Reload page (localStorage will restore state)
    await page.reload()
    await page.waitForSelector('[data-testid="step-header-1"]', { timeout: 15_000 })

    // Step 1 should be expanded
    const v4CardAfter = page.getByTestId('product-card-wyze-cam-v4')
    await expect(v4CardAfter).toBeVisible()

    // Switch to Black and verify qty is 3
    await v4CardAfter.getByTestId('variant-wyze-cam-v4-black').click()
    await expect(v4CardAfter.getByTestId('stepper-value')).toHaveText('3')

    // Review panel shows both white and black rows
    const review = page.getByTestId('review-panel')
    await expect(review.getByTestId('review-item-wyze-cam-v4::white')).toBeVisible()
    await expect(review.getByTestId('review-item-wyze-cam-v4::black')).toBeVisible()
  })

  // ── 7. Save Toast ─────────────────────────────────────────────────────────

  test('Save toast: appears and disappears automatically', async ({ page }) => {
    await freshLoad(page)

    // Not visible initially
    await expect(page.getByTestId('toast')).not.toBeVisible()

    // Click Save
    await page.getByTestId('save-btn').click()

    // Toast appears
    await expect(page.getByTestId('toast')).toBeVisible()
    await expect(page.getByTestId('toast')).toContainText('saved')

    // Toast disappears after ~3.5 s
    await expect(page.getByTestId('toast')).not.toBeVisible({ timeout: 6_000 })
  })

  // ── 8. Stepper disabled state ─────────────────────────────────────────────

  test('Stepper: decrement button is disabled at zero; enabled above zero', async ({ page }) => {
    await freshLoad(page)

    // Floodlight starts at 0 → decrement is disabled
    const floodCard    = page.getByTestId('product-card-wyze-cam-floodlight-v2')
    const decrement    = floodCard.getByTestId('quantity-stepper').getByLabel('Decrease quantity')
    const increment    = floodCard.getByTestId('quantity-stepper').getByLabel('Increase quantity')

    await expect(decrement).toBeDisabled()

    // Increment to 1 → decrement becomes enabled
    await increment.click()
    await expect(decrement).toBeEnabled()

    // Decrement back to 0 → disabled again
    await decrement.click()
    await expect(decrement).toBeDisabled()
  })

  // ── 9. Step selected-count ────────────────────────────────────────────────

  test('"N selected" counter: reflects distinct products with qty > 0 per step', async ({ page }) => {
    await freshLoad(page)

    // Step 1 shows "2 selected" on load (v4 white ×1, pan-v3 white ×2)
    await expect(page.getByTestId('step-count-1')).toHaveText('2 selected')

    // Add floodlight → counter becomes 3
    const floodCard = page.getByTestId('product-card-wyze-cam-floodlight-v2')
    await floodCard.getByTestId('quantity-stepper').getByLabel('Increase quantity').click()
    await expect(page.getByTestId('step-count-1')).toHaveText('3 selected')

    // Remove v4 via review panel → counter back to 2 (pan-v3 + floodlight)
    const review = page.getByTestId('review-panel')
    const v4Row  = review.getByTestId('review-item-wyze-cam-v4::white')
    await v4Row.getByLabel('Decrease quantity').click()
    await expect(page.getByTestId('step-count-1')).toHaveText('2 selected')
  })

  // ── 10. Card selected state ───────────────────────────────────────────────

  test('Product card: highlighted border when qty > 0; plain border when qty = 0', async ({ page }) => {
    await freshLoad(page)

    const v4Card    = page.getByTestId('product-card-wyze-cam-v4')
    const floodCard = page.getByTestId('product-card-wyze-cam-floodlight-v2')

    // v4 has qty=1 → selected (no border-transparent; has shadow ring class)
    await expect(v4Card).not.toHaveClass(/border-transparent/)

    // Floodlight has qty=0 → not selected (uses border-transparent)
    await expect(floodCard).toHaveClass(/border-transparent/)

    // Increment floodlight → becomes selected (border-transparent replaced by border-primary)
    await floodCard.getByTestId('quantity-stepper').getByLabel('Increase quantity').click()
    await expect(floodCard).not.toHaveClass(/border-transparent/)
  })

  // ── 11. Discount badge ────────────────────────────────────────────────────

  test('Discount badge: visible on products that have one; absent on others', async ({ page }) => {
    await freshLoad(page)

    // Wyze Cam v4 has badge "Save 22%"
    const v4Badge = page.getByTestId('badge-wyze-cam-v4')
    await expect(v4Badge).toBeVisible()
    await expect(v4Badge).toContainText('Save 22%')

    // Doorbell has no badge field → badge element absent from DOM
    await expect(page.getByTestId('badge-wyze-duo-cam-doorbell')).toHaveCount(0)
  })

  // ── 12. No-variant product ────────────────────────────────────────────────

  test('No-variant product: doorbell shows no colour chips', async ({ page }) => {
    await freshLoad(page)

    const doorbellCard = page.getByTestId('product-card-wyze-duo-cam-doorbell')
    await expect(doorbellCard).toBeVisible()

    // No variant chip buttons rendered
    await expect(doorbellCard.locator('[data-testid^="variant-"]')).toHaveCount(0)
  })

  // ── 13. FREE label in review panel ───────────────────────────────────────

  test('Review panel: free item (Wyze Sense Hub) shows FREE label', async ({ page }) => {
    await freshLoad(page)

    const hubRow = page.getByTestId('review-panel').getByTestId('review-item-wyze-sense-hub::default')
    await expect(hubRow).toBeVisible()
    await expect(hubRow).toContainText('FREE')
  })

  // ── 14. Plan section in review ───────────────────────────────────────────

  test('Review panel: plan item appears under Plan section heading', async ({ page }) => {
    await freshLoad(page)

    const review = page.getByTestId('review-panel')

    // "Plan" section heading is visible
    await expect(review.locator('h3', { hasText: 'Plan' })).toBeVisible()

    // Plan item row is present
    await expect(review.getByTestId('review-item-cam-unlimited-plan::default')).toBeVisible()
  })

  // ── 15. Savings banner amount ─────────────────────────────────────────────

  test('Review panel: savings banner shows correct saved dollar amount', async ({ page }) => {
    await freshLoad(page)

    // Savings on fresh load:
    //   v4 white ×1  : 35.98 – 27.98 =  8.00
    //   pan-v3 white ×2: (39.98 – 34.98) × 2 = 10.00
    //   sense-hub ×1 : 29.98 –  0.00 = 29.98
    //   Total: $47.98
    const review = page.getByTestId('review-panel')
    await expect(review.locator('text=Congrats')).toContainText('$47.98')
  })

  // ── 16. Review panel empty state ─────────────────────────────────────────

  test('Review panel: shows empty state message when all quantities are zero', async ({ page }) => {
    await freshLoad(page)

    // Use localStorage manipulation to clear every quantity, then reload
    await page.evaluate((key) => {
      localStorage.setItem(key, JSON.stringify({
        quantities: {
          'wyze-cam-v4':              { white: 0, black: 0 },
          'wyze-cam-pan-v3':          { white: 0, black: 0 },
          'wyze-cam-floodlight-v2':   { white: 0, black: 0 },
          'wyze-duo-cam-doorbell':    { default: 0 },
          'wyze-battery-cam-pro':     { white: 0, black: 0 },
          'cam-unlimited-plan':       { default: 0 },
          'wyze-sense-motion-sensor': { default: 0 },
          'wyze-sense-hub':           { default: 0 },
          'wyze-microsd-card-128gb':  { default: 0 },
        },
        selectedVariants: {},
        activeStep: 1,
      }))
    }, 'wyze_bundle_v1')
    await page.reload()
    await page.waitForSelector('[data-testid="step-header-1"]', { timeout: 15_000 })

    await expect(page.getByTestId('review-panel')).toContainText('Add products to build your system.')
  })

  // ── 17. Checkout disabled when empty ─────────────────────────────────────

  test('Checkout button: disabled when cart is empty', async ({ page }) => {
    await freshLoad(page)

    // Clear every quantity via localStorage + reload (same helper pattern as test 16)
    await page.evaluate((key) => {
      localStorage.setItem(key, JSON.stringify({
        quantities: {
          'wyze-cam-v4':              { white: 0, black: 0 },
          'wyze-cam-pan-v3':          { white: 0, black: 0 },
          'wyze-cam-floodlight-v2':   { white: 0, black: 0 },
          'wyze-duo-cam-doorbell':    { default: 0 },
          'wyze-battery-cam-pro':     { white: 0, black: 0 },
          'cam-unlimited-plan':       { default: 0 },
          'wyze-sense-motion-sensor': { default: 0 },
          'wyze-sense-hub':           { default: 0 },
          'wyze-microsd-card-128gb':  { default: 0 },
        },
        selectedVariants: {},
        activeStep: 1,
      }))
    }, 'wyze_bundle_v1')
    await page.reload()
    await page.waitForSelector('[data-testid="step-header-1"]', { timeout: 15_000 })

    await expect(page.getByTestId('checkout-btn')).toBeDisabled()
  })

  // ── 18. Checkout modal close (×) button ───────────────────────────────────

  test('Checkout modal: × button closes the modal', async ({ page }) => {
    await freshLoad(page)

    await page.getByTestId('checkout-btn').click()
    await expect(page.getByTestId('checkout-modal')).toBeVisible()

    // Click the accessible × / "Close checkout" button inside the modal card
    await page.getByTestId('checkout-modal').getByLabel('Close checkout').click()
    await expect(page.getByTestId('checkout-modal')).not.toBeVisible()
  })

  // ── 19. No Next button on last step ──────────────────────────────────────

  test('Step 4: no "Next" button rendered on the last step', async ({ page }) => {
    await freshLoad(page)

    // Navigate through Next buttons to reach step 4
    await page.getByTestId('next-step-btn-1').click()
    await page.getByTestId('next-step-btn-2').click()
    await page.getByTestId('next-step-btn-3').click()

    // Step 4 content is visible
    await expect(page.getByTestId('product-card-wyze-microsd-card-128gb')).toBeVisible()

    // There is no Next button on the last step
    await expect(page.getByTestId('next-step-btn-4')).toHaveCount(0)
  })

  // ── 20. Total recalculation ───────────────────────────────────────────────

  test('Total: recalculates correctly as quantities change', async ({ page }) => {
    await freshLoad(page)

    const review = page.getByTestId('review-panel')

    // Fresh load total:
    //   v4 white ×1 ($27.98) + pan-v3 white ×2 ($69.96)
    //   + motion-sensor ×2 ($59.98) + sense-hub ×1 ($0.00) + microsd ×2 ($47.96)
    //   = $205.88
    await expect(review.getByTestId('review-total')).toContainText('205.88')

    // Add one more v4 white via review-panel stepper (+$27.98)
    await review.getByTestId('review-item-wyze-cam-v4::white').getByLabel('Increase quantity').click()
    await expect(review.getByTestId('review-total')).toContainText('233.86')

    // Remove that extra unit → back to 205.88
    await review.getByTestId('review-item-wyze-cam-v4::white').getByLabel('Decrease quantity').click()
    await expect(review.getByTestId('review-total')).toContainText('205.88')
  })

  // ── 21. API endpoint ──────────────────────────────────────────────────────

  test('API: /api/bundle-data returns a valid product catalogue', async ({ request }) => {
    const response = await request.get('http://localhost:3001/api/bundle-data')
    expect(response.ok()).toBeTruthy()

    const data = /** @type {BundleData} */ (await response.json())

    // Top-level structure
    expect(Array.isArray(data.steps)).toBe(true)
    expect(Array.isArray(data.products)).toBe(true)
    expect(data.initialState).toBeDefined()

    // Four steps
    expect(data.steps).toHaveLength(4)

    // At least one product per step
    const stepIds = data.steps.map((s) => s.id)
    for (const id of stepIds) {
      expect(data.products.some((p) => p.stepId === id)).toBe(true)
    }

    // Every product has required fields
    for (const p of data.products) {
      expect(p.id).toBeTruthy()
      expect(p.category).toBeTruthy()
      expect(p.pricing).toBeDefined()
    }
  })

  // ── 22. Responsive layout ─────────────────────────────────────────────────

  test('Responsive: review panel fits within a 390-px mobile viewport', async ({ browser }) => {
    const ctx  = await browser.newContext({ viewport: { width: 390, height: 844 } })
    const page = await ctx.newPage()

    await freshLoad(page)

    const reviewBox = await page.getByTestId('review-panel').boundingBox()
    expect(reviewBox).not.toBeNull()
    if (!reviewBox) throw new Error('review-panel has no bounding box')

    // Panel must fit within the viewport width (single-column layout)
    expect(reviewBox.x + reviewBox.width).toBeLessThanOrEqual(390 + 2) // 2-px rounding tolerance

    // Panel must start below the first step header (stacked, not side-by-side)
    const stepHeaderBox = await page.getByTestId('step-header-1').boundingBox()
    if (!stepHeaderBox) throw new Error('step-header-1 has no bounding box')
    expect(reviewBox.y).toBeGreaterThan(stepHeaderBox.y)

    await ctx.close()
  })
})
