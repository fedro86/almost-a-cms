<script setup lang="ts">
/**
 * VIEW (layer 5) — child of ShellView; wires the settings store into components.
 * Previewed in src/design-system/tabs/ViewsTab.vue.
 */
import { ref } from 'vue'
import { storeToRefs } from 'pinia'
import BaseButton from '@/components/BaseButton.vue'
import BaseInput from '@/components/BaseInput.vue'
import BaseBadge from '@/components/BaseBadge.vue'
import { useSettingsStore } from '@/stores/settings'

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
  <section>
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
  </section>
</template>

<style scoped>
.settings-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  max-width: var(--size-content-narrow);
}
.settings-row {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}
</style>
