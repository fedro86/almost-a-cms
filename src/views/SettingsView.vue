<script setup lang="ts">
/**
 * VIEW (layer 5) — child of ShellView; wires the settings store into components.
 * Previewed in src/design-system/tabs/ViewsTab.vue.
 */
import { ref } from 'vue'
import { storeToRefs } from 'pinia'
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
      <UFormField
        label="Display name"
        :error="draftName.trim() ? undefined : 'Display name is required'"
      >
        <UInput v-model="draftName" class="w-full" @update:model-value="saved = false" />
      </UFormField>
      <div class="settings-row">
        <span>Email notifications</span>
        <USwitch
          :model-value="emailNotifications"
          :label="emailNotifications ? 'On' : 'Off'"
          @update:model-value="settings.toggleEmailNotifications()"
        />
      </div>
      <div class="settings-row">
        <UButton type="submit" :disabled="!draftName.trim()">Save</UButton>
        <UBadge v-if="saved" color="success" variant="soft">Saved as {{ displayName }}</UBadge>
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
