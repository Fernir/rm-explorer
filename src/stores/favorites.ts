import { computed, ref, watch } from 'vue';
import { defineStore } from 'pinia';

const STORAGE_KEY = 'rm-explorer:favorites';

function loadInitial(): number[] {
   try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'number') : [];
   } catch {
      return [];
   }
}

export const useFavoritesStore = defineStore('favorites', () => {
   const ids = ref<number[]>(loadInitial());

   const count = computed(() => ids.value.length);
   const idSet = computed(() => new Set(ids.value));
   const isFavorite = (id: number) => idSet.value.has(id);

   function add(id: number) {
      if (!idSet.value.has(id)) ids.value.push(id);
   }

   function remove(id: number) {
      ids.value = ids.value.filter((x) => x !== id);
   }

   function toggle(id: number) {
      if (idSet.value.has(id)) remove(id);
      else add(id);
   }

   function clear() {
      ids.value = [];
   }

   // Персист в localStorage
   watch(
      ids,
      (val) => {
         localStorage.setItem(STORAGE_KEY, JSON.stringify(val));
      },
      { deep: true },
   );

   return { ids, count, isFavorite, add, remove, toggle, clear };
});
