# Wyze Bundle Builder

A React + Vite multi-step bundle builder with a live review panel, backed by a small Express API.

---

## Run Locally

From a clean clone:

```bash
npm install
npm run dev:full
```

Open **http://localhost:5173/**.

`npm run dev:full` starts both services concurrently:

| Service | URL |
|---|---|
| React UI (Vite) | http://localhost:5173 |
| Express API | http://localhost:3001 |

You can also run them separately:

```bash
npm run server   # Express API on port 3001
npm run dev      # Vite UI on port 5173
```

## Build and Test

```bash
npm run build
npx playwright install   # only needed once per machine
npm test
```

The Playwright config starts both the API server and the Vite app automatically before running tests.

---

## Decisions & Tradeoffs

### State management
A single `useReducer` in `BundleContext` manages all mutable state. Derived values (line items, totals, selected counts per step) are computed with `useMemo`. This kept the dependency surface small without reaching for an external library.

### Variant quantity model
Each variant is a separate key inside `quantities[productId]`. The card stepper is bound to whichever colour chip is currently active; switching variants changes the display but does not affect other variants' counts. The review panel enumerates all non-zero variant keys as independent line items.

### Persistence strategy
On *Save*, the configuration is written to `localStorage` (the API endpoint is called best-effort as a secondary backup). On load, only `localStorage` is consulted, so the app always starts from a deterministic seed on a fresh clone or test run.

### Plan step
The plan product is also flagged `isPrepopulatedOnly`, so it renders the same read-only "✓ Included" label as the sensors and accessory — matching the spec's requirement that pre-populated items have no add-control. A radio-style toggle button ("Select plan" / "Selected") is implemented in the card for any future plan product that is *not* pre-populated.

### Pre-populated items
Sensors, the plan, and the MicroSD card are seeded with quantity > 0 via `initialState` in the JSON. Their cards show a read-only "✓ Included" label — no add/remove controls — matching the spec's note that these items have no add-control in this view.

### Backend (bonus)
A small Express server serves `bundleData.json` at `/api/bundle-data` and accepts saved configurations at `/api/save-configuration`.
