import { describe, it, expect, beforeEach } from 'vitest';
import { mount, RouterLinkStub } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import AppHeader from './AppHeader.vue';
import { useFavoritesStore } from '@/stores/favorites';

function factory() {
   return mount(AppHeader, {
      global: {
         stubs: { RouterLink: RouterLinkStub, ThemeToggle: true },
      },
   });
}

describe('AppHeader', () => {
   beforeEach(() => setActivePinia(createPinia()));

   it('рендерит навигацию и бренд', () => {
      const wrapper = factory();
      const links = wrapper.findAllComponents(RouterLinkStub);
      const targets = links.map((l) => l.props('to'));
      expect(targets).toContain('/');
      expect(targets).toContain('/favorites');
      expect(wrapper.text()).toContain('Персонажи');
      expect(wrapper.text()).toContain('Избранное');
   });

   it('не показывает бейдж без избранного', () => {
      const wrapper = factory();
      expect(wrapper.find('.header__badge').exists()).toBe(false);
   });

   it('показывает счётчик избранного', () => {
      const store = useFavoritesStore();
      store.add(1);
      store.add(2);
      const wrapper = factory();
      expect(wrapper.find('.header__badge').text()).toBe('2');
   });
});
