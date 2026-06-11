import { computed, type MaybeRefOrGetter, toValue } from 'vue';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/vue-query';
import {
   ApiError,
   fetchCharacter,
   fetchCharacters,
   fetchCharactersByIds,
   fetchEpisodesByUrls,
   fetchSpecies,
} from '@/api/characters';
import type { Character, CharacterFilters, Paginated } from '@/types/rickAndMorty';

function isDefaultFilters(filters: Partial<CharacterFilters>): boolean {
   return (filters.page ?? 1) === 1 && !filters.name && !filters.species && !filters.status && !filters.gender;
}

function readInitialCharacters(): Paginated<Character> | undefined {
   const cached = window.__RM_CACHE__ as Paginated<Character> | null | undefined;
   return cached ?? undefined;
}

// Список персонажей с фильтрами + пагинацией. keepPreviousData = плавная пагинация.
export function useCharactersQuery(filters: MaybeRefOrGetter<Partial<CharacterFilters>>) {
   return useQuery({
      queryKey: computed(() => ['characters', toValue(filters)]),
      queryFn: ({ signal }) => fetchCharacters(toValue(filters), signal),
      initialData: () => {
         const f = toValue(filters);
         return isDefaultFilters(f) ? readInitialCharacters() : undefined;
      },
      initialDataUpdatedAt: () => (readInitialCharacters() ? Date.now() : undefined),
      placeholderData: keepPreviousData,
      staleTime: 60_000,
      // Ранний fetch из index.html уже принёс данные — не дублируем запрос.
      refetchOnMount: (query) => {
         const f = query.queryKey[1] as Partial<CharacterFilters>;
         return !(isDefaultFilters(f) && window.__RM_CACHE__);
      },
      // 404 = «ничего не найдено», ретраить бессмысленно.
      retry: (count, error) => !(error instanceof ApiError) && count < 2,
   });
}

export function useCharacterQuery(id: MaybeRefOrGetter<number>) {
   return useQuery({
      queryKey: computed(() => ['character', toValue(id)]),
      queryFn: ({ signal }) => fetchCharacter(toValue(id), signal),
      enabled: computed(() => toValue(id) > 0),
      staleTime: 5 * 60_000,
   });
}

export function useCharactersByIdsQuery(ids: MaybeRefOrGetter<number[]>) {
   return useQuery({
      queryKey: computed(() => ['characters-by-ids', toValue(ids)]),
      queryFn: ({ signal }) => fetchCharactersByIds(toValue(ids), signal),
      enabled: computed(() => toValue(ids).length > 0),
      // Держим прошлые данные при смене списка — иначе удаление из избранного
      // сбрасывало бы список в скелетоны и он «моргал».
      placeholderData: keepPreviousData,
      staleTime: 60_000,
   });
}

export function useEpisodesQuery(urls: MaybeRefOrGetter<string[]>) {
   return useQuery({
      queryKey: computed(() => ['episodes', toValue(urls)]),
      queryFn: ({ signal }) => fetchEpisodesByUrls(toValue(urls), signal),
      enabled: computed(() => toValue(urls).length > 0),
      staleTime: 10 * 60_000,
   });
}

// Уникальные виды из существующих данных. Запрос можно отложить (enabled),
// чтобы не конкурировать с загрузкой первого экрана на медленных сетях.
export function useSpeciesQuery(enabled: MaybeRefOrGetter<boolean> = true) {
   return useQuery({
      queryKey: ['species'],
      queryFn: ({ signal }) => fetchSpecies(signal),
      enabled: computed(() => toValue(enabled)),
      staleTime: Infinity,
      gcTime: Infinity,
      retry: false,
   });
}

// Префетч деталей при наведении на карточку — мгновенный переход.
export function usePrefetchCharacter() {
   const client = useQueryClient();
   return (id: number) =>
      client.prefetchQuery({
         queryKey: ['character', id],
         queryFn: ({ signal }) => fetchCharacter(id, signal),
         staleTime: 5 * 60_000,
      });
}
