import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query';

import App from './App.vue';
import { router } from './router';
import type { CharacterFilters, Paginated, Character } from '@/types/rickAndMorty';
import './styles/main.scss';

const defaultFilters: Partial<CharacterFilters> = {
   page: 1,
   name: '',
   species: '',
   status: '',
   gender: '',
};

const queryClient = new QueryClient({
   defaultOptions: {
      queries: {
         refetchOnWindowFocus: false,
         staleTime: 30_000,
         gcTime: 5 * 60_000,
      },
   },
});

function hydrateCharacters(initial: Paginated<Character>) {
   queryClient.setQueryData(['characters', defaultFilters], initial);
}

function bootstrap() {
   if (window.__RM_CACHE__) {
      hydrateCharacters(window.__RM_CACHE__ as Paginated<Character>);
   } else {
      void window.__RM_INITIAL__?.then((initial) => {
         if (initial) hydrateCharacters(initial as Paginated<Character>);
      });
   }

   createApp(App).use(createPinia()).use(router).use(VueQueryPlugin, { queryClient }).mount('#app');
}

bootstrap();
