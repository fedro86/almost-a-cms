import { createApp } from 'vue'
import { createPinia } from 'pinia'

// Foundations (layer 1): imported once, globally. Order matters: tokens → typography → themes.
import '@/foundations/tokens.css'
import '@/foundations/typography.css'
import '@/foundations/themes.css'

import App from './App.vue'
import { createAppRouter } from './router'

createApp(App).use(createPinia()).use(createAppRouter()).mount('#app')
