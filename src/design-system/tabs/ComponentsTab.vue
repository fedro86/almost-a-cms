<script setup lang="ts">
/**
 * COMPONENTS — Nuxt UI, themed by our tokens (src/foundations/nuxt-ui.css), plus our own
 * components from src/components/. Look up a component's API with the nuxt-ui MCP server.
 */
import { ref } from 'vue'
import { badgeVariants, buttonSizes, buttonVariants, colors } from '../mocks/components'
// @scaffold:imports

const clicks = ref(0)
const text = ref('')
const filled = ref('Hello')
const on = ref(true)
</script>

<template>
  <div>
    <p class="ds-muted">
      Nuxt UI components with our colors. Use them directly, as in the Nuxt UI docs:
      <code>&lt;UButton color="accent" variant="soft"&gt;</code>. Hover and focus are live (tab to
      focus). Clicks: {{ clicks }}
    </p>

    <section class="ds-section">
      <h2>UButton</h2>
      <h3>color × variant</h3>
      <div v-for="color in colors" :key="color" class="ds-row">
        <span class="ds-label components-tab__label">{{ color }}</span>
        <UButton
          v-for="variant in buttonVariants"
          :key="variant"
          :color="color"
          :variant="variant"
          @click="clicks++"
        >
          {{ variant }}
        </UButton>
      </div>
      <h3>size and states</h3>
      <div class="ds-row">
        <UButton v-for="size in buttonSizes" :key="size" :size="size">{{ size }}</UButton>
        <UButton disabled>disabled</UButton>
        <UButton loading>loading</UButton>
      </div>
    </section>

    <section class="ds-section">
      <h2>UBadge</h2>
      <div v-for="variant in badgeVariants" :key="variant" class="ds-row">
        <span class="ds-label components-tab__label">{{ variant }}</span>
        <UBadge v-for="color in colors" :key="color" :color="color" :variant="variant">
          {{ color }}
        </UBadge>
      </div>
    </section>

    <section class="ds-section">
      <h2>UFormField + UInput</h2>
      <div class="ds-grid components-tab__inputs">
        <UFormField label="Default">
          <UInput v-model="text" placeholder="Type something…" class="w-full" />
        </UFormField>
        <UFormField label="Filled" help="Help text under the field.">
          <UInput v-model="filled" class="w-full" />
        </UFormField>
        <UFormField label="Disabled">
          <UInput model-value="" placeholder="Not editable" disabled class="w-full" />
        </UFormField>
        <UFormField label="Error" error="Enter a valid email">
          <UInput model-value="bad@" class="w-full" />
        </UFormField>
      </div>
    </section>

    <section class="ds-section">
      <h2>USwitch</h2>
      <div class="ds-row">
        <USwitch v-model="on" :label="on ? 'On' : 'Off'" />
        <USwitch :model-value="true" color="secondary" label="Secondary" />
        <USwitch :model-value="false" disabled label="Disabled" />
      </div>
    </section>

    <!-- @scaffold:sections -->
  </div>
</template>

<style scoped>
.components-tab__label {
  min-width: 6rem;
}
.components-tab__inputs {
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
}
</style>
