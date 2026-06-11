import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mount, flushPromises, RouterLinkStub } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query';
import FavoritesView from './FavoritesView.vue';
import { useFavoritesStore } from '@/stores/favorites';
import { jsonResponse, makeCharacter } from '@/test/fixtures';

const fetchMock = vi.fn();

beforeEach(() => {
   setActivePinia(createPinia());
   fetchMock.mockReset();
   vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => vi.unstubAllGlobals());

function factory() {
   const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, gcTime: 0 } },
   });
   return mount(FavoritesView, {
      global: {
         plugins: [[VueQueryPlugin, { queryClient }]],
         stubs: {
            RouterLink: RouterLinkStub,
            CharacterCard: {
               props: ['character'],
               template: '<article data-test="fav">{{ character.name }}</article>',
            },
         },
      },
   });
}

describe('FavoritesView', () => {
   it('показывает пустое состояние без избранного', () => {
      const wrapper = factory();
      expect(wrapper.text()).toContain('Пока пусто');
      expect(fetchMock).not.toHaveBeenCalled();
   });

   it('загружает и выводит избранных персонажей', async () => {
      const store = useFavoritesStore();
      store.add(1);
      store.add(2);
      fetchMock.mockResolvedValue(
         jsonResponse([makeCharacter({ id: 1, name: 'Rick' }), makeCharacter({ id: 2, name: 'Morty' })]),
      );

      const wrapper = factory();
      await flushPromises();
      await vi.waitFor(() => {
         const names = wrapper.findAll('[data-test="fav"]').map((n) => n.text());
         expect(names).toEqual(['Rick', 'Morty']);
      });
   });

   it('очищает список по кнопке', async () => {
      const store = useFavoritesStore();
      store.add(1);
      fetchMock.mockResolvedValue(jsonResponse([makeCharacter({ id: 1 })]));

      const wrapper = factory();
      await flushPromises();
      await wrapper.get('.favorites__head .btn').trigger('click');

      expect(store.count).toBe(0);
      expect(wrapper.text()).toContain('Пока пусто');
   });

   it('удаление одного избранного мгновенно убирает карточку без скелетонов', async () => {
      const store = useFavoritesStore();
      store.add(1);
      store.add(2);
      fetchMock.mockResolvedValue(
         jsonResponse([makeCharacter({ id: 1, name: 'Rick' }), makeCharacter({ id: 2, name: 'Morty' })]),
      );

      const wrapper = factory();
      await flushPromises();
      await vi.waitFor(() => expect(wrapper.findAll('[data-test="fav"]')).toHaveLength(2));

      store.remove(1);
      await flushPromises();

      const names = wrapper.findAll('[data-test="fav"]').map((n) => n.text());
      expect(names).toEqual(['Morty']);
      expect(wrapper.find('.grid .bar, .grid > div:empty').exists()).toBe(false);
   });

   it('показывает ошибку и даёт повтор', async () => {
      const store = useFavoritesStore();
      store.add(1);
      fetchMock.mockRejectedValue(new Error('network down'));

      const wrapper = factory();
      await vi.waitFor(() => expect(wrapper.text()).toContain('Не удалось загрузить избранное'));
      expect(wrapper.find('.btn--primary').exists()).toBe(true);
   });
});
