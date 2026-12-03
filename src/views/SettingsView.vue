<script setup lang="ts">
/**
 * VIEW (layer 5) — wires the settings store and theme composable into layouts and components.
 * Previewed in src/design-system/tabs/ViewsTab.vue.
 */
import { ref } from 'vue'
import { storeToRefs } from 'pinia'
import AppShellLayout from '@/layouts/AppShellLayout.vue'
import BaseButton from '@/components/BaseButton.vue'
import BaseInput from '@/components/BaseInput.vue'
import BaseBadge from '@/components/BaseBadge.vue'
import { useTheme } from '@/composables/useTheme'
import { useSettingsStore } from '@/stores/settings'

const { theme, toggleTheme } = useTheme()
const settings = useSettingsStore()
const { displayName, emailNotifications } = storeToRefs(settings)

const draftName = ref(displayName.value)
const saved = ref(false)

function save() {
  settings.setDisplayName(draftName.value)
  draftName.value = displayName.value
  saved.value = true
}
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

    <h1>Settings</h1>
    <form class="settings-form" @submit.prevent="save">
      <BaseInput
        v-model="draftName"
        label="Display name"
        :error="draftName.trim() ? undefined : 'Display name is required'"
        @update:model-value="saved = false"
      />
      <div class="settings-row">
        <span>Email notifications</span>
        <BaseBadge :tone="emailNotifications ? 'success' : 'neutral'">
          {{ emailNotifications ? 'on' : 'off' }}
        </BaseBadge>
        <BaseButton variant="ghost" size="sm" @click="settings.toggleEmailNotifications()">
          Toggle
        </BaseButton>
      </div>
      <div class="settings-row">
        <BaseButton type="submit" :disabled="!draftName.trim()">Save</BaseButton>
        <BaseBadge v-if="saved" tone="success">Saved as {{ displayName }}</BaseBadge>
      </div>
    </form>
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
.settings-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  max-width: 420px;
}
.settings-row {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}
</style>
