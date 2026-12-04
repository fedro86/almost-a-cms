import { globalIgnores } from 'eslint/config'
import pluginVue from 'eslint-plugin-vue'
import { withVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import skipFormatting from '@vue/eslint-config-prettier/skip-formatting'

// ESLint is for code quality. Formatting belongs to Prettier (`npm run format`).
// Import boundaries between layers are enforced by dependency-cruiser:
// see .dependency-cruiser.cjs and `npm run lint:boundaries`.

/** Files of the pure UI layers: data in via props, events out via emit. */
const PURE_LAYERS = [
  'src/components/**/*.{ts,vue}',
  'src/patterns/**/*.{ts,vue}',
  'src/layouts/**/*.{ts,vue}',
]

const PURITY_HINT =
  'components/, patterns/ and layouts/ are pure (CLAUDE.md > Purity rules): take the value as a ' +
  'prop or emit an event, and let a view do the side effect.'

const restrictedGlobals = [
  'window',
  'document',
  'location',
  'history',
  'navigator',
  'fetch',
  'XMLHttpRequest',
  'WebSocket',
  'localStorage',
  'sessionStorage',
  'indexedDB',
].map((name) => ({ name, message: `\`${name}\` is a global side effect. ${PURITY_HINT}` }))

const routerAccess = [
  {
    selector: 'MemberExpression[property.name=/^\\$(router|route)$/]',
    message: `Do not read the router in a pure layer. ${PURITY_HINT}`,
  },
  {
    selector: 'Identifier[name=/^\\$(router|route)$/]',
    message: `Do not read the router in a pure layer. ${PURITY_HINT}`,
  },
]

export default withVueTs(
  {
    name: 'app/files-to-lint',
    files: ['**/*.{ts,mts,tsx,vue}'],
  },
  globalIgnores(['**/dist/**', '**/coverage/**', '**/node_modules/**']),
  pluginVue.configs['flat/recommended'],
  vueTsConfigs.recommended,
  {
    name: 'app/pure-layers',
    files: PURE_LAYERS,
    ignores: ['**/*.test.ts'],
    rules: {
      'no-restricted-globals': ['error', ...restrictedGlobals],
      'no-restricted-syntax': ['error', ...routerAccess],
      'vue/no-restricted-syntax': ['error', ...routerAccess],
      'vue/no-restricted-html-elements': [
        'error',
        ...['RouterLink', 'RouterView', 'router-link', 'router-view'].map((element) => ({
          element,
          message: `<${element}> couples a pure layer to the router. Render an <a>/<slot> and emit instead. ${PURITY_HINT}`,
        })),
      ],
    },
  },
  skipFormatting,
)
