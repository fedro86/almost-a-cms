# AGENTS.md

**Source of truth: [`CLAUDE.md`](./CLAUDE.md).** Read it before changing code. This file only
restates its core rules for agents that look for `AGENTS.md`; if the two ever differ, `CLAUDE.md`
wins and this file must be fixed in the same change.

## Design System rules

1. Respect the 5-layer hierarchy: `foundations` -> `components` -> `patterns` -> `layouts` -> `views`.
2. Never import global stores or API services inside `components/`, `patterns/` or `layouts/`: use only `props` and `emit`.
3. Whenever you create or change a token, a base component, a pattern, a layout or a view, update the matching tab in `src/design-system/tabs/`, showing all main variants and states with mock data from `src/design-system/mocks/`.

## In short

- **Layers:** `src/foundations/` → `src/components/` → `src/patterns/` → `src/layouts/` → `src/views/`. Each layer imports only from layers below it.
- **Purity:** components, patterns and layouts take `props`/`v-model`, emit events, expose `<slot>`s. No `stores/`, no `services/` (not even transitively), no `vue-router`/`pinia`, no globals like `fetch` or `localStorage`.
- **Tokens:** style with semantic tokens (`var(--color-text)`, `var(--space-4)`); raw palette tokens only in `src/foundations/themes.css`.
- **Data wiring:** only `views/` import `stores/` and `services/`.
- **Board sync:** a change to a token, component, pattern, layout or view is incomplete until the matching `src/design-system/tabs/*Tab.vue` and `src/design-system/mocks/*` show it. Scaffold new units with `npm run new -- <component|pattern|layout|view> <Name>`.
- **Contrast:** text and controls stay at WCAG AA in both themes (`src/__tests__/contrast.test.ts`). Change the look through tokens: `/modify-design`, or the board's Setup tab for broad changes.
- **Board is dev-only:** `/design-system` is registered only in dev via a lazy import in `src/router.ts`. No other production file may import `src/design-system/`.
- **Verify:** run `npm run check` (Prettier + ESLint + Stylelint + dependency-cruiser + vue-tsc + Vitest) before committing; the pre-commit hook and CI run it too. Never use `--no-verify`.
