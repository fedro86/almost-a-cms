// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import AppFooter from '@/patterns/AppFooter.vue'

describe('AppFooter', () => {
  it('shows the brand, the status pill, the note and the links', () => {
    const wrapper = mount(AppFooter, {
      props: {
        status: 'Demo data',
        note: 'No backend yet.',
        links: [{ label: 'Docs', href: '/docs' }],
      },
    })
    expect(wrapper.text()).toContain('almost a cms')
    expect(wrapper.get('.app-footer__pill').text()).toBe('Demo data')
    expect(wrapper.text()).toContain('No backend yet.')
    expect(wrapper.get('nav a').attributes('href')).toBe('/docs')
  })

  it('renders the brand alone without status or links', () => {
    const wrapper = mount(AppFooter)
    expect(wrapper.find('.app-footer__status').exists()).toBe(false)
    expect(wrapper.find('nav').exists()).toBe(false)
    expect(wrapper.findAll('.app-footer__seg')).toHaveLength(4)
  })
})
