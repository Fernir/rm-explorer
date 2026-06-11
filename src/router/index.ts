import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import CharactersView from '@/views/CharactersView.vue';

const routes: RouteRecordRaw[] = [
   {
      path: '/',
      name: 'characters',
      // Стартовый экран грузим синхронно (без отдельного чанка) — это убирает
      // лишний сетевой раунд перед первой отрисовкой контента.
      component: CharactersView,
      meta: { title: 'Персонажи' },
   },
   {
      path: '/character/:id(\\d+)',
      name: 'character-detail',
      component: () => import('@/views/CharacterDetailView.vue'),
      props: (route) => ({ id: Number(route.params.id) }),
      meta: { title: 'Персонаж' },
   },
   {
      path: '/favorites',
      name: 'favorites',
      component: () => import('@/views/FavoritesView.vue'),
      meta: { title: 'Избранное' },
   },
   {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/NotFoundView.vue'),
      meta: { title: 'Страница не найдена' },
   },
];

export const router = createRouter({
   history: createWebHistory(import.meta.env.BASE_URL),
   routes,
   scrollBehavior(to, from, savedPosition) {
      // Первый заход и перезагрузка (from — стартовая локация) всегда наверх,
      // иначе браузер восстанавливал бы прошлую позицию и «прокручивал вниз».
      if (!from.matched.length) return { top: 0 };
      // Назад/вперёд — возвращаем сохранённую позицию.
      if (savedPosition) return savedPosition;
      return { top: 0 };
   },
});

router.afterEach((to) => {
   const base = 'Rick & Morty Explorer';
   const title = to.meta.title as string | undefined;
   document.title = title ? `${title} · ${base}` : base;
});
