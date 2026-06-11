import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
   ApiError,
   fetchCharacter,
   fetchCharacters,
   fetchCharactersByIds,
   fetchEpisodesByUrls,
   fetchSpecies,
} from './characters';
import { jsonResponse, makeCharacter, makeEpisode, makePage } from '@/test/fixtures';

const fetchMock = vi.fn();

beforeEach(() => {
   fetchMock.mockReset();
   vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
   vi.unstubAllGlobals();
});

function lastUrl(): string {
   return fetchMock.mock.calls.at(-1)?.[0] as string;
}

describe('fetchCharacters', () => {
   it('строит query-строку только из заданных фильтров', async () => {
      fetchMock.mockResolvedValue(jsonResponse(makePage([makeCharacter()])));
      await fetchCharacters({ page: 2, name: 'rick', status: 'Alive', species: '', gender: '' });

      const url = lastUrl();
      expect(url).toContain('/character?');
      expect(url).toContain('page=2');
      expect(url).toContain('name=rick');
      expect(url).toContain('status=Alive');
      expect(url).not.toContain('species=');
      expect(url).not.toContain('gender=');
   });

   it('без фильтров запрашивает /character без query', async () => {
      fetchMock.mockResolvedValue(jsonResponse(makePage([])));
      await fetchCharacters({});
      expect(lastUrl()).toMatch(/\/character$/);
   });
});

describe('обработка ошибок', () => {
   it('бросает ApiError с сообщением из тела при !ok', async () => {
      fetchMock.mockResolvedValue(jsonResponse({ error: 'There is nothing here' }, false, 404));
      await expect(fetchCharacter(999999)).rejects.toThrowError(ApiError);
      await expect(fetchCharacter(999999)).rejects.toMatchObject({
         message: 'There is nothing here',
         status: 404,
      });
   });

   it('даёт дефолтное сообщение, если тело не JSON', async () => {
      fetchMock.mockResolvedValue({
         ok: false,
         status: 500,
         json: () => Promise.reject(new Error('bad json')),
      });
      await expect(fetchCharacter(1)).rejects.toMatchObject({ status: 500 });
   });
});

describe('батч-запросы', () => {
   it('fetchCharactersByIds оборачивает одиночный объект в массив', async () => {
      fetchMock.mockResolvedValue(jsonResponse(makeCharacter({ id: 5 })));
      const result = await fetchCharactersByIds([5]);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe(5);
   });

   it('fetchCharactersByIds возвращает массив как есть', async () => {
      fetchMock.mockResolvedValue(jsonResponse([makeCharacter({ id: 1 }), makeCharacter({ id: 2 })]));
      const result = await fetchCharactersByIds([1, 2]);
      expect(result.map((c) => c.id)).toEqual([1, 2]);
   });

   it('fetchCharactersByIds не делает запрос для пустого списка', async () => {
      const result = await fetchCharactersByIds([]);
      expect(result).toEqual([]);
      expect(fetchMock).not.toHaveBeenCalled();
   });

   it('fetchEpisodesByUrls достаёт id из url и запрашивает их', async () => {
      fetchMock.mockResolvedValue(jsonResponse([makeEpisode({ id: 1 }), makeEpisode({ id: 2 })]));
      await fetchEpisodesByUrls([
         'https://rickandmortyapi.com/api/episode/1',
         'https://rickandmortyapi.com/api/episode/2',
      ]);
      expect(lastUrl()).toContain('/episode/1,2');
   });
});

describe('fetchSpecies', () => {
   it('собирает уникальные виды со всех страниц и сортирует', async () => {
      const page1 = makePage([makeCharacter({ id: 1, species: 'Human' }), makeCharacter({ id: 2, species: 'Alien' })], {
         pages: 2,
      });
      const page2 = makePage(
         [
            makeCharacter({ id: 3, species: 'Human' }), // дубликат
            makeCharacter({ id: 4, species: 'Robot' }),
         ],
         { pages: 2 },
      );
      fetchMock.mockResolvedValueOnce(jsonResponse(page1)).mockResolvedValueOnce(jsonResponse(page2));

      const species = await fetchSpecies();
      expect(species).toEqual(['Alien', 'Human', 'Robot']);
      expect(fetchMock).toHaveBeenCalledTimes(2);
   });
});
