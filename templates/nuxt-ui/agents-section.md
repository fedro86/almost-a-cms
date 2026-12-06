## Component library: Nuxt UI

`src/components/` is built on [Nuxt UI](https://ui.nuxt.com) v4 (Tailwind CSS v4 + Reka UI).

- **Look up the current API before writing code, never from memory**: props, slots and theme keys changed between Nuxt UI v2, v3 and v4, and Tailwind v4 differs from v3. Two MCP servers are configured (`.mcp.json` for Claude Code, `.cursor/mcp.json` for Cursor):
  - `nuxt-ui` (official, <https://ui.nuxt.com/mcp>) for components, their Tailwind classes and theming: `search-components`, `get-component`, `get-component-metadata`, `search-documentation`, `list-examples`. Without MCP, read <https://ui.nuxt.com/llms.txt> and the raw page it links (`https://ui.nuxt.com/raw/docs/components/<name>.md`).
  - `context7` (<https://mcp.context7.com/mcp>) for the rest of Tailwind CSS v4: `resolve-library-id`, then `query-docs` with `/websites/tailwindcss` (the tailwindcss.com docs). It works without an API key, with lower rate limits; for a key, add Context7 to your user-level MCP config (`npx ctx7 setup`), never to the repository.
- **Only `src/components/` uses Nuxt UI.** Wrap `U*` components in our `Base*` components; patterns, layouts and views use the `Base*` ones. Import explicitly (`import UButton from '@nuxt/ui/components/Button.vue'`): auto-import is off so dependency-cruiser sees every edge (rule `nuxt-ui-only-in-components`). The one exception is `UApp` in `src/App.vue`.
- **The look comes from our tokens.** `src/foundations/nuxt-ui.css` maps Nuxt UI's `--ui-*` variables onto them; change tokens (or use the Setup tab), not the mapping, and don't set `ui.colors` in `vite.config.ts`.
- **No raw Tailwind colors or arbitrary values** (`bg-red-500`, `text-[#fff]`, `p-[13px]`): ESLint refuses them. Semantic utilities (`text-muted`, `bg-elevated`, `text-primary`) and layout utilities (`flex`, `w-full`, `gap-2`) are fine.
- **Components stay pure.** Nuxt UI's router integration is off (`router: false`) and so is its color mode (`colorMode: false`): links are plain `href`s handled by views, and the theme is `useTheme()`.
