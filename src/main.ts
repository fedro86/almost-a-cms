import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ui from '@nuxt/ui/vue-plugin'

// Foundations (layer 1): imported once, globally. Order matters: tokens → typography → themes.
import '@/foundations/tokens.css'
import '@/foundations/typography.css'
import '@/foundations/themes.css'
import '@/foundations/nuxt-ui.css'

import App from './App.vue'
import { createAppRouter } from './router'

createApp(App).use(createPinia()).use(createAppRouter()).use(ui).mount('#app')
