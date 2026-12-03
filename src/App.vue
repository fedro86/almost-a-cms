<script setup lang="ts">
import { useTheme } from '@/composables/useTheme'

// Apply the persisted / preferred theme as early as possible.
useTheme()
</script>

<template>
  <RouterView />
</template>

<style>
html,
body,
#app {
  height: 100%;
}
</style>
