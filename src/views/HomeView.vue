<script setup lang="ts">
/**
 * VIEW (layer 5) — the start page: what almost-a-cms is, drawn as its five layers, and the
 * three things to do next. The board links appear only in development (the board is dev-only).
 * Previewed in src/design-system/tabs/ViewsTab.vue.
 */
import LayerStack, { type Layer } from '@/components/LayerStack.vue'

const isDev = import.meta.env.DEV

const layers: Layer[] = [
  { id: 'foundations', name: 'Foundations', role: 'Tokens: color, type, space', tone: 'base' },
  { id: 'components', name: 'Components', role: 'Nuxt UI, plus what it lacks', tone: 'primary' },
  { id: 'patterns', name: 'Patterns', role: 'Composed blocks: search, menus', tone: 'secondary' },
  { id: 'layouts', name: 'Layouts', role: 'Page skeletons built with slots', tone: 'accent' },
  { id: 'views', name: 'Views', role: 'Routed screens with real data', tone: 'ink' },
]

const steps = [
  {
    title: 'Choose the look',
    text: 'Colors, fonts, corners and density, previewed live in both themes.',
    command: undefined,
    where: isDev ? 'Board › Setup' : 'npm run dev, then /design-system',
  },
  {
    title: 'Add a screen',
    text: 'Scaffolds the view, its route, its menu entry and its board preview.',
    command: 'npm run new -- view ReportsView',
  },
  {
    title: 'Keep it green',
    text: 'Layers, tokens, contrast and the board, checked before every commit.',
    command: 'npm run check',
  },
]
</script>

<template>
  <div class="home">
    <section class="home__hero">
      <LayerStack :layers="layers" />

      <h1 class="home__title">It works. Now make it yours.</h1>
      <p class="home__lead">
        almost-a-cms is running: one design system in five layers, from tokens to screens, kept in
        order by the rules every agent follows.
      </p>

      <div v-if="isDev" class="home__actions">
        <UButton size="lg" icon="i-lucide-palette" href="/design-system?tab=setup">
          Choose your colors
        </UButton>
        <UButton
          size="lg"
          color="neutral"
          variant="outline"
          icon="i-lucide-layout-grid"
          href="/design-system"
        >
          Open the design board
        </UButton>
      </div>
    </section>

    <section class="home__next" aria-labelledby="home-next">
      <h2 id="home-next" class="home__next-title">Next steps</h2>
      <ol class="home__steps">
        <li v-for="(step, i) in steps" :key="step.title" class="home__step">
          <span class="home__num" :class="`home__num--${i}`">{{ i + 1 }}</span>
          <h3 class="home__step-title">{{ step.title }}</h3>
          <p class="home__step-text">{{ step.text }}</p>
          <code v-if="step.command" class="home__code">{{ step.command }}</code>
          <span v-else class="home__where">{{ step.where }}</span>
        </li>
      </ol>
    </section>
  </div>
</template>

<style scoped>
.home {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-12);
  max-width: 72rem;
  margin: 0 auto;
  padding: var(--space-6) var(--space-4) var(--space-12);
}
/* The hero sits on a drafting table: a primary tint with a dot grid, like the board it builds. */
.home__hero {
  --dot: color-mix(in oklab, var(--color-primary) 28%, transparent);
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  padding: var(--space-8) var(--space-6) var(--space-12);
  border: 1px solid color-mix(in oklab, var(--color-primary) 18%, var(--color-border));
  border-radius: var(--radius-lg);
  position: relative;
  background-color: color-mix(in oklab, var(--color-primary) var(--tint-strength), var(--color-bg));
  text-align: center;
}
/* The dot grid fades out where the text is. Content is positioned so it paints above it. */
.home__hero::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background-image: radial-gradient(circle, var(--dot) 1px, transparent 1.5px);
  background-size: 22px 22px;
  mask-image: radial-gradient(ellipse 58% 62% at 50% 50%, transparent 62%, black 100%);
}
.home__hero > * {
  position: relative;
}
.home__title {
  max-width: 14ch;
  margin: var(--space-6) 0 var(--space-4);
  font-size: var(--text-display);
  line-height: 1.05;
  text-wrap: balance;
}
.home__lead {
  max-width: 38rem;
  margin: 0;
  color: var(--color-text-muted);
  font-size: var(--text-lg);
  text-wrap: pretty;
}
.home__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-3);
  margin-top: var(--space-8);
}

.home__next {
  width: 100%;
}
.home__next-title {
  margin: 0 0 var(--space-6);
  font-size: var(--text-xl);
}
.home__steps {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-4);
  margin: 0;
  padding: 0;
  list-style: none;
}
.home__step {
  --tone: var(--color-primary);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-2);
  padding: var(--space-6);
  border-top: 4px solid var(--tone);
  border-radius: var(--radius-md);
  background: color-mix(in oklab, var(--tone) var(--tint-strength), var(--color-bg));
}
.home__step:nth-child(2) {
  --tone: var(--color-secondary);
}
.home__step:nth-child(3) {
  --tone: var(--color-accent);
}
.home__num {
  display: grid;
  place-items: center;
  width: 2rem;
  height: 2rem;
  border-radius: var(--radius-full);
  font-weight: var(--weight-bold);
}
.home__num--0 {
  background: var(--color-primary);
  color: var(--color-on-primary);
}
.home__num--1 {
  background: var(--color-secondary);
  color: var(--color-on-secondary);
}
.home__num--2 {
  background: var(--color-accent);
  color: var(--color-on-accent);
}
.home__step-title {
  margin: var(--space-2) 0 0;
  font-size: var(--text-lg);
}
.home__step-text {
  margin: 0;
  color: var(--color-text-muted);
}
.home__code,
.home__where {
  margin-top: auto;
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-sm);
  background: var(--color-bg);
  border: 1px solid color-mix(in oklab, var(--tone) 30%, var(--color-border));
  font-size: var(--text-sm);
}
.home__code {
  font-family: var(--font-mono);
}

@media (max-width: 860px) {
  .home__steps {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 640px) {
  .home__title {
    font-size: var(--text-2xl);
  }
}
</style>
