import { describe, it, expect, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { nextTick } from 'vue';
import ThemeToggle from './ThemeToggle.vue';
import { useThemeStore } from '@/stores/theme';

describe('ThemeToggle', () => {
   beforeEach(() => setActivePinia(createPinia()));

   it('по умолчанию показывает солнце и предлагает тёмную тему', () => {
      const wrapper = mount(ThemeToggle);
      expect(wrapper.attributes('aria-label')).toBe('Включить тёмную тему');
      expect(wrapper.find('circle').exists()).toBe(true);
      expect(wrapper.classes()).not.toContain('is-dark');
   });

   it('клик переключает тему и иконку', async () => {
      const store = useThemeStore();
      const wrapper = mount(ThemeToggle);

      await wrapper.trigger('click');
      await nextTick();

      expect(store.theme).toBe('dark');
      expect(wrapper.classes()).toContain('is-dark');
      expect(wrapper.attributes('aria-label')).toBe('Включить светлую тему');
      expect(wrapper.find('path').exists()).toBe(true);
   });
});
