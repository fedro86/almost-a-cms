<script setup lang="ts">
/**
 * VIEW (layer 5) — wires real data (services, composables) into layouts and patterns.
 * Previewed in src/design-system/tabs/ViewsTab.vue.
 */
import { onMounted, ref } from 'vue'
import AppShellLayout from '@/layouts/AppShellLayout.vue'
import SearchBar from '@/patterns/SearchBar.vue'
import EmptyState from '@/patterns/EmptyState.vue'
import BaseBadge, { type BadgeTone } from '@/components/BaseBadge.vue'
import BaseButton from '@/components/BaseButton.vue'
import { useTheme } from '@/composables/useTheme'
import { fetchItems, type Item, type ItemStatus } from '@/services/itemsApi'

const { theme, toggleTheme } = useTheme()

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
  <AppShellLayout>
    <template #header>
      <div class="view-header">
        <strong>almost-a-cms</strong>
        <BaseButton variant="secondary" size="sm" @click="toggleTheme">
          Theme: {{ theme }}
        </BaseButton>
      </div>
    </template>

    <template #sidebar>
      <nav class="view-nav">
        <RouterLink to="/">Dashboard</RouterLink>
        <RouterLink to="/settings">Settings</RouterLink>
      </nav>
    </template>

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

    <template #footer>Content is served by a local stub API.</template>
  </AppShellLayout>
</template>

<style scoped>
.view-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.view-nav {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}
.view-nav a {
  color: var(--color-text);
  text-decoration: none;
}
.view-nav a.router-link-exact-active {
  color: var(--color-primary);
  font-weight: var(--weight-bold);
}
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
