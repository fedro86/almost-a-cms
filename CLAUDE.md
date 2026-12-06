# CLAUDE.md — almost-a-cms

> **This file is the single source of truth for agent rules in this repository.**
> `AGENTS.md` and `.cursor/rules/design-system.mdc` restate these rules and must be kept
> word-for-word aligned with the "Design System rules" section below. When you change a rule,
> change it here first, then update those two files in the same commit
> (`src/__tests__/agent-docs.test.ts` fails if they drift).

almost-a-cms is a Vue 3 + Vite + TypeScript design system maintained by agents. UI code is split
into five layers, and a dev-only `/design-system` board renders every layer from the real code.

## Design System rules

1. Respect the 5-layer hierarchy: `foundations` -> `components` -> `patterns` -> `layouts` -> `views`.
2. Never import global stores or API services inside `components/`, `patterns/` or `layouts/`: use only `props` and `emit`.
3. Whenever you create or change a token, a base component, a pattern, a layout or a view, update the matching tab in `src/design-system/tabs/`, showing all main variants and states with mock data from `src/design-system/mocks/`.

### Layer map

| # | Layer | Folder | Responsibility | May import |
| - | ----- | ------ | -------------- | ---------- |
| 1 | Foundations | `src/foundations/` | Tokens only: colors, typography, spacing, radii, shadows, z-index, breakpoints, themes. No logic. | nothing in `src/` |
| 2 | Components | `src/components/` | Atomic, presentational UI (`BaseButton`, `BaseBadge`, `BaseInput`). | foundations, components |
| 3 | Patterns | `src/patterns/` | Composed UX blocks (`SearchBar`, `EmptyState`, `AppNav`). | components, foundations |
| 4 | Layouts | `src/layouts/` | Spatial skeletons built with `<slot>`; no business data (`AppShellLayout`, `AuthLayout`). | patterns, components, foundations |
| 5 | Views | `src/views/` | Routed screens (`ShellView` parent + child screens); the only layer that wires router, stores, services and composables. | every layer above, `stores/`, `services/`, `composables/` |

Dependencies point one way only:

```text
views  ──▶  layouts  ──▶  patterns  ──▶  components  ──▶  foundations
```

Supporting folders:

- `src/composables/` — reusable reactive logic (e.g. `useTheme`). Must not import UI layers or the board.
- `src/stores/` — Pinia stores. Imported **only** by `views/`.
- `src/services/` — API clients (currently an in-memory stub). Imported **only** by `views/`.
- `src/design-system/` — the dev-only board (see below).
- `src/__tests__/` — repository guard tests (board sync, agent-docs sync). Test-only.
- `scripts/` — the `npm run new` scaffolder, the one-time `init-project.mjs` and the Claude Code hook (`agent-check.mjs`).
- `templates/` — template repository only: optional variants (`templates/nuxt-ui/`) that `scripts/init-project.mjs --ui` applies; removed from every new project. CI proves each variant still passes `check` (`.github/workflows/template-variants.yml`).
- `tooling/` — the dev-server plugin that lets the board's Setup tab save tokens (`design-tokens-plugin.ts`). Never part of a production build.

### Purity rules

- `components/`, `patterns/` and `layouts/` are **pure**: data in via `props` (or `v-model`), events out via `emit`, content via `<slot>`.
- They must not import `stores/` or `services/`, directly or transitively (e.g. through a composable).
- They must not read the router, `fetch`, `localStorage`, or any other global side effect. No `vue-router` / `pinia` imports, no `<RouterLink>`, no `$route`: render plain links and `emit` (see `AppNav`).
- Style with semantic tokens from `src/foundations/` (`var(--color-text)`, `var(--space-4)`, ...); never hard-code colors or spacing. Raw palette tokens (`--color-neutral-0`, `--color-primary-500`, ...) belong in `themes.css` only: if no semantic token fits, add one there.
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

Start new units with the scaffolder: it creates the file **and** wires it into mocks, tab (and, for views, route + nav), so the board-sync test passes from the first commit:

```sh
npm run new -- component BaseCard     # or: pattern UserCard | layout SplitLayout | view ReportsView
```

Keep the `@scaffold:*` marker comments in the tabs, `src/router.ts`, `src/views/ShellView.vue` and `src/design-system/mocks/views.ts`.

### The board is dev-only

- `/design-system` is registered in `src/router.ts` only when `import.meta.env.DEV` is true, via a lazy `import()`. Production builds strip it.
- No production file may import from `src/design-system/`. The single allowed reference is that lazy route in `src/router.ts`.
- The board may import any layer (it is a viewer), but must not import `stores/` or `services/` directly.

## Enforcement

Every rule above is checked by a tool. Each error message names the rule and the fix: read it.

| Rule | Checked by |
| ---- | ---------- |
| Layer direction, stores/services only in views, dev-only board, no `vue-router`/`pinia` in pure layers, Nuxt UI only in `components/` | dependency-cruiser (`.dependency-cruiser.cjs`, `npm run lint:boundaries`) |
| No globals (`window`, `fetch`, `localStorage`, ...), `<RouterLink>` or `$route` in pure layers | ESLint (`eslint.config.ts`, `app/pure-layers`) |
| Tokens only, no raw palette outside foundations | Stylelint (`stylelint.config.mjs`, `npm run lint:styles`) |
| No raw palette or arbitrary-value utility classes (`bg-red-500`, `p-[13px]`) | ESLint (`app/token-classes`) |
| Board shows every token, component, pattern, layout and view | `src/__tests__/board-sync.test.ts` |
| Text and controls readable (WCAG AA) in both themes | `src/__tests__/contrast.test.ts` (pairs in `src/design-system/setup/contrast.ts`) |
| `AGENTS.md` / `.cursor` rules match this file | `src/__tests__/agent-docs.test.ts` |
| Board absent from production | `src/router.test.ts` + CI grep of `dist/` |
| Formatting | Prettier (`npm run format:check`) |

Where it runs:

- **While an agent edits** — `.claude/settings.json` registers a PostToolUse hook (`scripts/agent-check.mjs`) that runs dependency-cruiser, ESLint and Stylelint after every edit under `src/` and feeds violations back to the agent.
- **On commit** — `simple-git-hooks` runs `npm run check` as a pre-commit hook (installed by `npm install`; run `npx simple-git-hooks` if your npm blocks install scripts). Never bypass it with `--no-verify`.
- **On every PR** — `.github/workflows/check.yml` runs `npm run check` and `npm run build`, then checks that the board is not in `dist/`.

Node: use the version in `.nvmrc` (dependency-cruiser refuses odd/EOL Node releases such as 25).

## Design workflow

- **`/init-design`** (Claude Code skill, once per project): asks only for the package manager, the project name and the component library (own components or Nuxt UI), runs `scripts/init-project.mjs`, then opens the board's **Setup** tab (`/design-system?tab=setup`). All visual choices are made there, not in the terminal.
- **Setup tab**: primary, secondary and accent colors (with harmony suggestions), neutral tint, status colors, fonts, type scale, radius, density, shadows. Each color becomes a 50–950 scale in OKLCH (`src/design-system/setup/`) with the chosen color at 500; grays carry a hint of hue (rich blacks) and shadows are tinted with the darkest neutral. The label color on each fill (`--color-on-*`) is picked for contrast. The real components and the palettes preview live in both themes with a contrast table, and Save writes only the touched groups into `src/foundations/` (`tokens.css`, `typography.css`, and the `--color-on-*` values of `themes.css`) through the dev-server plugin.
- **`/modify-design <request>`** (Claude Code skill): plain-language adjustments, made on tokens first, then `check`.

The Setup tab only changes values of tokens that already exist. New tokens are added by hand (and to `mocks/foundations.ts`).

## Commands

```sh
npm run dev            # Vite dev server; board at http://localhost:5173/design-system
npm run build          # vue-tsc + production build
npm run new -- <kind> <Name>   # scaffold component | pattern | layout | view, wired into the board
npm run format         # Prettier --write
npm run lint           # ESLint + Stylelint + dependency-cruiser boundaries
npm run typecheck      # vue-tsc
npm run test           # Vitest (guards + component tests)
npm run check          # format:check + lint + typecheck + test (pre-commit and CI)
```

## Conventions

- Use the `@/` alias for imports from `src/`. Relative imports are fine inside `src/design-system/`.
- `<script setup lang="ts">` in every SFC. Type props with `defineProps<...>()` and events with `defineEmits<...>()`.
- Export variant/tone types from the component (`export type ButtonVariant = ...`) so mocks can reuse them.
- Component and pattern tests sit next to the file (`BaseButton.test.ts`), start with `// @vitest-environment happy-dom`, mount with `@vue/test-utils` and assert on props, slots and emitted events — see `BaseButton.test.ts` and `SearchBar.test.ts`.
- Formatting is Prettier's job (`.prettierrc.json`); ESLint is for correctness only. Markdown is not auto-formatted.
- Repository layout: the Vue app lives at the repo root (`src/`), not in `frontend/src/` as in the original spec; see README.
