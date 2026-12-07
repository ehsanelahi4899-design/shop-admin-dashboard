# ShopAdmin — E-commerce Admin Dashboard

A polished, production-style admin dashboard for an online store: live sales
analytics, a full product catalogue with CRUD, and order management. Built to
show how a real store back-office is put together — not a tutorial demo.

> **Live demo data:** the app talks to a simulated API layer (`src/lib/api.ts`)
> with realistic latency and occasional transient failures, so loading,
> error and retry states are real. Product edits persist to `localStorage`.

## Features

### Dashboard
- Revenue, orders, average order value and low-stock stat cards with sparklines
  and period-over-period deltas
- Revenue trend area chart and revenue-by-category donut (Recharts)
- Date-range filter (7 / 30 / 90 days) — every stat and chart reacts to it
- Recent orders and top-selling products
- Skeleton loading states and an error state with retry

### Products
- Search (debounced, 300 ms), filter by category, sort by price / name / stock /
  best-selling / newest
- Add, edit and delete products — forms validate inline (name, SKU format,
  category, price > 0, whole-number stock)
- Pagination, bulk select with bulk delete, low-stock and out-of-stock badges
- Export the filtered list to CSV

### Orders
- Status tabs with counts (pending → processing → shipped → delivered → cancelled)
- Search by order ID, customer or email
- Change an order's status inline; the change is saved through the API layer

### Across the app
- **Command palette** — press `Ctrl+K` / `Cmd+K` to search products and jump to
  pages or actions. Fully keyboard navigable (↑↓, Enter, Esc)
- **Toast notifications** for every save, delete and export
- Dark sidebar + light content theme, responsive down to mobile, with a
  collapsible mobile menu
- Accessible markup: labelled inputs, `aria` roles on dialogs, tabs and the
  palette, visible focus states

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | React 19 + Vite |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 |
| State | Redux Toolkit (async thunks) |
| Charts | Recharts |
| Testing | Vitest |

## Architecture

```
src/
  data/seed.ts          # realistic seed data: 14 products, 10 orders, 90 days of sales
  lib/api.ts            # simulated async API: latency, transient failures, withRetry()
  lib/utils.ts          # pure logic: filtering, sorting, pagination, stats, CSV, validation
  lib/utils.test.ts     # 20 unit tests for the logic above
  store/                # Redux Toolkit slices (products, orders, UI/toasts)
  hooks.ts              # typed Redux hooks, useDebouncedValue, useAsync, useKeyboardShortcut
  components/           # ui (cards, badges, skeletons, toasts, modal), charts,
                        # CommandPalette, ProductFormModal, ProductsTable, OrdersTable
  pages/                # Dashboard, ProductsPage, OrdersPage (lazy-loaded routes)
  App.tsx               # shell: dark sidebar, header, code-split routing
```

What makes it more than a basic CRUD app:

- **Simulated backend** — `src/lib/api.ts` behaves like a real API: 300–900 ms
  latency, ~12% transient failure rate on reads, and `withRetry()` with
  exponential back-off. The UI has genuine loading, error and retry states.
- **Async Redux thunks** — every read/write goes through the API layer, so
  pending states, optimistic feedback and failure toasts all work.
- **Code splitting** — pages are `React.lazy` routes; the dashboard chart
  bundle loads separately from the product table.
- **Memoization** — charts and tables are `memo`ized and derived data is
  computed with `useMemo`, so filtering the product list never re-renders
  the charts.
- **Tested logic** — filtering, sorting, pagination, dashboard stats, CSV
  generation, form validation and the retry helper are covered by Vitest.

## How to run

```bash
npm install
npm run dev        # start the dev server (http://localhost:5173)
npm run build      # type-check + production build
npm run preview    # serve the production build locally
npm test           # run the Vitest suite
```

## Screenshots

_Add screenshots here after running the app locally._

## Author

Ehsan Elahi — [github.com/Ehsan-Elahi](https://github.com/Ehsan-Elahi)
