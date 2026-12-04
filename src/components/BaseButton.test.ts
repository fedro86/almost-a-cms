// @vitest-environment happy-dom
/**
 * Example component test: render with props/slots, assert on the DOM and on emitted events.
 * Pure components need no store, router or service setup.
 */
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseButton from '@/components/BaseButton.vue'

describe('BaseButton', () => {
  it('renders the slot with default variant, size and type', () => {
    const wrapper = mount(BaseButton, { slots: { default: 'Save' } })
    const button = wrapper.get('button')

    expect(button.text()).toBe('Save')
    expect(button.attributes('type')).toBe('button')
    expect(button.classes()).toEqual(
      expect.arrayContaining(['base-button--primary', 'base-button--md']),
    )
  })

  it('applies variant and size classes', () => {
    const wrapper = mount(BaseButton, { props: { variant: 'danger', size: 'sm' } })
    expect(wrapper.get('button').classes()).toEqual(
      expect.arrayContaining(['base-button--danger', 'base-button--sm']),
    )
  })

  it('emits click', async () => {
    const wrapper = mount(BaseButton)
    await wrapper.get('button').trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('does not emit click when disabled', async () => {
    const wrapper = mount(BaseButton, { props: { disabled: true } })
    await wrapper.get('button').trigger('click')
    expect(wrapper.get('button').attributes()).toHaveProperty('disabled')
    expect(wrapper.emitted('click')).toBeUndefined()
  })
})
