<script setup lang="ts">
import { onMounted, ref } from 'vue'
import PaletteRow from '../parts/PaletteRow.vue'
import {
  paletteScales,
  colorTokens,
  typeScale,
  fontWeights,
  spacingTokens,
  radiusTokens,
  shadowTokens,
  sizeTokens,
  referenceTokens,
  themes,
} from '../mocks/foundations'

// Resolved values of the reference tokens (the board is dev-only, so it may read the DOM).
const resolved = ref<Record<string, string>>({})
onMounted(() => {
  const style = getComputedStyle(document.documentElement)
  resolved.value = Object.fromEntries(
    referenceTokens.flatMap((g) => g.tokens).map((t) => [t, style.getPropertyValue(t).trim()]),
  )
})
</script>

<template>
  <div>
    <section class="ds-section">
      <h2>Color palette</h2>
      <p class="ds-muted">
        Raw scales (src/foundations/tokens.css). The chosen color is step 500; "Aa" shows the more
        readable label color on each step, with its contrast ratio.
      </p>
      <PaletteRow
        v-for="row in paletteScales"
        :key="row.name"
        :name="row.name"
        :tokens="row.tokens"
      />
      <h3>Semantic colors (theme-aware)</h3>
      <div class="ds-grid">
        <div v-for="token in colorTokens.semantic" :key="token" class="ds-card swatch">
          <div class="swatch__chip" :style="{ background: `var(${token})` }" />
          <span class="ds-label">{{ token }}</span>
        </div>
      </div>
    </section>

    <section class="ds-section">
      <h2>Typography</h2>
      <div v-for="step in typeScale" :key="step.token" class="type-row">
        <span class="ds-label">{{ step.token }}</span>
        <span :style="{ fontSize: `var(${step.token})` }">{{ step.sample }}</span>
      </div>
      <h3>Weights</h3>
      <div class="ds-row">
        <span v-for="w in fontWeights" :key="w" :style="{ fontWeight: `var(${w})` }">
          {{ w }}
        </span>
      </div>
    </section>

    <section class="ds-section">
      <h2>Spacing</h2>
      <div v-for="token in spacingTokens" :key="token" class="type-row">
        <span class="ds-label">{{ token }}</span>
        <span class="space-bar" :style="{ width: `var(${token})` }" />
      </div>
    </section>

    <section class="ds-section">
      <h2>Radii</h2>
      <div class="ds-row">
        <div v-for="token in radiusTokens" :key="token" class="radius-box-wrap">
          <div class="radius-box" :style="{ borderRadius: `var(${token})` }" />
          <span class="ds-label">{{ token }}</span>
        </div>
      </div>
    </section>

    <section class="ds-section">
      <h2>Shadows</h2>
      <div class="ds-row">
        <div
          v-for="token in shadowTokens"
          :key="token"
          class="ds-card shadow-box"
          :style="{ boxShadow: `var(${token})` }"
        >
          <span class="ds-label">{{ token }}</span>
        </div>
      </div>
    </section>

    <section class="ds-section">
      <h2>Layout sizes</h2>
      <div v-for="token in sizeTokens" :key="token" class="type-row">
        <span class="ds-label">{{ token }}</span>
        <span class="space-bar" :style="{ width: `var(${token})` }" />
      </div>
    </section>

    <section class="ds-section">
      <h2>Reference tokens</h2>
      <p class="ds-muted">Tokens without a swatch, with their resolved value.</p>
      <div v-for="group in referenceTokens" :key="group.group">
        <h3>{{ group.group }}</h3>
        <div v-for="token in group.tokens" :key="token" class="type-row">
          <span class="ds-label">{{ token }}</span>
          <code>{{ resolved[token] }}</code>
        </div>
      </div>
    </section>

    <section class="ds-section">
      <h2>Themes</h2>
      <p class="ds-muted">Each panel forces a theme via <code>data-theme</code>.</p>
      <div class="ds-row">
        <div v-for="t in themes" :key="t" :data-theme="t" class="ds-card theme-panel">
          <strong>{{ t }}</strong>
          <p class="ds-muted">Muted text on background.</p>
          <span class="theme-panel__primary">Primary</span>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.swatch {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-2);
}
.swatch__chip {
  height: 48px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border);
}
.type-row {
  display: grid;
  grid-template-columns: 140px 1fr;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-1) 0;
}
.space-bar {
  display: block;
  height: 12px;
  background: var(--color-primary);
  border-radius: var(--radius-sm);
}
.radius-box-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
}
.radius-box {
  width: 64px;
  height: 64px;
  background: var(--color-surface);
  border: 2px solid var(--color-primary);
}
.shadow-box {
  width: 160px;
  height: 80px;
  display: grid;
  place-items: center;
}
.theme-panel {
  min-width: 220px;
  background: var(--color-bg);
  color: var(--color-text);
}
.theme-panel__primary {
  display: inline-block;
  margin-top: var(--space-2);
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-md);
  background: var(--color-primary);
  color: var(--color-on-primary);
}
</style>
