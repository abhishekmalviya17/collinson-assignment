# 🌤️ Travel Planner

A responsive, accessible frontend travel-planning app. Search for any city, view
its weather forecast, and get **activity recommendations ranked by how well the
forecast suits them** — skiing, surfing, indoor sightseeing, and outdoor
sightseeing.

Built with **React 18 + TypeScript + Vite**. Weather and geocoding data come
from the free [Open-Meteo](https://open-meteo.com) APIs, accessed through a thin
**client-side GraphQL abstraction layer** and cached with **TanStack Query**.

> **Author:** Abhishek Malviya

```
User types "Lon"  →  debounced city search (Geocoding API)
                  →  pick a city
                  →  7-day forecast (Forecast API)
                  →  activities ranked by how well the week (or a chosen day) suits each
```

---

## Table of contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Prerequisites (Node version, etc.)](#prerequisites)
- [Quick start](#quick-start)
- [All available scripts](#all-available-scripts)
- [Running the tests](#running-the-tests)
- [Project structure](#project-structure)
- [Architecture decisions](#architecture-decisions)
- [How activity ranking works](#how-activity-ranking-works)
- [Accessibility](#accessibility)
- [Troubleshooting](#troubleshooting)
- [Assumptions](#assumptions-made)
- [Trade-offs and omissions](#trade-offs-and-omissions)
- [Improvements with more time](#improvements-with-more-time)

---

## Features

**Core**
- 🔎 **Dynamic city search** — partial or complete input, with live suggestions.
- 🌦️ **7-day forecast** — current conditions plus a daily outlook.
- 🏆 **Ranked activities** — skiing, surfing, indoor & outdoor sightseeing,
  scored 0–100 with human-readable reasons.

**Polish & extras**
- ⏳ **Debounced search** (300 ms) + **request caching/dedup** via TanStack Query.
- 🕘 **Recent searches** — your last 5 cities, persisted in `localStorage`.
- 📅 **Per-day breakdown** — tap any day in the outlook to re-rank activities for
  just that day (weekly overall by default).
- 🌡️ **°C / °F toggle** and 🌗 **dark / light theme** — both persisted.
- 💀 **Skeleton loading UI**, ⚠️ **error states with retry**, and 🈳 **empty states**.
- ♿ **Accessible** ARIA combobox with full keyboard navigation.
- 🎨 Modern UI: [lucide-react](https://lucide.dev) icons, gradient hero,
  glass-morphism cards, qualitative score bands, subtle animations
  (respecting `prefers-reduced-motion`).

---

## Tech stack

| Concern | Choice | Version |
| --- | --- | --- |
| Framework | React | ^18.3 |
| Language | TypeScript (strict) | ^5.6 |
| Build tool / dev server | Vite | ^5.4 |
| Data fetching & caching | TanStack Query | ^5.59 |
| GraphQL | `graphql` (in-browser executable schema) | ^16.9 |
| Icons | lucide-react | ^0.460 |
| Styling | CSS Modules + CSS custom properties | — |
| Testing | Jest + React Testing Library | ^29.7 / ^16 |

> **No backend is required** — the GraphQL layer runs entirely in the browser
> over Open-Meteo's public REST APIs (no API key needed).

---

## Prerequisites

You need **Node.js** and **npm** installed.

| Tool | Required | Developed & tested with |
| --- | --- | --- |
| **Node.js** | **>= 18.18.0** (Node 18 LTS or 20 LTS recommended) | **v20.18.1** |
| **npm** | **>= 9** | **10.8.2** |

These minimums are enforced via the `engines` field in `package.json`.

**Check your versions:**

```bash
node -v   # should print v18.18.0 or higher
npm -v    # should print 9.x or higher
```

**Don't have the right Node version?** The easiest way to manage Node versions
is [nvm](https://github.com/nvm-sh/nvm):

```bash
# install & use Node 20 LTS
nvm install 20
nvm use 20
```

> An internet connection is required at runtime — the app calls the public
> Open-Meteo APIs directly from the browser.

---

## Quick start

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev
```

Then open the URL Vite prints — by default:

```
http://localhost:5173/
```

Try it: type **"Lon"**, pick **London** from the dropdown, and watch the forecast
and ranked activities appear. Toggle °C/°F and dark/light from the top-right, and
click any day in the 7-day strip to see that day's activity ranking.

### Building for production

```bash
npm run build     # type-checks, then outputs an optimized bundle to dist/
npm run preview   # serves the built dist/ locally to verify the production build
```

---

## All available scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server with hot-module reload (http://localhost:5173). |
| `npm run build` | Type-check (`tsc -b`) **and** create a production build in `dist/`. |
| `npm run preview` | Locally serve the production build from `dist/`. |
| `npm test` | Run the full Jest test suite once. |
| `npm run test:watch` | Run Jest in interactive watch mode. |
| `npm run typecheck` | Run the TypeScript compiler in no-emit mode (types only). |

---

## Running the tests

```bash
npm test
```

This runs the entire suite (Jest + React Testing Library). Expected result:
**all suites pass** (currently 9 suites / 44 tests).

Watch mode (re-runs on file changes):

```bash
npm run test:watch
```

Run a single file or pattern:

```bash
npm test -- ranking          # only files matching "ranking"
npm test -- CitySearch       # only the city-search component tests
```

**What's covered:**

| Area | File(s) |
| --- | --- |
| Activity ranking logic (table-driven, edge cases) | `src/lib/activities/ranking.test.ts` |
| Temperature/format helpers | `src/lib/format.test.ts` |
| API normalization (geocoding & forecast) | `src/api/rest/*.test.ts` |
| Debounce hook | `src/hooks/useDebounce.test.ts` |
| Recent-searches hook (dedup / cap / clear) | `src/hooks/useRecentCities.test.ts` |
| City autocomplete (typing, debounce, select, keyboard, empty, error) | `src/features/city-search/CitySearch.test.tsx` |
| Forecast rendering | `src/features/forecast/ForecastPanel.test.tsx` |
| Activity recommendations rendering | `src/features/activities/ActivityRecommendations.test.tsx` |

---

## Project structure

The codebase is organized in layers with a strict one-way dependency flow, so
each concern can be developed and tested in isolation:

```
src/
├── lib/
│   ├── activities/   Pure business logic — activity ranking (no React/network)
│   └── format.ts     Presentation helpers (temperature units, date labels)
├── api/
│   ├── rest/         Typed Open-Meteo REST clients (the ONLY place URLs live)
│   └── graphql/      Client-side GraphQL layer (schema + resolvers → REST)
├── hooks/            useCitySearch, useForecast, useDebounce, useLocalStorage, useRecentCities
├── context/          SettingsContext (theme + temperature unit)
├── components/       Reusable UI primitives (Spinner, Skeleton, ErrorState, …)
├── features/         Feature UIs: city-search, forecast, activities
├── types/            Shared domain types (City, Forecast, …)
├── styles/           Design tokens + global CSS
└── test/             Test setup + helpers (renderWithClient)
```

**Separation of concerns**

| Layer | Responsibility | Depends on |
| --- | --- | --- |
| `lib/activities` | Scoring algorithm | Nothing (pure functions) |
| `api/rest` | HTTP + response normalization | `fetch`, Open-Meteo shapes |
| `api/graphql` | GraphQL interface over REST | `api/rest` |
| `hooks` | Caching, debouncing, async state | `api/graphql`, `lib` |
| `features` | UI + interaction | `hooks`, `components` |

The **ranking logic is completely decoupled** from React and the network: it
takes a normalized `DayWeather[]` and returns scored results, which makes the
most important business logic trivial to unit-test.

---

## Architecture decisions

### Why a GraphQL layer over a REST API?

Open-Meteo is REST/JSON only. Rather than skip the GraphQL requirement, the app
includes a **lightweight executable GraphQL schema that runs in the browser**
([`src/api/graphql`](src/api/graphql)):

- `schema.ts` defines the SDL (`cities`, `forecast` queries).
- `resolvers.ts` fulfils those fields by calling the typed REST clients — the
  single seam between GraphQL and HTTP.
- `client.ts` exposes a `request()` function with the **same shape as a remote
  GraphQL client** (e.g. `graphql-request`).

The payoff: components and hooks consume one GraphQL interface and never see
HTTP. Swapping in a real GraphQL endpoint later means changing only `client.ts`.

### Why Vite (not Next.js)?

The app is fully client-side — there's no data to render on a server and no SEO
requirement — so Vite gives the leanest, fastest setup without unused SSR
machinery.

### Why CSS Modules + design tokens?

Per the brief (no Tailwind). CSS Modules give locally-scoped class names (no
global cascade bugs), and a single `tokens.css` of CSS custom properties powers
theming — flipping `data-theme` on `<html>` switches the whole palette.

---

## How activity ranking works

[`src/lib/activities/ranking.ts`](src/lib/activities/ranking.ts) scores each
activity 0–100 per day from temperature, precipitation, snowfall, wind, and the
WMO weather code, then aggregates a weekly average for the overall ranking.
Heuristics:

| Activity | Favoured by |
| --- | --- |
| **Skiing** | Fresh snowfall, sub-zero / cold temperatures |
| **Surfing** | Warm air (18–32 °C), workable wind, no snow/storms |
| **Outdoor sightseeing** | Mild temps (10–28 °C), dry, clear skies, low wind |
| **Indoor sightseeing** | Fallback — rises with rain, snow, extreme temps, wind |

Each result carries human-readable `reasons` (e.g. "Fresh snowfall", "Mild
temperatures") shown as chips in the UI, and a qualitative band (Great / Fair /
Poor) drives the score-bar color.

---

## Accessibility

- City search implements the **ARIA combobox pattern** (`role="combobox"`,
  `aria-expanded`, `aria-controls`, `aria-activedescendant`,
  `role="listbox"`/`option`).
- Full keyboard support: **↑/↓** to navigate suggestions, **Enter** to select,
  **Escape** to close.
- Score bars expose `role="meter"` with `aria-valuenow/min/max`.
- Status/error regions use `role="status"` / `role="alert"`.
- All icons are decorative (`aria-hidden`) with text labels alongside.
- Respects `prefers-reduced-motion` (animations disabled).

---

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `npm install` fails with an engine warning | Your Node is too old — upgrade to Node 18.18+ (see [Prerequisites](#prerequisites)). |
| Port 5173 already in use | Vite will pick the next free port and print it; or run `npm run dev -- --port 3000`. |
| No city suggestions appear | You need 2+ characters, and an internet connection (the geocoding API is called live). |
| Forecast shows an error | Likely a transient network/API issue — click **Try again**. |
| Theme/unit doesn't persist | Ensure your browser allows `localStorage` (not in strict private mode). |

---

## Assumptions made

- A 7-day forecast is a reasonable planning window.
- Internal calculations use metric (°C, km/h); the UI offers a °C/°F display toggle.
- Ranking thresholds are sensible heuristics, not meteorologically calibrated.
- City suggestions are capped at 8 for a clean dropdown; recent searches at 5.
- The GraphQL layer runs in-browser; there is no backend, per the brief.

---

## Trade-offs and omissions

- **GraphQL is client-side**, not a real server — a deliberate abstraction over
  a REST source rather than over-engineering a backend.
- **No routing / URL state** — a single-screen flow doesn't need it; deep
  linking to a city/day would be a natural addition.
- **Ranking weights are hand-tuned**, not data-driven.
- Tests focus on **behavior and the highest-value logic** rather than chasing
  100% line coverage.

---

## Improvements with more time

- "Use my location" via the Geolocation API.
- i18n / localized number & date formatting.
- Richer forecast detail (hourly view, precipitation probability).
- E2E tests (Playwright) for the full search → forecast → ranking flow.
- GraphQL type codegen if the schema grew.
- URL / deep-linking to a selected city and day.

---

## Author

**Abhishek Malviya**

---

## License

Provided for evaluation purposes. Weather & geocoding data © Open-Meteo
([CC BY 4.0](https://open-meteo.com/en/license)).
```
