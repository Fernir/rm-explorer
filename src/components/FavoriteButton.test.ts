import { describe, it, expect, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import FavoriteButton from './FavoriteButton.vue';
import { useFavoritesStore } from '@/stores/favorites';

describe('FavoriteButton', () => {
   beforeEach(() => setActivePinia(createPinia()));

   it('переключает избранное при клике', async () => {
      const store = useFavoritesStore();
      const wrapper = mount(FavoriteButton, { props: { id: 1 } });

      expect(wrapper.attributes('aria-pressed')).toBe('false');

      await wrapper.trigger('click');
      expect(store.isFavorite(1)).toBe(true);
      expect(wrapper.attributes('aria-pressed')).toBe('true');
      expect(wrapper.classes()).toContain('is-active');

      await wrapper.trigger('click');
      expect(store.isFavorite(1)).toBe(false);
   });

   it('отражает уже существующее состояние стора', () => {
      const store = useFavoritesStore();
      store.add(7);
      const wrapper = mount(FavoriteButton, { props: { id: 7 } });
      expect(wrapper.classes()).toContain('is-active');
   });

   it('variant=full показывает текстовую подпись', () => {
      const wrapper = mount(FavoriteButton, { props: { id: 1, variant: 'full' } });
      expect(wrapper.text()).toContain('В избранное');
   });
});
