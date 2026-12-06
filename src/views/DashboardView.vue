<script setup lang="ts">
/**
 * VIEW (layer 5) — child of ShellView; wires the items service into patterns.
 * Previewed in src/design-system/tabs/ViewsTab.vue.
 */
import { onMounted, ref } from 'vue'
import SearchBar from '@/patterns/SearchBar.vue'
import EmptyState from '@/patterns/EmptyState.vue'
import type { TableColumn } from '@nuxt/ui'
import { fetchItems, type Item, type ItemStatus } from '@/services/itemsApi'

const query = ref('')
const items = ref<Item[]>([])
const loading = ref(false)

const columns: TableColumn<Item>[] = [
  { accessorKey: 'title', header: 'Title' },
  { accessorKey: 'status', header: 'Status' },
]

const colorByStatus: Record<ItemStatus, 'warning' | 'success' | 'neutral'> = {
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
    <SearchBar v-model="query" placeholder="Search items…" @search="load" @clear="reset" />

    <UTable
      v-if="loading || items.length"
      :data="items"
      :columns="columns"
      :loading="loading"
      class="dashboard__table"
    >
      <template #status-cell="{ row }">
        <UBadge :color="colorByStatus[(row.original as Item).status]" variant="soft">
          {{ row.original.status }}
        </UBadge>
      </template>
    </UTable>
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
.dashboard__table {
  margin-top: var(--space-4);
}
</style>
