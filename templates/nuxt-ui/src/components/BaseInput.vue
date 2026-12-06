<script setup lang="ts">
/**
 * COMPONENT (layer 2) — pure: v-model (props + emit) only. Built on Nuxt UI's UFormField + UInput,
 * which link label, input and error message for assistive technology.
 * Before changing it, look up their current API with the nuxt-ui MCP server.
 * Showcased in src/design-system/tabs/ComponentsTab.vue.
 */
import UFormField from '@nuxt/ui/components/FormField.vue'
import UInput from '@nuxt/ui/components/Input.vue'

withDefaults(
  defineProps<{
    label?: string
    placeholder?: string
    disabled?: boolean
    error?: string
    type?: 'text' | 'search' | 'email' | 'password'
  }>(),
  { label: undefined, placeholder: '', disabled: false, error: undefined, type: 'text' },
)

const model = defineModel<string>({ default: '' })
const emit = defineEmits<{ enter: [value: string] }>()
</script>

<template>
  <UFormField :label="label" :error="error" class="base-input">
    <UInput
      v-model="model"
      :type="type"
      :placeholder="placeholder"
      :disabled="disabled"
      class="w-full"
      @keydown.enter="emit('enter', model)"
    />
  </UFormField>
</template>
