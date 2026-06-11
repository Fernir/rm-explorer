import { ref, watch } from 'vue';
import { defineStore } from 'pinia';

const STORAGE_KEY = 'rm-explorer:theme';

export type ThemeName = 'light' | 'dark';

function loadInitial(): ThemeName {
   const saved = localStorage.getItem(STORAGE_KEY);
   return saved === 'dark' || saved === 'light' ? saved : 'light';
}

export const useThemeStore = defineStore('theme', () => {
   const theme = ref<ThemeName>(loadInitial());

   const isDark = () => theme.value === 'dark';

   function toggle() {
      theme.value = theme.value === 'light' ? 'dark' : 'light';
   }

   function set(value: ThemeName) {
      theme.value = value;
   }

   watch(
      theme,
      (value) => {
         document.documentElement.setAttribute('data-theme', value);
         localStorage.setItem(STORAGE_KEY, value);
      },
      { immediate: true },
   );

   return { theme, isDark, toggle, set };
});
