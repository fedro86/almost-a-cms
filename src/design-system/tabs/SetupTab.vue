<script setup lang="ts">
/**
 * SETUP — dev-only design editor. Pick the foundations (colors, fonts, scale, radius, density,
 * shadows), see the real components change live in both themes, then save: the dev-server
 * plugin (tooling/design-tokens-plugin.ts) writes the values into src/foundations/*.css.
 * Only groups you touched are saved; everything else keeps its hand-written values.
 * Colors are full 50–950 scales; the readable label color for each fill (white or the darkest
 * neutral) is picked for you and saved into themes.css.
 */
import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import SearchBar from '@/patterns/SearchBar.vue'
import EmptyState from '@/patterns/EmptyState.vue'
import PaletteRow from '../parts/PaletteRow.vue'
import { colors } from '../mocks/components'
import { paletteScales } from '../mocks/foundations'
import { isHex } from '../setup/color'
import { checkContrast, type ContrastResult } from '../setup/contrast'
import {
  FONT_PRESETS,
  MONO_PRESETS,
  SCALE_RATIOS,
  HARMONIES,
  BRAND_SCALES,
  choicesFrom,
  generate,
  harmony,
  type ChoiceGroup,
  type Harmony,
  type ThemeName,
  type DesignChoices,
  type Tokens,
} from '../setup/generate'

const ENDPOINT = '/__design-tokens'

const current = ref<Tokens>({})
const choices = reactive<DesignChoices>(choicesFrom({}))
const dirty = reactive(new Set<ChoiceGroup>())
const status = ref<{ kind: 'info' | 'ok' | 'error'; text: string } | null>(null)
const saving = ref(false)
const search = ref('')
const sample = ref('Ada Lovelace')

const pending = computed(() => generate(dirty, choices))
const pendingCount = computed(
  () =>
    Object.keys(pending.value.tokens).length +
    Object.keys(pending.value.themes.light).length +
    Object.keys(pending.value.themes.dark).length,
)

function touch(group: ChoiceGroup) {
  dirty.add(group)
  if (group === 'primary' && choices.neutralTint === 'primary') dirty.add('neutral')
}

function suggest(kind: Harmony) {
  Object.assign(choices, harmony(choices.primary, kind))
  touch('secondary')
  touch('accent')
}

async function load() {
  const res = await fetch(ENDPOINT)
  if (!res.ok) throw new Error(`GET ${ENDPOINT} failed (${res.status})`)
  current.value = ((await res.json()) as { tokens: Tokens }).tokens
}

onMounted(async () => {
  try {
    await load()
    Object.assign(choices, choicesFrom(current.value))
  } catch {
    status.value = {
      kind: 'error',
      text: 'Cannot reach the dev-server plugin: run `npm run dev` and open this page from it.',
    }
  }
})

// Live preview: a <style> appended after the foundations, so its rules win at equal specificity.
// The light block skips a dark <html> (as :root alone would also match it).
const PREVIEW_SELECTORS: Record<ThemeName, string> = {
  light: ":root:not([data-theme='dark']), [data-theme='light']",
  dark: "[data-theme='dark']",
}
const version = ref(0)
let previewEl: HTMLStyleElement | null = null
function clearPreview() {
  previewEl?.remove()
  previewEl = null
}
function rule(selector: string, tokens: Tokens) {
  const body = Object.entries(tokens)
    .map(([name, value]) => `  ${name}: ${value};`)
    .join('\n')
  return body ? `${selector} {\n${body}\n}\n` : ''
}
watch(
  pending,
  ({ tokens, themes }) => {
    const css =
      rule(':root', tokens) +
      rule(PREVIEW_SELECTORS.light, themes.light) +
      rule(PREVIEW_SELECTORS.dark, themes.dark)
    if (!css) clearPreview()
    else {
      previewEl ??= document.head.appendChild(document.createElement('style'))
      previewEl.dataset.designSetupPreview = ''
      previewEl.textContent = css
    }
    void nextTick(() => {
      measure()
      version.value++
    })
  },
  { deep: true },
)
onUnmounted(clearPreview)

// Contrast: read the resolved semantic colors from probes forced to each theme.
const lightProbe = ref<HTMLElement | null>(null)
const darkProbe = ref<HTMLElement | null>(null)
const report = ref<{ theme: string; results: ContrastResult[] }[]>([])
function measure() {
  const rows: { theme: string; results: ContrastResult[] }[] = []
  for (const [theme, el] of [
    ['light', lightProbe.value],
    ['dark', darkProbe.value],
  ] as const) {
    if (!el) continue
    const style = getComputedStyle(el)
    const resolve = (token: string) => {
      const value = style.getPropertyValue(token).trim()
      return isHex(value) ? value : '#000000'
    }
    rows.push({ theme, results: checkContrast(resolve) })
  }
  report.value = rows
}
onMounted(() => void nextTick(measure))
const failing = computed(() => report.value.flatMap((r) => r.results.filter((x) => !x.ok)))

function reset() {
  dirty.clear()
  Object.assign(choices, choicesFrom(current.value))
  status.value = null
}

async function save() {
  if (!dirty.size) return
  saving.value = true
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Design-Setup': '1' },
      body: JSON.stringify({ tokens: pending.value.tokens, themes: pending.value.themes }),
    })
    const body = (await res.json()) as { applied?: string[]; error?: string }
    if (!res.ok) throw new Error(body.error ?? `HTTP ${res.status}`)
    await load()
    dirty.clear()
    clearPreview()
    status.value = {
      kind: 'ok',
      text:
        `Saved ${body.applied?.length ?? 0} tokens to src/foundations/. ` +
        'Run `npm run check`, then commit (or tell Claude you are done).',
    }
  } catch (error) {
    status.value = { kind: 'error', text: `Not saved: ${(error as Error).message}` }
  } finally {
    saving.value = false
  }
}

const presetOf = (list: { value: string }[], value: string) =>
  list.some((p) => p.value === value) ? value : 'custom'
</script>

<template>
  <div class="setup">
    <div ref="lightProbe" data-theme="light" hidden />
    <div ref="darkProbe" data-theme="dark" hidden />

    <form class="setup__form" @submit.prevent="save">
      <p class="ds-muted">
        Choose the foundations; the board updates live. Save writes only the groups you changed into
        <code>src/foundations/</code>.
      </p>

      <fieldset class="setup__group">
        <legend>Brand colors</legend>
        <label v-for="name in BRAND_SCALES" :key="name" class="setup__field">
          <span class="setup__cap">{{ name }}</span>
          <span class="setup__color">
            <input v-model="choices[name]" type="color" @input="touch(name)" />
            <code>{{ choices[name] }}</code>
          </span>
        </label>
        <div class="setup__suggest">
          <span class="ds-muted">Suggest secondary + accent from the primary:</span>
          <div class="ds-row">
            <UButton
              v-for="h in HARMONIES"
              :key="h.value"
              color="neutral"
              variant="outline"
              size="sm"
              @click="suggest(h.value)"
            >
              {{ h.label }}
            </UButton>
          </div>
        </div>
        <p class="ds-muted">
          Each color becomes a 50–950 scale in OKLCH, with the color itself at 500. Use the primary
          for the main actions, the secondary for supporting ones and the accent sparingly, for
          highlights (roughly 60 / 30 / 10 with the neutrals).
        </p>
      </fieldset>

      <fieldset class="setup__group">
        <legend>Neutrals</legend>
        <p class="ds-muted">
          A touch of hue in the grays makes the darkest one a rich black rather than flat #000.
        </p>
        <label class="setup__field">
          <span>Tint</span>
          <select v-model="choices.neutralTint" @change="touch('neutral')">
            <option value="neutral">Neutral gray</option>
            <option value="cool">Cool</option>
            <option value="warm">Warm</option>
            <option value="primary">Tinted with the primary</option>
          </select>
        </label>
      </fieldset>

      <fieldset class="setup__group">
        <legend>Status colors</legend>
        <label
          v-for="name in ['success', 'warning', 'danger'] as const"
          :key="name"
          class="setup__field"
        >
          <span>{{ name }}</span>
          <span class="setup__color">
            <input v-model="choices[name]" type="color" @input="touch('status')" />
            <code>{{ choices[name] }}</code>
          </span>
        </label>
      </fieldset>

      <fieldset class="setup__group">
        <legend>Fonts</legend>
        <label class="setup__field">
          <span>Text</span>
          <select
            :value="presetOf(FONT_PRESETS, choices.fontSans)"
            @change="
              (e) => {
                const v = (e.target as HTMLSelectElement).value
                if (v !== 'custom') choices.fontSans = v
                touch('fonts')
              }
            "
          >
            <option v-for="p in FONT_PRESETS" :key="p.label" :value="p.value">{{ p.label }}</option>
            <option value="custom">Custom…</option>
          </select>
        </label>
        <label class="setup__field setup__field--wide">
          <span>Font stack</span>
          <input v-model.lazy="choices.fontSans" type="text" @change="touch('fonts')" />
        </label>
        <label class="setup__field">
          <span>Code</span>
          <select
            :value="presetOf(MONO_PRESETS, choices.fontMono)"
            @change="
              (e) => {
                const v = (e.target as HTMLSelectElement).value
                if (v !== 'custom') choices.fontMono = v
                touch('fonts')
              }
            "
          >
            <option v-for="p in MONO_PRESETS" :key="p.label" :value="p.value">{{ p.label }}</option>
            <option value="custom">Custom…</option>
          </select>
        </label>
        <p class="ds-muted">
          System font stacks need no download. For a web font, load it in index.html and put its
          name first in the stack.
        </p>
      </fieldset>

      <fieldset class="setup__group">
        <legend>Type scale</legend>
        <label class="setup__field">
          <span>Body size: {{ choices.baseSize }}px</span>
          <input
            v-model.number="choices.baseSize"
            type="range"
            min="14"
            max="18"
            step="1"
            @input="touch('type')"
          />
        </label>
        <label class="setup__field">
          <span>Scale</span>
          <select v-model.number="choices.scaleRatio" @change="touch('type')">
            <option v-for="r in SCALE_RATIOS" :key="r.value" :value="r.value">{{ r.label }}</option>
          </select>
        </label>
      </fieldset>

      <fieldset class="setup__group">
        <legend>Shape and space</legend>
        <label class="setup__field">
          <span>Corner radius: {{ choices.radius }}px</span>
          <input
            v-model.number="choices.radius"
            type="range"
            min="0"
            max="20"
            step="1"
            @input="touch('radius')"
          />
        </label>
        <label class="setup__field">
          <span>Density</span>
          <select v-model="choices.density" @change="touch('density')">
            <option value="compact">Compact</option>
            <option value="comfortable">Comfortable</option>
            <option value="spacious">Spacious</option>
          </select>
        </label>
        <label class="setup__field">
          <span>Shadows</span>
          <select v-model="choices.shadows" @change="touch('shadows')">
            <option value="flat">Flat (none)</option>
            <option value="soft">Soft</option>
            <option value="strong">Strong</option>
          </select>
        </label>
      </fieldset>

      <div class="setup__actions">
        <UButton type="submit" :disabled="!dirty.size || saving">
          {{
            saving
              ? 'Saving…'
              : dirty.size
                ? `Save ${pendingCount} tokens (${[...dirty].join(', ')})`
                : 'Save'
          }}
        </UButton>
        <UButton color="neutral" variant="ghost" :disabled="!dirty.size" @click="reset">
          Discard changes
        </UButton>
      </div>
      <p v-if="failing.length && dirty.size" class="setup__status setup__status--error">
        {{ failing.length }} contrast checks fail: you can save, but `npm run check` will fail until
        they pass.
      </p>
      <p v-if="status" class="setup__status" :class="`setup__status--${status.kind}`">
        {{ status.text }}
      </p>
    </form>

    <aside class="setup__preview">
      <div class="ds-card">
        <h3 class="setup__title">Palette</h3>
        <PaletteRow
          v-for="row in paletteScales"
          :key="row.name"
          :name="row.name"
          :tokens="row.tokens"
          :version="version"
        />
      </div>
      <div
        v-for="theme in ['light', 'dark']"
        :key="theme"
        :data-theme="theme"
        class="ds-card setup__panel"
      >
        <span class="ds-label">{{ theme }}</span>
        <h2 class="setup__title">Page title</h2>
        <p>
          Body text in the chosen font and size.
          <span class="setup__muted">Secondary text sits beside it.</span>
        </p>
        <div class="ds-row">
          <UButton v-for="color in colors" :key="color" :color="color">{{ color }}</UButton>
        </div>
        <div class="ds-row">
          <UButton v-for="color in colors" :key="color" :color="color" variant="soft">
            {{ color }}
          </UButton>
        </div>
        <div class="ds-row">
          <UBadge v-for="color in colors" :key="color" :color="color">{{ color }}</UBadge>
        </div>
        <UFormField label="Name">
          <UInput v-model="sample" class="w-full" />
        </UFormField>
        <UFormField label="Email" error="Enter a valid email">
          <UInput model-value="" class="w-full" />
        </UFormField>
        <SearchBar v-model="search" />
        <EmptyState
          title="Nothing here yet"
          description="Create the first item."
          action-label="Create"
        />
      </div>

      <div class="ds-card">
        <h3 class="setup__title">Contrast (WCAG AA)</h3>
        <table class="setup__contrast">
          <template v-for="row in report" :key="row.theme">
            <tr>
              <th colspan="3">{{ row.theme }}</th>
            </tr>
            <tr v-for="r in row.results" :key="`${row.theme}${r.fg}${r.bg}`">
              <td>
                <span class="ds-label">{{ r.fg }} / {{ r.bg }}</span>
              </td>
              <td>{{ r.ratio.toFixed(2) }}:1</td>
              <td :class="r.ok ? 'setup__ok' : 'setup__bad'">{{ r.ok ? 'pass' : `< ${r.min}` }}</td>
            </tr>
          </template>
        </table>
      </div>
    </aside>
  </div>
</template>

<style scoped>
.setup {
  display: grid;
  grid-template-columns: minmax(280px, 380px) 1fr;
  gap: var(--space-6);
  align-items: start;
}
.setup__form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}
.setup__group {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  margin: 0;
  padding: var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}
.setup__group legend {
  padding: 0 var(--space-1);
  font-weight: var(--weight-bold);
}
.setup__field {
  display: grid;
  grid-template-columns: 9rem 1fr;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
}
.setup__field--wide input {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
}
.setup__field input[type='text'],
.setup__field select {
  font: inherit;
  padding: var(--space-1) var(--space-2);
  color: var(--color-text);
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
}
.setup__cap {
  text-transform: capitalize;
}
.setup__suggest {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}
.setup__color {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}
.setup__actions {
  display: flex;
  gap: var(--space-2);
}
.setup__status {
  margin: 0;
  font-size: var(--text-sm);
}
.setup__status--ok {
  color: var(--color-success);
}
.setup__status--error {
  color: var(--color-danger);
}
.setup__preview {
  position: sticky;
  top: var(--space-4);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}
.setup__panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  background: var(--color-bg);
  color: var(--color-text);
  font-family: var(--font-sans);
}
.setup__title {
  margin: 0;
  font-size: var(--text-xl);
}
.setup__muted {
  color: var(--color-text-muted);
}
.setup__contrast {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--text-sm);
}
.setup__contrast th {
  text-align: left;
  padding-top: var(--space-2);
}
.setup__ok {
  color: var(--color-success);
}
.setup__bad {
  color: var(--color-danger);
  font-weight: var(--weight-bold);
}
</style>
