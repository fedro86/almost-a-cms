/**
 * STORE — tiny Pinia store for user preferences.
 * Only `views/` may import stores (enforced by dependency-cruiser).
 */
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useSettingsStore = defineStore('settings', () => {
  const displayName = ref('Ada')
  const emailNotifications = ref(true)

  function setDisplayName(name: string) {
    displayName.value = name.trim() || 'Anonymous'
  }

  function toggleEmailNotifications() {
    emailNotifications.value = !emailNotifications.value
  }

  return { displayName, emailNotifications, setDisplayName, toggleEmailNotifications }
})
