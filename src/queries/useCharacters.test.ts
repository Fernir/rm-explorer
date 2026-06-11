import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { defineComponent, h } from 'vue';
import { mount } from '@vue/test-utils';
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query';
import {
   useCharactersQuery,
   useCharacterQuery,
   useCharactersByIdsQuery,
   useEpisodesQuery,
   useSpeciesQuery,
   usePrefetchCharacter,
} from './useCharacters';
import { jsonResponse, makeCharacter, makeEpisode, makePage } from '@/test/fixtures';

const fetchMock = vi.fn();

beforeEach(() => {
   fetchMock.mockReset();
   vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
   vi.unstubAllGlobals();
   delete window.__RM_CACHE__;
});

// Монтируем хук в крошечном компоненте и отдаём наружу его результат + клиент.
function withHook<T>(useHook: () => T) {
   let api!: T;
   const queryClient = new QueryClient({
      defaultOptions: { queries: { gcTime: 0 } },
   });
   const Host = defineComponent({
      setup() {
         api = useHook();
         return () => h('div');
      },
   });
   const wrapper = mount(Host, {
      global: { plugins: [[VueQueryPlugin, { queryClient }]] },
   });
   return { api, wrapper, queryClient };
}

function urls() {
   return fetchMock.mock.calls.map(([u]) => String(u));
}

describe('useCharactersQuery', () => {
   it('загружает список персонажей', async () => {
      fetchMock.mockResolvedValue(jsonResponse(makePage([makeCharacter()], { count: 1 })));
      const { api } = withHook(() => useCharactersQuery(() => ({ page: 1 })));

      await vi.waitFor(() => expect(api.data.value?.results[0].name).toBe('Rick Sanchez'));
      expect(urls().some((u) => u.includes('/character?page=1'))).toBe(true);
   });

   it('использует initialData из window.__RM_CACHE__ и не дублирует запрос', async () => {
      window.__RM_CACHE__ = makePage([makeCharacter({ name: 'Cached Rick' })], { count: 1 });
      const { api } = withHook(() =>
         useCharactersQuery(() => ({ page: 1, name: '', species: '', status: '', gender: '' })),
      );

      expect(api.data.value?.results[0].name).toBe('Cached Rick');
      await Promise.resolve();
      expect(fetchMock).not.toHaveBeenCalled();
   });

   it('не ретраит 404 (ApiError) и помечает запрос ошибкой', async () => {
      fetchMock.mockResolvedValue(jsonResponse({ error: 'There is nothing here' }, false, 404));
      const { api } = withHook(() => useCharactersQuery(() => ({ page: 1, name: 'zzz' })));

      await vi.waitFor(() => expect(api.isError.value).toBe(true));
      expect(fetchMock).toHaveBeenCalledTimes(1);
   });
});

describe('useCharacterQuery', () => {
   it('загружает персонажа при id > 0', async () => {
      fetchMock.mockResolvedValue(jsonResponse(makeCharacter({ id: 2, name: 'Morty' })));
      const { api } = withHook(() => useCharacterQuery(() => 2));

      await vi.waitFor(() => expect(api.data.value?.name).toBe('Morty'));
   });

   it('не делает запрос при id = 0 (disabled)', async () => {
      const { api } = withHook(() => useCharacterQuery(() => 0));
      await Promise.resolve();
      expect(fetchMock).not.toHaveBeenCalled();
      expect(api.data.value).toBeUndefined();
   });
});

describe('useCharactersByIdsQuery', () => {
   it('disabled при пустом списке id', async () => {
      withHook(() => useCharactersByIdsQuery(() => []));
      await Promise.resolve();
      expect(fetchMock).not.toHaveBeenCalled();
   });

   it('загружает персонажей по списку id', async () => {
      fetchMock.mockResolvedValue(jsonResponse([makeCharacter({ id: 1 }), makeCharacter({ id: 2, name: 'Morty' })]));
      const { api } = withHook(() => useCharactersByIdsQuery(() => [1, 2]));

      await vi.waitFor(() => expect(api.data.value).toHaveLength(2));
      expect(urls().some((u) => u.includes('/character/1,2'))).toBe(true);
   });
});

describe('useEpisodesQuery', () => {
   it('disabled при пустом списке url', async () => {
      withHook(() => useEpisodesQuery(() => []));
      await Promise.resolve();
      expect(fetchMock).not.toHaveBeenCalled();
   });

   it('загружает эпизоды по url', async () => {
      fetchMock.mockResolvedValue(jsonResponse([makeEpisode({ id: 1 })]));
      const { api } = withHook(() => useEpisodesQuery(() => ['https://rickandmortyapi.com/api/episode/1']));

      await vi.waitFor(() => expect(api.data.value?.[0].name).toBe('Pilot'));
      expect(urls().some((u) => u.includes('/episode/1'))).toBe(true);
   });
});

describe('useSpeciesQuery', () => {
   it('disabled пока enabled = false', async () => {
      withHook(() => useSpeciesQuery(() => false));
      await Promise.resolve();
      expect(fetchMock).not.toHaveBeenCalled();
   });

   it('собирает уникальные виды, когда включён', async () => {
      fetchMock.mockResolvedValue(
         jsonResponse(
            makePage([makeCharacter({ species: 'Human' }), makeCharacter({ id: 2, species: 'Alien' })], {
               pages: 1,
            }),
         ),
      );
      const { api } = withHook(() => useSpeciesQuery(() => true));

      await vi.waitFor(() => expect(api.data.value).toEqual(['Alien', 'Human']));
   });
});

describe('usePrefetchCharacter', () => {
   it('кладёт персонажа в кэш до перехода', async () => {
      fetchMock.mockResolvedValue(jsonResponse(makeCharacter({ id: 9, name: 'Summer' })));
      const { api, queryClient } = withHook(() => usePrefetchCharacter());

      await api(9);
      expect(queryClient.getQueryData(['character', 9])).toMatchObject({ name: 'Summer' });
   });
});
