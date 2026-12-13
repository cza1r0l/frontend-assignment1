# FreqForensics Lab – modular React frontend (Assignment 1)

A single-page application for **tracking experiments in synthetic-image detection research**
(MSc thesis topic: *Method for Generalizable Synthetic Image Detection Using Frequency-Domain Networks*).
It is built to demonstrate a **modular, feature-based frontend architecture** with React 18,
TypeScript, Redux Toolkit, the Container/Presenter pattern, custom hooks and the Context API.

> All numbers in the app are **illustrative mock data** produced by an in-browser mock REST API.
> They are not real experimental results.

![Dashboard](docs/img/02-dashboard.png)

## Features

| Module | What it does |
|---|---|
| **auth** | Login, session restore from token, route guard, editable researcher profile |
| **experiments** | Kanban board (Planned → Running → Completed/Failed), create form, search/status filters, server-validated status transitions |
| **analytics** | KPI cards + 3 charts: cross-generator accuracy, radial power spectrum, AUC of completed runs |
| **notifications** | Bell menu with unread counter, toasts, “mark all read” |
| **settings** | Server-synced notification preferences, theme switch, developer tools (latency slider, failure simulation, reset demo data) |

## Requirements

- Node.js **18+** (tested with Node 22) and npm

## Install & run

```bash
npm install
npm run dev          # http://localhost:5173
```

Demo account (pre-filled on the login page): **amir@aitu.edu.kz / password123**

Other scripts:

```bash
npm test             # 16 unit/integration tests (Vitest)
npm run typecheck    # TypeScript, strict mode
npm run lint:arch    # architecture fitness check (layer / feature boundaries)
npm run build        # typecheck + arch check + production build into dist/
npm run preview      # serve the production build
```

## Demo script (for the defense)

1. Log in → **Dashboard** loads 4 endpoints in parallel (spinner → charts).
2. **Experiments** → press *Mark completed* on the running experiment →
   a toast appears, the bell counter increases and the dashboard KPIs refresh automatically
   (three features updated, none of them imports another).
3. **Settings → Developer tools** → enable *Simulate network failures* → open a page that is not
   loaded yet → error state with *Try again*. Disable the switch, press *Try again* → recovers.
4. Toggle the theme (Context API) – charts re-colour.

## Architecture in one picture

![Architecture](docs/img/architecture.png)

- `src/core` – infrastructure: HTTP client (single network entry point), mock server, domain types.
- `src/shared` – domain-agnostic UI kit, hooks, ThemeContext.
- `src/features/*` – independent vertical slices; each exposes a public API in `index.ts`
  (state) and `pages.ts` (lazy routes).
- `src/app` – composition root: store, routes, layout and **listener middleware** that wires
  features together.

Details: [`docs/STRUCTURE.md`](docs/STRUCTURE.md).

## Replacing the mock API with a real backend

Only `src/core/api/httpClient.ts` talks to the mock server. Replace the body of `request()`
with `fetch(BASE_URL + url, …)`; no feature code has to change.
