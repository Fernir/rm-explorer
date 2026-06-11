import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { createMemoryHistory, createRouter } from 'vue-router';
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query';
import CharacterDetailView from './CharacterDetailView.vue';
import { jsonResponse, makeCharacter, makeEpisode } from '@/test/fixtures';
import { GENDER_LABELS } from '@/constants/character';

const fetchMock = vi.fn();

beforeEach(() => {
   fetchMock.mockReset();
   vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => vi.unstubAllGlobals());

function routeFetch(character = makeCharacter()) {
   fetchMock.mockImplementation((url: string) => {
      if (String(url).includes('/episode/')) {
         return Promise.resolve(jsonResponse([makeEpisode({ id: 1, name: 'Pilot', episode: 'S01E01' })]));
      }
      return Promise.resolve(jsonResponse(character));
   });
}

function factory(id = 1) {
   const router = createRouter({
      history: createMemoryHistory(),
      routes: [
         { path: '/', name: 'characters', component: { template: '<div />' } },
         { path: '/character/:id', name: 'character-detail', component: CharacterDetailView },
      ],
   });
   const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, gcTime: 0 } },
   });
   const wrapper = mount(CharacterDetailView, {
      props: { id },
      global: {
         plugins: [createPinia(), router, [VueQueryPlugin, { queryClient }]],
         stubs: { CharacterImage: true },
      },
   });
   return { wrapper, router };
}

describe('CharacterDetailView', () => {
   it('рендерит данные персонажа, пол и эпизоды', async () => {
      routeFetch(makeCharacter({ name: 'Rick Sanchez', gender: 'Male', species: 'Human' }));
      const { wrapper } = factory(1);

      await vi.waitFor(() => expect(wrapper.text()).toContain('Rick Sanchez'));
      expect(wrapper.text()).toContain(GENDER_LABELS.Male);
      expect(wrapper.text()).toContain('Human');

      await vi.waitFor(() => expect(wrapper.text()).toContain('S01E01'));
      expect(wrapper.text()).toContain('Pilot');
   });

   it('маппит небинарные значения пола', async () => {
      routeFetch(makeCharacter({ gender: 'Genderless' }));
      const { wrapper } = factory(1);
      await vi.waitFor(() => expect(wrapper.text()).toContain(GENDER_LABELS.Genderless));
   });

   it('показывает женский пол и тип персонажа, когда он задан', async () => {
      routeFetch(makeCharacter({ gender: 'Female', type: 'Cyborg' }));
      const { wrapper } = factory(1);
      await vi.waitFor(() => expect(wrapper.text()).toContain(GENDER_LABELS.Female));
      expect(wrapper.text()).toContain('Тип');
      expect(wrapper.text()).toContain('Cyborg');
   });

   it('пол unknown отображается как «Неизвестно»', async () => {
      routeFetch(makeCharacter({ gender: 'unknown' }));
      const { wrapper } = factory(1);
      await vi.waitFor(() => expect(wrapper.text()).toContain(GENDER_LABELS.unknown));
   });

   it('показывает ошибку, если персонаж не найден', async () => {
      fetchMock.mockResolvedValue(jsonResponse({ error: 'Character not found' }, false, 404));
      const { wrapper } = factory(999);

      await vi.waitFor(() => expect(wrapper.text()).toContain('Персонаж не найден'));
   });

   it('кнопка «Назад» уводит на список, если истории нет', async () => {
      routeFetch();
      const { wrapper, router } = factory(1);
      const push = vi.spyOn(router, 'push');

      await flushPromises();
      await wrapper.get('.detail__back').trigger('click');

      expect(push).toHaveBeenCalledWith({ name: 'characters' });
   });
});
