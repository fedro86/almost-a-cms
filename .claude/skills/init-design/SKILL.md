---
name: init-design
description: Onboard a new project made from this starter. Tells the user the stack, asks for their colors, font, theme and radius and applies them, then asks a few targeted questions and writes a 150–200 word AGENTS.md with what an agent cannot guess about them. Use when the user runs /init-design, or asks to set up, onboard or personalise a fresh copy of this template.
disable-model-invocation: true
---

# /init-design

The official Nuxt UI Vue starter, unchanged, plus this onboarding. The model already knows how
to build the app; what it cannot know is the user: their look, where they publish, their
language, their taste. Collect that, apply it, write it down. Speak the user's language. Ask
with the AskUserQuestion tool (at most 4 questions per call; recommended option first). Run it
again later to change an answer: edit what is there instead of starting over.

## 1. Tell the stack

Read `package.json` and say, in five or six short lines, with the versions: Vue 3 and Vite,
TypeScript, Nuxt UI v4 (components, colors by name), Tailwind CSS v4, vue-router with file
routes in `src/pages/`, VueUse; ESLint (with Nuxt UI's class rules) and vue-tsc; CI in
`.github/workflows/ci.yml` runs lint, build and typecheck on every push. Not included: tests
(add Vitest when the project has rules worth testing) and any backend.

## 2. The look

Ask in one call:
- **Project name**: options "the folder name (<name>)" and "the repository name", or their own.
- **Primary color**: "Green (the starter's)", then Blue, Violet, Amber; any Tailwind color name
  or a hex of theirs through "Other".
- **Neutral**: Zinc (the starter's), Slate, Stone, Neutral.
- **Font**: Public Sans (the starter's), Inter, "the system font", or any font on
  fonts.bunny.net through "Other".

Then in a second call:
- **Theme on a first visit**: follow the system (the starter's), light, dark.
- **Corners**: Nuxt UI's default (0.25rem), sharper (0.125rem), rounder (0.5rem).
- **The starter's welcome page**: "replace it with an empty home" (recommended) or keep it as a
  reference for now.

Apply:
- **Name**: `name` in `package.json` and in the first entries of `package-lock.json`; `<title>`
  in `index.html`; drop the starter's description, `og:*` and `twitter:*` meta tags; the
  README's title.
- **Colors** live in three places that must agree: `ui.colors` in `vite.config.ts`, `colors` in
  `eslint.config.ts` (its `no-palette-colors` rule reads them) and `src/assets/css/main.css`.
  - A Tailwind name: set it in both configs. `main.css` redefines `--color-green-*` for the
    starter's green: keep that block only while primary is green.
  - A hex: write a `--color-brand-50` … `-950` scale in `@theme static` (same hue, the hex at
    500, lightness from about 97% at 50 to 18% at 950 in oklch, chroma tapering at both ends)
    and use `brand` in both configs.
  - Buttons put white text on primary 500: if that pair is under 4.5:1 (amber, yellow, lime,
    light hex), set `--ui-primary: var(--ui-color-primary-700)` for `:root` in `main.css`.
- **Font**: `--font-sans` in `main.css`, and the fonts.bunny.net `<link>` in `index.html` (the
  family's slug, weights 400–700). The system font: remove the link and use
  `ui-sans-serif, system-ui, sans-serif`. Keep the mono font unless asked.
- **Theme**: VueUse stores it under `vueuse-color-scheme`, and the inline script in `index.html`
  falls back to `'auto'`. For light or dark, make that fallback the choice and have
  `src/main.ts` store the same value before mounting when nothing is stored yet, so the
  script, `useColorMode` and `UColorModeButton` agree.
- **Corners**: `--ui-radius` for `:root` in `main.css` (skip it for the default).
- **Welcome page**: `src/pages/index.vue` becomes a plain page with the project's name; delete
  `CodePanel.vue`, `ColorPicker.vue` and `TemplateMenu.vue`; in `App.vue` drop the template
  menu, the Nuxt UI links and their separator, the GitHub button and the "Get started by
  editing" note; `AppLogo` becomes the project's name in text until there is a logo.

## 3. AGENTS.md

AGENTS.md is read at the start of every session, so every word costs on every call. It holds
only what an agent cannot find in the code or guess well: not the stack's documentation, not
general advice. Ask in one call:
- **Where it is published**: a static host without rewrite rules (GitHub Pages, a bucket, PR
  previews), so hash routing; a host that serves `index.html` for every path (Vercel, Netlify,
  Cloudflare Pages); not decided yet.
- **Language and formats of the interface**: English, Italian, Dutch, French; "Other" for a mix
  (for example English text with Belgian dates and amounts).
- **What you never want to see** (multi-select): a card tinted with a color and edged with a
  thicker, darker stroke on one side; rows of three equal feature cards; gradients and glows;
  emoji used as icons.
- **Finished means** (multi-select): `npm run check` passes (lint, build, types: always, say
  so); tests for the rules and the data; looked at on a 390 px phone; looked at in light and
  dark.

Then one more: "What else should an agent know that it cannot guess (the audience, the data, a
habit of yours)?", options "nothing else" and "I'll write it". If the answers so far give fewer
than 150 words, ask one question about the product itself (who uses it, what matters most).

Write `AGENTS.md`, 150 to 200 words, in English, plain sentences, no padding:

```md
# AGENTS.md — <name>

<What it is and for whom, one or two sentences, if known.>

Stack: Vue 3, Vite, TypeScript, Nuxt UI v4, Tailwind CSS v4, file routes in `src/pages/`.

Look: primary <x>, neutral <y>, font <z>, <theme> on a first visit, <radius>. Colors only by
Nuxt UI's names (`color="primary"`, `text-muted`), never a raw palette class.

Publishing: <the host, and the routing it implies>.

Language: <interface language; date, number and currency formats>.

Never: <their list, one clause each>.

Finished means: `npm run check` passes<; tests …><; looked at on desktop and a 390 px
phone><, in light and dark>.

<What else they said.>
```

For a static host without rewrites, also switch `src/main.ts` to `createWebHashHistory()` now
and say so in Publishing. Count with `wc -w AGENTS.md`.

## 4. Check and hand over

Run `npm run check` (lint, build, then typecheck: the build writes the auto-import types it
reads). Fix what fails. Start `npm run dev` on a free port, look at `/` on desktop and
at 390 px, then stop it. Tell the user what changed, file by file in one line each, show
AGENTS.md, and say that `/init-design` can be run again to change an answer.
