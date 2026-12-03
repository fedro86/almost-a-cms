<script setup lang="ts">
/**
 * PATTERN (layer 3) — composes components; props + emit only.
 * Showcased in src/design-system/tabs/PatternsTab.vue.
 */
import BaseButton from '@/components/BaseButton.vue'
import BaseInput from '@/components/BaseInput.vue'

withDefaults(defineProps<{ placeholder?: string; disabled?: boolean }>(), {
  placeholder: 'Search…',
  disabled: false,
})

const query = defineModel<string>({ default: '' })
const emit = defineEmits<{ search: [query: string]; clear: [] }>()

function clear() {
  query.value = ''
  emit('clear')
}
</script>

<template>
  <form class="search-bar" role="search" @submit.prevent="emit('search', query.trim())">
    <BaseInput
      v-model="query"
      class="search-bar__input"
      type="search"
      :placeholder="placeholder"
      :disabled="disabled"
    />
    <BaseButton type="submit" :disabled="disabled">Search</BaseButton>
    <BaseButton v-if="query" variant="ghost" :disabled="disabled" @click="clear">Clear</BaseButton>
  </form>
</template>

<style scoped>
.search-bar {
  display: flex;
  gap: var(--space-2);
  align-items: center;
}
.search-bar__input {
  flex: 1;
}
</style>
