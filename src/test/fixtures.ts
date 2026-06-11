import type { Character, Episode, Paginated } from '@/types/rickAndMorty';

export function makeCharacter(overrides: Partial<Character> = {}): Character {
   return {
      id: 1,
      name: 'Rick Sanchez',
      status: 'Alive',
      species: 'Human',
      type: '',
      gender: 'Male',
      origin: { name: 'Earth (C-137)', url: '' },
      location: { name: 'Citadel of Ricks', url: '' },
      image: 'https://example.test/rick.jpeg',
      episode: ['https://rickandmortyapi.com/api/episode/1', 'https://rickandmortyapi.com/api/episode/2'],
      url: 'https://rickandmortyapi.com/api/character/1',
      created: '2017-11-04T18:48:46.250Z',
      ...overrides,
   };
}

export function makeEpisode(overrides: Partial<Episode> = {}): Episode {
   return {
      id: 1,
      name: 'Pilot',
      air_date: 'December 2, 2013',
      episode: 'S01E01',
      characters: [],
      url: 'https://rickandmortyapi.com/api/episode/1',
      created: '2017-11-10T12:56:33.798Z',
      ...overrides,
   };
}

export function makePage(results: Character[], info: Partial<Paginated<Character>['info']> = {}): Paginated<Character> {
   return {
      info: { count: results.length, pages: 1, next: null, prev: null, ...info },
      results,
   };
}

/** Имитация Response для мока fetch. */
export function jsonResponse(body: unknown, ok = true, status = 200): Response {
   return {
      ok,
      status,
      json: () => Promise.resolve(body),
   } as Response;
}
