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

// Live preview: a <style> scoped to the preview column only, so the controls on the left keep the
// saved look (an unreadable choice never hides the controls that fix it). The themed panels carry
// [data-theme], where themes.css and nuxt-ui.css re-resolve the semantic tokens from the
// overridden palette; the selectors below outrank theirs.
const PREVIEW_SCOPE = '.setup__preview'
const PREVIEW_SELECTORS: Record<ThemeName, string> = {
  light: `${PREVIEW_SCOPE} [data-theme='light']`,
  dark: `${PREVIEW_SCOPE} [data-theme='dark']`,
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
      rule(PREVIEW_SCOPE, tokens) +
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

const CUSTOM = 'custom'
const presetOf = (list: { value: string }[], value: string) =>
  list.some((p) => p.value === value) ? value : CUSTOM
const withCustom = (list: { label: string; value: string }[]) => [
  ...list,
  { label: 'Custom…', value: CUSTOM },
]
function pickPreset(key: 'fontSans' | 'fontMono', value: string) {
  if (value !== CUSTOM) choices[key] = value
  touch('fonts')
}

type ColorKey = 'primary' | 'secondary' | 'accent' | 'success' | 'warning' | 'danger'
function setColor(key: ColorKey, group: ChoiceGroup, value: string | undefined) {
  const hex = value?.trim().toLowerCase()
  if (!hex || !isHex(hex)) return
  choices[key] = hex
  touch(group)
}
const STATUS = ['success', 'warning', 'danger'] as const
const TINTS = [
  { label: 'Neutral gray', value: 'neutral' },
  { label: 'Cool', value: 'cool' },
  { label: 'Warm', value: 'warm' },
  { label: 'Tinted with the primary', value: 'primary' },
]
const DENSITIES = [
  { label: 'Compact', value: 'compact' },
  { label: 'Comfortable', value: 'comfortable' },
  { label: 'Spacious', value: 'spacious' },
]
const SHADOWS = [
  { label: 'Flat (none)', value: 'flat' },
  { label: 'Soft', value: 'soft' },
  { label: 'Strong', value: 'strong' },
]
const contrastColumns = [
  { accessorKey: 'pair', header: 'Text / background' },
  { accessorKey: 'ratio', header: 'Ratio' },
  { accessorKey: 'result', header: 'AA' },
]
const contrastRows = computed(() =>
  report.value.map((r) => ({
    theme: r.theme,
    rows: r.results.map((x) => ({
      pair: `${x.fg} / ${x.bg}`,
      ratio: `${x.ratio.toFixed(2)}:1`,
      result: x.ok ? 'pass' : `< ${x.min}`,
      ok: x.ok,
    })),
  })),
)
</script>

<template>
  <div class="setup">
    <form class="setup__form" @submit.prevent="save">
      <p class="ds-muted">
        Choose the foundations; the preview on the right updates live. Save writes only the groups
        you changed into <code>src/foundations/</code>.
      </p>

      <UCard>
        <template #header><h3 class="setup__legend">Brand colors</h3></template>
        <div class="setup__fields">
          <UFormField v-for="name in BRAND_SCALES" :key="name" :label="name" class="setup__cap">
            <div class="setup__color">
              <UPopover>
                <UButton
                  color="neutral"
                  variant="outline"
                  square
                  :aria-label="`Pick the ${name} color`"
                >
                  <span class="setup__swatch" :style="{ background: choices[name] }" />
                </UButton>
                <template #content>
                  <UColorPicker
                    :model-value="choices[name]"
                    class="setup__picker"
                    @update:model-value="(v: string | undefined) => setColor(name, name, v)"
                  />
                </template>
              </UPopover>
              <UInput
                :model-value="choices[name]"
                :name="`color-${name}`"
                class="setup__hex"
                @change="(e: Event) => setColor(name, name, (e.target as HTMLInputElement).value)"
              />
            </div>
          </UFormField>
          <div>
            <p class="ds-muted">Suggest secondary + accent from the primary:</p>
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
            Each color becomes a 50–950 scale in OKLCH, with the color itself at 500. Use the
            primary for the main actions, the secondary for supporting ones and the accent
            sparingly, for highlights (roughly 60 / 30 / 10 with the neutrals).
          </p>
        </div>
      </UCard>

      <UCard>
        <template #header><h3 class="setup__legend">Neutrals and status</h3></template>
        <div class="setup__fields">
          <UFormField
            label="Neutral tint"
            help="A touch of hue in the grays makes the darkest one a rich black, not flat #000."
          >
            <USelect
              v-model="choices.neutralTint"
              :items="TINTS"
              class="w-full"
              @update:model-value="touch('neutral')"
            />
          </UFormField>
          <UFormField v-for="name in STATUS" :key="name" :label="name" class="setup__cap">
            <div class="setup__color">
              <UPopover>
                <UButton
                  color="neutral"
                  variant="outline"
                  square
                  :aria-label="`Pick the ${name} color`"
                >
                  <span class="setup__swatch" :style="{ background: choices[name] }" />
                </UButton>
                <template #content>
                  <UColorPicker
                    :model-value="choices[name]"
                    class="setup__picker"
                    @update:model-value="(v: string | undefined) => setColor(name, 'status', v)"
                  />
                </template>
              </UPopover>
              <UInput
                :model-value="choices[name]"
                :name="`color-${name}`"
                class="setup__hex"
                @change="
                  (e: Event) => setColor(name, 'status', (e.target as HTMLInputElement).value)
                "
              />
            </div>
          </UFormField>
        </div>
      </UCard>

      <UCard>
        <template #header><h3 class="setup__legend">Fonts</h3></template>
        <div class="setup__fields">
          <UFormField label="Text">
            <USelect
              :model-value="presetOf(FONT_PRESETS, choices.fontSans)"
              :items="withCustom(FONT_PRESETS)"
              class="w-full"
              @update:model-value="(v: unknown) => pickPreset('fontSans', String(v))"
            />
          </UFormField>
          <UFormField label="Font stack">
            <UInput
              v-model.lazy="choices.fontSans"
              name="font-sans"
              class="w-full setup__mono"
              @change="touch('fonts')"
            />
          </UFormField>
          <UFormField label="Code">
            <USelect
              :model-value="presetOf(MONO_PRESETS, choices.fontMono)"
              :items="withCustom(MONO_PRESETS)"
              class="w-full"
              @update:model-value="(v: unknown) => pickPreset('fontMono', String(v))"
            />
          </UFormField>
          <p class="ds-muted">
            System font stacks need no download. For a web font, load it in index.html and put its
            name first in the stack.
          </p>
        </div>
      </UCard>

      <UCard>
        <template #header><h3 class="setup__legend">Type, shape and space</h3></template>
        <div class="setup__fields">
          <UFormField :label="`Body size: ${choices.baseSize}px`">
            <USlider
              v-model="choices.baseSize"
              name="base-size"
              :min="14"
              :max="18"
              :step="1"
              @update:model-value="touch('type')"
            />
          </UFormField>
          <UFormField label="Scale">
            <USelect
              v-model="choices.scaleRatio"
              :items="SCALE_RATIOS"
              class="w-full"
              @update:model-value="touch('type')"
            />
          </UFormField>
          <UFormField :label="`Corner radius: ${choices.radius}px`">
            <USlider
              v-model="choices.radius"
              name="radius"
              :min="0"
              :max="20"
              :step="1"
              @update:model-value="touch('radius')"
            />
          </UFormField>
          <UFormField label="Density">
            <USelect
              v-model="choices.density"
              :items="DENSITIES"
              class="w-full"
              @update:model-value="touch('density')"
            />
          </UFormField>
          <UFormField label="Shadows">
            <USelect
              v-model="choices.shadows"
              :items="SHADOWS"
              class="w-full"
              @update:model-value="touch('shadows')"
            />
          </UFormField>
        </div>
      </UCard>

      <div class="ds-row">
        <UButton type="submit" :disabled="!dirty.size || saving" :loading="saving">
          {{ dirty.size ? `Save ${pendingCount} tokens (${[...dirty].join(', ')})` : 'Save' }}
        </UButton>
        <UButton color="neutral" variant="ghost" :disabled="!dirty.size" @click="reset">
          Discard changes
        </UButton>
      </div>
      <UAlert
        v-if="failing.length && dirty.size"
        color="warning"
        variant="soft"
        :description="`${failing.length} contrast checks fail: you can save, but \`npm run check\` will fail until they pass.`"
      />
      <UAlert
        v-if="status"
        :color="status.kind === 'error' ? 'error' : status.kind === 'ok' ? 'success' : 'neutral'"
        variant="soft"
        :description="status.text"
      />
    </form>

    <aside class="setup__preview">
      <div ref="lightProbe" data-theme="light" hidden />
      <div ref="darkProbe" data-theme="dark" hidden />

      <UCard>
        <template #header><h3 class="setup__legend">Palette</h3></template>
        <PaletteRow
          v-for="row in paletteScales"
          :key="row.name"
          :name="row.name"
          :tokens="row.tokens"
          :version="version"
        />
      </UCard>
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

      <UCard>
        <template #header><h3 class="setup__legend">Contrast (WCAG AA)</h3></template>
        <div v-for="group in contrastRows" :key="group.theme">
          <span class="ds-label">{{ group.theme }}</span>
          <UTable :data="group.rows" :columns="contrastColumns">
            <template #result-cell="{ row }">
              <UBadge :color="row.original.ok ? 'success' : 'error'" variant="soft">
                {{ row.original.result }}
              </UBadge>
            </template>
          </UTable>
        </div>
      </UCard>
    </aside>
  </div>
</template>

<style scoped>
.setup {
  display: grid;
  grid-template-columns: minmax(280px, 400px) 1fr;
  gap: var(--space-6);
  align-items: start;
}
.setup__form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}
.setup__fields {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}
.setup__legend {
  margin: 0;
  font-size: var(--text-md);
}
.setup__cap :deep(label) {
  text-transform: capitalize;
}
.setup__color {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}
.setup__swatch {
  display: block;
  width: var(--space-4);
  height: var(--space-4);
  border-radius: var(--radius-sm);
}
.setup__picker {
  padding: var(--space-2);
}
.setup__hex,
.setup__mono {
  font-family: var(--font-mono);
}
.setup__preview {
  position: sticky;
  top: var(--space-4);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  font-family: var(--font-sans);
}
.setup__panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  background: var(--color-bg);
  color: var(--color-text);
  font-family: var(--font-sans);
  font-size: var(--text-md);
}
.setup__title {
  margin: 0;
  font-size: var(--text-xl);
}
.setup__muted {
  color: var(--color-text-muted);
}
</style>
