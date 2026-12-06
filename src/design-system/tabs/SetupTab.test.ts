// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import SetupTab from './SetupTab.vue'

const TOKENS = {
  '--color-primary-500': '#4f46e5',
  '--color-secondary-500': '#0e7490',
  '--color-accent-500': '#f59e0b',
  '--color-success-500': '#16a34a',
  '--color-warning-500': '#d97706',
  '--color-danger-500': '#dc2626',
  '--text-md': '1rem',
  '--text-lg': '1.125rem',
  '--radius-md': '8px',
  '--space-4': '1rem',
  '--shadow-md': '0 4px 12px rgb(0 0 0 / 0.1)',
}

function mockServer() {
  const fetch = vi.fn(async (_url: string, init?: RequestInit) => {
    const body =
      init?.method === 'POST'
        ? { applied: Object.keys(JSON.parse(String(init.body)).tokens) }
        : { tokens: TOKENS, themes: { light: {}, dark: {} } }
    return new Response(JSON.stringify(body), { status: 200 })
  })
  vi.stubGlobal('fetch', fetch)
  return fetch
}

afterEach(() => {
  vi.unstubAllGlobals()
  document.querySelectorAll('style[data-design-setup-preview]').forEach((el) => el.remove())
})

const preview = () => document.querySelector('style[data-design-setup-preview]')?.textContent ?? ''

describe('SetupTab', () => {
  it('starts from the current tokens with nothing to save', async () => {
    mockServer()
    const wrapper = mount(SetupTab)
    await flushPromises()
    expect(wrapper.get('input[type="color"]').element).toHaveProperty('value', '#4f46e5')
    expect(wrapper.get('button[type="submit"]').attributes()).toHaveProperty('disabled')
  })

  it('previews a change live and saves only the touched group', async () => {
    const fetch = mockServer()
    const wrapper = mount(SetupTab)
    await flushPromises()

    await wrapper.get('input[type="range"][max="20"]').setValue('12')
    expect(preview()).toContain('--radius-md: 12px;')

    await wrapper.get('form').trigger('submit')
    await flushPromises()

    const post = fetch.mock.calls.find(([, init]) => init?.method === 'POST')
    const sent = JSON.parse(String(post?.[1]?.body))
    expect(sent.themes).toEqual({ light: {}, dark: {} })
    expect(sent.tokens).toEqual({
      '--radius-sm': '6px',
      '--radius-md': '12px',
      '--radius-lg': '18px',
    })
    expect(wrapper.text()).toContain('Saved 3 tokens')
  })

  it('sends the label colors with a brand color change', async () => {
    const fetch = mockServer()
    const wrapper = mount(SetupTab)
    await flushPromises()

    const accent = wrapper.findAll('input[type="color"]')[2]!
    await accent.setValue('#facc15')
    expect(preview()).toContain('--color-accent-500: #facc15;')

    await wrapper.get('form').trigger('submit')
    await flushPromises()
    const post = fetch.mock.calls.find(([, init]) => init?.method === 'POST')
    const sent = JSON.parse(String(post?.[1]?.body))
    expect(Object.keys(sent.tokens)).toHaveLength(11)
    expect(sent.themes.light['--color-on-accent']).toBe('var(--color-neutral-950)')
  })

  it('removes the live preview when the tab closes', async () => {
    mockServer()
    const wrapper = mount(SetupTab)
    await flushPromises()
    await wrapper.get('input[type="range"][max="20"]').setValue('2')
    expect(preview()).toContain('--radius-md: 2px;')
    wrapper.unmount()
    expect(preview()).toBe('')
  })
})
