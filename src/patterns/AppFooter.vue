<script setup lang="ts">
/**
 * PATTERN (layer 3) — the app footer: a strip in the logo's four segments (the last one still
 * dashed), the mark and name, a status pill and optional links. Pure: everything comes in as
 * props; links are plain hrefs.
 * Showcased in src/design-system/tabs/PatternsTab.vue.
 */
import AppLogo from '@/components/AppLogo.vue'

export interface FooterLink {
  label: string
  href: string
}

withDefaults(
  defineProps<{
    /** Short status shown in the pill, e.g. "Demo data". */
    status?: string
    /** One line next to the pill. */
    note?: string
    links?: FooterLink[]
  }>(),
  { status: undefined, note: undefined, links: () => [] },
)
</script>

<template>
  <footer class="app-footer">
    <div class="app-footer__strip" aria-hidden="true">
      <span class="app-footer__seg app-footer__seg--primary" />
      <span class="app-footer__seg app-footer__seg--secondary" />
      <span class="app-footer__seg app-footer__seg--accent" />
      <span class="app-footer__seg app-footer__seg--slot" />
    </div>
    <div class="app-footer__body">
      <AppLogo size="sm" />
      <p v-if="status || note" class="app-footer__status">
        <span v-if="status" class="app-footer__pill">
          <span class="app-footer__dot" />
          {{ status }}
        </span>
        <span v-if="note" class="app-footer__note">{{ note }}</span>
      </p>
      <nav v-if="links.length" class="app-footer__links" aria-label="Footer">
        <a v-for="link in links" :key="link.href" :href="link.href">{{ link.label }}</a>
      </nav>
    </div>
  </footer>
</template>

<style scoped>
.app-footer {
  background: color-mix(
    in oklab,
    var(--color-primary) calc(var(--tint-strength) / 2),
    var(--color-surface)
  );
}
.app-footer__strip {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr;
  gap: var(--space-1);
  height: 4px;
}
.app-footer__seg--primary {
  background: var(--color-primary);
}
.app-footer__seg--secondary {
  background: var(--color-secondary);
}
.app-footer__seg--accent {
  background: var(--color-accent);
}
.app-footer__seg--slot {
  background: repeating-linear-gradient(90deg, var(--color-text-muted) 0 6px, transparent 6px 11px);
  opacity: 0.6;
}
.app-footer__body {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3) var(--space-6);
  padding: var(--space-3) var(--space-6);
}
.app-footer__status {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-3);
  margin: 0;
  font-size: var(--text-sm);
}
.app-footer__pill {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-full);
  background: color-mix(
    in oklab,
    var(--color-accent) calc(var(--tint-strength) * 1.5),
    var(--color-bg)
  );
  color: var(--color-accent-text);
  font-weight: var(--weight-medium);
}
.app-footer__dot {
  width: 8px;
  height: 8px;
  border-radius: var(--radius-full);
  background: var(--color-accent);
}
.app-footer__note {
  color: var(--color-text-muted);
}
.app-footer__links {
  display: flex;
  gap: var(--space-4);
  margin-left: auto;
  font-size: var(--text-sm);
}
.app-footer__links a {
  color: var(--color-primary-text);
  text-decoration: none;
}
.app-footer__links a:hover {
  text-decoration: underline;
}
.app-footer__links a:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 2px;
  border-radius: var(--radius-sm);
}
</style>
