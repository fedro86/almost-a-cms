<script setup lang="ts">
/**
 * VIEW (layer 5) — child of ShellView; wires the items service into patterns.
 * Previewed in src/design-system/tabs/ViewsTab.vue.
 */
import { onMounted, ref } from 'vue'
import SearchBar from '@/patterns/SearchBar.vue'
import EmptyState from '@/patterns/EmptyState.vue'
import BaseBadge, { type BadgeTone } from '@/components/BaseBadge.vue'
import { fetchItems, type Item, type ItemStatus } from '@/services/itemsApi'

const query = ref('')
const items = ref<Item[]>([])
const loading = ref(false)

const toneByStatus: Record<ItemStatus, BadgeTone> = {
  draft: 'warning',
  published: 'success',
  archived: 'neutral',
}

async function load(q = '') {
  loading.value = true
  try {
    items.value = await fetchItems(q)
  } finally {
    loading.value = false
  }
}

function reset() {
  query.value = ''
  void load()
}

onMounted(() => load())
</script>

<template>
  <section>
    <h1>Dashboard</h1>
    <SearchBar v-model="query" placeholder="Search items…" @search="load" @clear="reset" />

    <p v-if="loading" class="view-muted">Loading…</p>
    <ul v-else-if="items.length" class="view-list">
      <li v-for="item in items" :key="item.id">
        <span>{{ item.title }}</span>
        <BaseBadge :tone="toneByStatus[item.status]">{{ item.status }}</BaseBadge>
      </li>
    </ul>
    <EmptyState
      v-else
      title="No items found"
      description="Try a different search term."
      action-label="Reset search"
      @action="reset"
    />
  </section>
</template>

<style scoped>
.view-list {
  list-style: none;
  padding: 0;
  margin: var(--space-4) 0 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}
.view-list li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
}
.view-muted {
  color: var(--color-text-muted);
}
</style>
