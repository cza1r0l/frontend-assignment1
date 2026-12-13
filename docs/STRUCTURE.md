# Project structure

```
src/
├── main.tsx                      # entry point
├── styles.css                    # design tokens (light/dark) + component styles
├── app/                          # COMPOSITION ROOT – the only place that knows all features
│   ├── App.tsx                   # Provider(store) → ThemeProvider → Router
│   ├── AppRoutes.tsx             # routes, lazy pages, RequireAuth guard
│   ├── store.ts                  # combineReducers, reset-on-logout, makeStore()
│   ├── hooks.ts                  # typed useAppDispatch / useAppSelector
│   ├── listenerMiddleware.ts     # typed startAppListening
│   ├── listeners.ts              # cross-feature orchestration (events → reactions)
│   └── layout/AppLayout.tsx      # sidebar, top bar, <Outlet/>, toasts
├── core/                         # INFRASTRUCTURE – no React, no features
│   ├── api/httpClient.ts         # single network door: latency + failure injection
│   ├── api/mockServer.ts         # REST-like router: /auth, /experiments, /analytics, ...
│   ├── api/mockDb.ts             # seed data, localStorage persistence
│   ├── api/ApiError.ts, tokenStore.ts
│   ├── types/domain.ts           # shared contracts + ALLOWED_TRANSITIONS
│   └── config.ts
├── shared/                       # DOMAIN-AGNOSTIC reusable code
│   ├── ui/                       # Card, Button, Badge, Spinner, ErrorState, AsyncBoundary
│   ├── hooks/                    # useLoadOnIdle, useDocumentTitle
│   ├── lib/                      # AsyncStatus type, error + number formatting
│   └── theme/ThemeContext.tsx    # Context API: theme + chart palette
└── features/                     # VERTICAL SLICES (same internal shape)
    ├── auth/
    ├── experiments/
    │   ├── index.ts              # PUBLIC API (reducer, thunks, types)
    │   ├── pages.ts              # PUBLIC lazy page entry
    │   ├── experimentsApi.ts     # data access
    │   ├── experimentsSlice.ts   # state, thunks, memoised selectors
    │   ├── hooks/useExperiments.ts   # facade hook used by containers
    │   ├── containers/           # connect store ↔ presenters
    │   ├── components/           # presenters: props in, callbacks out
    │   ├── model/statusMeta.ts   # labels/tones (pure functions/data)
    │   └── pages/ExperimentsPage.tsx
    ├── analytics/
    ├── notifications/
    └── settings/
tests/                            # Vitest: async state machine, auth, cross-feature flow
scripts/check-boundaries.mjs      # architecture fitness function
docs/                             # diagram source + images, this file, defense notes
```

## Dependency rules (enforced by `npm run lint:arch`)

| Layer | May import |
|---|---|
| `core` | `core` only |
| `shared` | `core`, `shared` |
| `features/X` | `core`, `shared`, `app/hooks`, its own files, other features **only through `@/features/Y`** (never deep paths) |
| `app` | everything, but features only through `index.ts` / `pages.ts` |

In the current code base no feature imports another feature at all – communication happens
through Redux actions handled in `app/listeners.ts`.

## Responsibilities inside a feature

| Piece | Responsibility | Knows about Redux? |
|---|---|---|
| `xApi.ts` | HTTP calls, typed responses | no |
| `xSlice.ts` | state shape, async thunks, reducers, selectors | yes |
| `hooks/useX.ts` | facade: select + lazy load + intent actions | yes |
| `containers/*` | wire hook data into presenters, wrap in `AsyncBoundary` | via hook |
| `components/*` | markup + local UI state only | no |
| `pages/*` | layout of containers, document title | no |
