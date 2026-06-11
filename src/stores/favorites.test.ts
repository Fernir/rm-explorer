import { describe, it, expect, beforeEach } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { nextTick } from 'vue';
import { useFavoritesStore } from './favorites';

describe('favorites store', () => {
   beforeEach(() => setActivePinia(createPinia()));

   it('пустой по умолчанию', () => {
      const store = useFavoritesStore();
      expect(store.ids).toEqual([]);
      expect(store.count).toBe(0);
      expect(store.isFavorite(1)).toBe(false);
   });

   it('add / remove / toggle / clear', () => {
      const store = useFavoritesStore();

      store.add(1);
      store.add(2);
      store.add(1); // дубликат игнорируется
      expect(store.ids).toEqual([1, 2]);
      expect(store.count).toBe(2);
      expect(store.isFavorite(1)).toBe(true);

      store.remove(1);
      expect(store.ids).toEqual([2]);

      store.toggle(2); // убрать
      store.toggle(3); // добавить
      expect(store.ids).toEqual([3]);

      store.clear();
      expect(store.ids).toEqual([]);
   });

   it('сохраняет состояние в localStorage', async () => {
      const store = useFavoritesStore();
      store.add(42);
      await nextTick();
      expect(JSON.parse(localStorage.getItem('rm-explorer:favorites') ?? '[]')).toEqual([42]);
   });

   it('инициализируется из localStorage', () => {
      localStorage.setItem('rm-explorer:favorites', JSON.stringify([7, 8]));
      setActivePinia(createPinia());
      const store = useFavoritesStore();
      expect(store.ids).toEqual([7, 8]);
   });

   it('игнорирует битые данные в localStorage', () => {
      localStorage.setItem('rm-explorer:favorites', 'not json');
      setActivePinia(createPinia());
      const store = useFavoritesStore();
      expect(store.ids).toEqual([]);
   });
});
