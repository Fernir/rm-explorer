import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import App from './App.vue'

describe('App', () => {
  it('рендерит шапку и область маршрута', () => {
    const wrapper = mount(App, {
      global: {
        stubs: {
          AppHeader: { template: '<header data-test="header" />' },
          RouterView: { template: '<div data-test="router-view" />' },
        },
      },
    })

    expect(wrapper.find('[data-test="header"]').exists()).toBe(true)
    expect(wrapper.find('main.main').exists()).toBe(true)
    expect(wrapper.find('[data-test="router-view"]').exists()).toBe(true)
  })
})
