# almost-a-cms

The official [Nuxt UI Vue starter](https://github.com/nuxt-ui-templates/starter-vue), unchanged,
plus a short onboarding for coding agents.

Vue 3, Vite, TypeScript, Nuxt UI v4, Tailwind CSS v4, vue-router with file routes in
`src/pages/`, VueUse, ESLint and vue-tsc. CI (`.github/workflows/ci.yml`) runs lint, build and
typecheck on every push.

## Start

1. Create a repository from this template and clone it.
2. `npm install`
3. In Claude Code, run `/init-design`. It tells you the stack, asks for your colors, font,
   theme and corners and applies them, then asks where you publish, the interface's language
   and what you never want to see, and writes a 150–200 word `AGENTS.md` from your answers.
4. `npm run dev`

## Why so little

Measured on three products (a map dashboard, an admin with tables and forms, a booking flow),
a capable model building on the bare starter met almost every requirement, and extra
structure, checks and guidance made no difference or made things worse. What a model cannot
know is you: your look, your host, your language, your taste. That is what the onboarding
collects, and all that the template adds.

## Commands

```sh
npm run dev        # dev server
npm run lint       # ESLint
npm run build      # production build
npm run typecheck  # vue-tsc (after a build or a dev run, which write the auto-import types)
npm run check      # lint, build, typecheck: what CI runs
```

Licensed MIT: see `LICENSE` (the starter's, by Nuxt UI Templates).
