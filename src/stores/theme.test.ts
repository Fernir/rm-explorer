import { describe, it, expect, beforeEach } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { nextTick } from 'vue';
import { useThemeStore } from './theme';

describe('theme store', () => {
   beforeEach(() => setActivePinia(createPinia()));

   it('по умолчанию светлая и сразу проставляет data-theme', () => {
      const store = useThemeStore();
      expect(store.theme).toBe('light');
      expect(document.documentElement.getAttribute('data-theme')).toBe('light');
   });

   it('toggle переключает тему и обновляет атрибут + localStorage', async () => {
      const store = useThemeStore();
      store.toggle();
      await nextTick();
      expect(store.theme).toBe('dark');
      expect(store.isDark()).toBe(true);
      expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
      expect(localStorage.getItem('rm-explorer:theme')).toBe('dark');
   });

   it('инициализируется из localStorage', () => {
      localStorage.setItem('rm-explorer:theme', 'dark');
      setActivePinia(createPinia());
      const store = useThemeStore();
      expect(store.theme).toBe('dark');
   });

   it('set задаёт конкретную тему', async () => {
      const store = useThemeStore();
      store.set('dark');
      await nextTick();
      expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
   });
});
