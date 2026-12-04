<script setup lang="ts">
import { ref } from 'vue'
import BaseButton from '@/components/BaseButton.vue'
import BaseBadge from '@/components/BaseBadge.vue'
import BaseInput from '@/components/BaseInput.vue'
import { buttonVariants, buttonSizes, badgeTones } from '../mocks/components'
// @scaffold:imports

const clicks = ref(0)
const text = ref('')
const filled = ref('Hello')
</script>

<template>
  <div>
    <section class="ds-section">
      <h2>BaseButton</h2>
      <p class="ds-muted">
        Variants × sizes, plus disabled. Hover / focus states are live (tab to focus). Clicks:
        {{ clicks }}
      </p>
      <div v-for="size in buttonSizes" :key="size">
        <h3>size="{{ size }}"</h3>
        <div class="ds-row">
          <BaseButton
            v-for="variant in buttonVariants"
            :key="variant"
            :variant="variant"
            :size="size"
            @click="clicks++"
          >
            {{ variant }}
          </BaseButton>
          <BaseButton :size="size" disabled>disabled</BaseButton>
        </div>
      </div>
    </section>

    <section class="ds-section">
      <h2>BaseBadge</h2>
      <div class="ds-row">
        <BaseBadge v-for="tone in badgeTones" :key="tone" :tone="tone">{{ tone }}</BaseBadge>
      </div>
    </section>

    <section class="ds-section">
      <h2>BaseInput</h2>
      <div class="ds-grid input-grid">
        <BaseInput v-model="text" label="Default" placeholder="Type something…" />
        <BaseInput v-model="filled" label="Filled" />
        <BaseInput model-value="" label="Disabled" placeholder="Not editable" disabled />
        <BaseInput model-value="bad@" label="Error" error="Enter a valid email" />
      </div>
    </section>

    <!-- @scaffold:sections -->
  </div>
</template>

<style scoped>
.input-grid {
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
}
</style>
