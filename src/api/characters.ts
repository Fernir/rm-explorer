import type { Character, CharacterFilters, Episode, Paginated } from '@/types/rickAndMorty';

const API_BASE = 'https://rickandmortyapi.com/api';

export class ApiError extends Error {
   constructor(
      message: string,
      public status: number,
   ) {
      super(message);
      this.name = 'ApiError';
   }
}

// Rick & Morty API отдаёт 404 с телом { error: "..." }, когда ничего не найдено.
async function apiGet<T>(path: string, signal?: AbortSignal): Promise<T> {
   const res = await fetch(`${API_BASE}${path}`, { signal });
   if (!res.ok) {
      const body = (await res.json().catch(() => null)) as { error?: string } | null;
      throw new ApiError(body?.error ?? `Ошибка запроса (${res.status})`, res.status);
   }
   return res.json() as Promise<T>;
}

function toQuery(filters: Partial<CharacterFilters>): string {
   const params = new URLSearchParams();
   for (const [key, value] of Object.entries(filters)) {
      if (value) params.set(key, String(value));
   }
   const qs = params.toString();
   return qs ? `?${qs}` : '';
}

export function fetchCharacters(filters: Partial<CharacterFilters>, signal?: AbortSignal) {
   return apiGet<Paginated<Character>>(`/character${toQuery(filters)}`, signal);
}

export function fetchCharacter(id: number, signal?: AbortSignal) {
   return apiGet<Character>(`/character/${id}`, signal);
}

// Несколько сущностей одним запросом: /character/1,2,3 → массив (или один объект).
async function fetchMany<T>(resource: 'character' | 'episode', ids: number[], signal?: AbortSignal): Promise<T[]> {
   if (ids.length === 0) return [];
   const data = await apiGet<T | T[]>(`/${resource}/${ids.join(',')}`, signal);
   return Array.isArray(data) ? data : [data];
}

export function fetchCharactersByIds(ids: number[], signal?: AbortSignal) {
   return fetchMany<Character>('character', ids, signal);
}

export function fetchEpisodesByUrls(urls: string[], signal?: AbortSignal) {
   const ids = urls.map((url) => Number(url.split('/').pop())).filter((n) => n > 0);
   return fetchMany<Episode>('episode', ids, signal);
}

// Запускаем задачи небольшими порциями, чтобы не делать десятки параллельных
// запросов разом — иначе публичный API отвечает 429 (и без CORS-заголовков).
async function mapWithConcurrency<T>(tasks: Array<() => Promise<T>>, limit: number): Promise<T[]> {
   const results: T[] = new Array(tasks.length);
   let cursor = 0;
   async function worker() {
      while (cursor < tasks.length) {
         const index = cursor++;
         results[index] = await tasks[index]();
      }
   }
   await Promise.all(Array.from({ length: Math.min(limit, tasks.length) }, worker));
   return results;
}

// Список видов формируется из существующих данных. Сканировать все ~42 страницы
// ради выпадашки — дорого и приводит к 429 от публичного API, поэтому берём
// выборку первых страниц: этого хватает, чтобы собрать встречающиеся виды.
const SPECIES_SAMPLE_PAGES = 5;

export async function fetchSpecies(signal?: AbortSignal): Promise<string[]> {
   const first = await fetchCharacters({ page: 1 }, signal);
   const pages = Math.min(first.info.pages, SPECIES_SAMPLE_PAGES);
   const restTasks = Array.from({ length: pages - 1 }, (_, i) => () => fetchCharacters({ page: i + 2 }, signal));
   const rest = await mapWithConcurrency(restTasks, 4);
   const species = new Set<string>();
   for (const page of [first, ...rest]) {
      for (const character of page.results) {
         if (character.species) species.add(character.species);
      }
   }
   return [...species].sort((a, b) => a.localeCompare(b));
}
