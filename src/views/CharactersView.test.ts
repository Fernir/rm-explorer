import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { createMemoryHistory, createRouter } from 'vue-router';
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query';
import CharactersView from './CharactersView.vue';
import { jsonResponse, makeCharacter, makePage } from '@/test/fixtures';

const fetchMock = vi.fn();

beforeEach(() => {
   fetchMock.mockReset();
   fetchMock.mockResolvedValue(jsonResponse(makePage([makeCharacter()], { count: 1, pages: 1 })));
   vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
   vi.unstubAllGlobals();
});

function requestUrls() {
   return fetchMock.mock.calls.map(([url]) => String(url));
}

async function factory() {
   const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/', component: CharactersView }],
   });
   await router.push('/');
   await router.isReady();

  const queryClient = new QueryClient({
    // useCharactersQuery задаёт свою retry-функцию (для не-ApiError ретраит),
    // поэтому глушим именно задержку, чтобы ошибка проявлялась быстро.
    defaultOptions: { queries: { retry: false, retryDelay: 0, gcTime: 0 } },
  });

   const wrapper = mount(CharactersView, {
      global: {
         plugins: [createPinia(), router, [VueQueryPlugin, { queryClient }]],
         stubs: {
            CharacterCard: {
               props: ['character'],
               template: '<article data-test="character">{{ character.name }}</article>',
            },
            PaginationBar: {
               props: ['page', 'totalPages', 'disabled'],
               emits: ['update:page'],
               template: '<button data-test="next" @click="$emit(\'update:page\', page + 1)">next</button>',
            },
         },
      },
   });
   return { wrapper, router, queryClient };
}

describe('CharactersView integration', () => {
   it('выбор фильтра обновляет URL и запускает новый API-запрос', async () => {
      const { wrapper, router, queryClient } = await factory();

      await flushPromises();
      await vi.waitFor(() => {
         expect(wrapper.find('[data-test="character"]').text()).toBe('Rick Sanchez');
      });

      await wrapper.find('#f-status').setValue('Alive');
      await flushPromises();

      await vi.waitFor(() => {
         expect(router.currentRoute.value.query).toEqual({ status: 'Alive' });
      });
      await vi.waitFor(() => {
         expect(requestUrls().some((url) => url.includes('/character?') && url.includes('status=Alive'))).toBe(true);
      });

      wrapper.unmount();
      queryClient.clear();
   });

   it('пагинация запрашивает следующую страницу', async () => {
      fetchMock.mockResolvedValue(jsonResponse(makePage([makeCharacter()], { count: 40, pages: 2 })));
      const { wrapper, router } = await factory();
      await flushPromises();

      await wrapper.get('[data-test="next"]').trigger('click');
      await flushPromises();

      await vi.waitFor(() => expect(router.currentRoute.value.query).toEqual({ page: '2' }));
      await vi.waitFor(() => expect(requestUrls().some((url) => url.includes('page=2'))).toBe(true));
   });

   it('пустой результат показывает призыв сбросить фильтры', async () => {
      fetchMock.mockResolvedValue(jsonResponse({ error: 'There is nothing here' }, false, 404));
      const { wrapper, router } = await factory();

      await vi.waitFor(() => expect(wrapper.text()).toContain('Ничего не найдено'));

      fetchMock.mockResolvedValue(jsonResponse(makePage([makeCharacter()], { count: 1, pages: 1 })));
      await wrapper.get('.btn--primary').trigger('click');
      await flushPromises();

      await vi.waitFor(() => expect(router.currentRoute.value.query).toEqual({}));
   });

   it('сетевая ошибка показывает сообщение и кнопку повтора', async () => {
      fetchMock.mockRejectedValue(new Error('network down'));
      const { wrapper } = await factory();

      await vi.waitFor(() => expect(wrapper.text()).toContain('Не удалось загрузить данные'));
      expect(wrapper.find('.btn--primary').exists()).toBe(true);
   });

   it('виды подгружаются только при открытии выпадашки', async () => {
      const { wrapper } = await factory();
      await flushPromises();

      expect(requestUrls().some((url) => url.includes('page=2'))).toBe(false);

      await wrapper.find('#f-species').trigger('focus');
      await flushPromises();

      await vi.waitFor(() => expect(fetchMock.mock.calls.length).toBeGreaterThan(1));
   });
});
