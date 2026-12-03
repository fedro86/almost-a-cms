# AGENTS.md

**Source of truth: [`CLAUDE.md`](./CLAUDE.md).** Read it before changing code. This file only
restates its core rules for agents that look for `AGENTS.md`; if the two ever differ, `CLAUDE.md`
wins and this file must be fixed in the same change.

## Design System rules

1. Respect the 5-layer hierarchy: `foundations` -> `components` -> `patterns` -> `layouts` -> `views`.
2. Never import global stores or API services inside `components/`, `patterns/` or `layouts/`: use only `props` and `emit`.
3. Whenever you create or change a token, a base component, a pattern or a layout, update the matching tab in `src/design-system/tabs/`, showing all main variants and states with mock data from `src/design-system/mocks/`.

## In short

- **Layers:** `src/foundations/` → `src/components/` → `src/patterns/` → `src/layouts/` → `src/views/`. Each layer imports only from layers below it.
- **Purity:** components, patterns and layouts take `props`/`v-model`, emit events, expose `<slot>`s. No `stores/`, no `services/`, not even transitively.
- **Data wiring:** only `views/` import `stores/` and `services/`.
- **Board sync:** a change to a token, component, pattern, layout or view is incomplete until the matching `src/design-system/tabs/*Tab.vue` and `src/design-system/mocks/*` show it.
- **Board is dev-only:** `/design-system` is registered only in dev via a lazy import in `src/router.ts`. No other production file may import `src/design-system/`.
- **Verify:** run `npm run check` (ESLint + dependency-cruiser + vue-tsc + Vitest) before committing. Never use `--no-verify`.
