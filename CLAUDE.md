# CLAUDE.md — almost-a-cms

> **This file is the single source of truth for agent rules in this repository.**
> `AGENTS.md` and `.cursor/rules/design-system.mdc` restate these rules and must be kept
> word-for-word aligned with the "Design System rules" section below. When you change a rule,
> change it here first, then update those two files in the same commit.

almost-a-cms is a Vue 3 + Vite + TypeScript design system maintained by agents. UI code is split
into five layers, and a dev-only `/design-system` board renders every layer from the real code.

## Design System rules

1. Respect the 5-layer hierarchy: `foundations` -> `components` -> `patterns` -> `layouts` -> `views`.
2. Never import global stores or API services inside `components/`, `patterns/` or `layouts/`: use only `props` and `emit`.
3. Whenever you create or change a token, a base component, a pattern or a layout, update the matching tab in `src/design-system/tabs/`, showing all main variants and states with mock data from `src/design-system/mocks/`.

### Layer map

| # | Layer | Folder | Responsibility | May import |
| - | ----- | ------ | -------------- | ---------- |
| 1 | Foundations | `src/foundations/` | Tokens only: colors, typography, spacing, radii, shadows, z-index, breakpoints, themes. No logic. | nothing in `src/` |
| 2 | Components | `src/components/` | Atomic, presentational UI (`BaseButton`, `BaseBadge`, `BaseInput`). | foundations, components |
| 3 | Patterns | `src/patterns/` | Composed UX blocks (`SearchBar`, `EmptyState`). | components, foundations |
| 4 | Layouts | `src/layouts/` | Spatial skeletons built with `<slot>`; no business data (`AppShellLayout`, `AuthLayout`). | patterns, components, foundations |
| 5 | Views | `src/views/` | Routed screens; the only layer that wires stores, services and composables. | every layer above, `stores/`, `services/`, `composables/` |

Dependencies point one way only:

```text
views  ──▶  layouts  ──▶  patterns  ──▶  components  ──▶  foundations
```

Supporting folders:

- `src/composables/` — reusable reactive logic (e.g. `useTheme`). Must not import UI layers or the board.
- `src/stores/` — Pinia stores. Imported **only** by `views/`.
- `src/services/` — API clients (currently an in-memory stub). Imported **only** by `views/`.
- `src/design-system/` — the dev-only board (see below).

### Purity rules

- `components/`, `patterns/` and `layouts/` are **pure**: data in via `props` (or `v-model`), events out via `emit`, content via `<slot>`.
- They must not import `stores/` or `services/`, directly or transitively (e.g. through a composable).
- They must not read the router, `fetch`, `localStorage`, or any other global side effect.
- Style with semantic tokens from `src/foundations/` (`var(--color-text)`, `var(--space-4)`, ...); never hard-code colors or spacing.
- `views/` is the only place where real data (stores, services, composables) meets layouts and patterns.

### Keep the board in sync

Any change to a token, component, pattern or layout is incomplete until the board shows it:

| You changed... | Update |
| -------------- | ------ |
| `src/foundations/*.css` | `src/design-system/tabs/FoundationsTab.vue` + `src/design-system/mocks/foundations.ts` |
| `src/components/*.vue` | `src/design-system/tabs/ComponentsTab.vue` + `src/design-system/mocks/components.ts` |
| `src/patterns/*.vue` | `src/design-system/tabs/PatternsTab.vue` + `src/design-system/mocks/patterns.ts` |
| `src/layouts/*.vue` | `src/design-system/tabs/LayoutsTab.vue` (visible slot placeholders) |
| `src/views/*.vue` or a route | `src/design-system/tabs/ViewsTab.vue` + `src/design-system/mocks/views.ts` |

Show every variant and the main states (`default`, `hover`, `focus`, `disabled`, `error` where applicable), using static mocks — never real stores or services.

### The board is dev-only

- `/design-system` is registered in `src/router.ts` only when `import.meta.env.DEV` is true, via a lazy `import()`. Production builds strip it.
- No production file may import from `src/design-system/`. The single allowed reference is that lazy route in `src/router.ts`.
- The board may import any layer (it is a viewer), but must not import `stores/` or `services/` directly.

## Enforcement

- `npm run lint:boundaries` runs dependency-cruiser with `.dependency-cruiser.cjs`; it fails on any layer, purity or board violation. Read its error message: each rule explains the fix.
- `npm run check` runs ESLint + boundaries + `vue-tsc` + Vitest. Run it before every commit; never bypass hooks with `--no-verify`.
- `src/router.test.ts` asserts that `buildRoutes(false)` has no `/design-system` route and `buildRoutes(true)` does.

## Commands

```sh
npm run dev        # Vite dev server; board at http://localhost:5173/design-system
npm run build      # vue-tsc + production build
npm run lint       # ESLint + dependency-cruiser boundaries
npm run typecheck  # vue-tsc
npm run test       # Vitest
npm run check      # lint + typecheck + test
```

## Conventions

- Use the `@/` alias for imports from `src/`. Relative imports are fine inside `src/design-system/`.
- `<script setup lang="ts">` in every SFC. Type props with `defineProps<...>()` and events with `defineEmits<...>()`.
- Export variant/tone types from the component (`export type ButtonVariant = ...`) so mocks can reuse them.
- Repository layout: the Vue app lives at the repo root (`src/`), not in `frontend/src/` as in the original spec; see README.
