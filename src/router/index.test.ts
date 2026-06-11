import { describe, it, expect } from 'vitest';
import type { RouteLocationNormalizedLoaded } from 'vue-router';
import { router } from './index';

type ScrollFn = (
   to: RouteLocationNormalizedLoaded,
   from: RouteLocationNormalizedLoaded,
   saved: { top: number; left: number } | null,
) => unknown;

const scrollBehavior = router.options.scrollBehavior as ScrollFn;
const startLocation = { matched: [] } as unknown as RouteLocationNormalizedLoaded;
const innerLocation = { matched: [{}] } as unknown as RouteLocationNormalizedLoaded;

describe('router', () => {
   it('сопоставляет основные маршруты', () => {
      expect(router.resolve('/').name).toBe('characters');
      expect(router.resolve('/favorites').name).toBe('favorites');
      expect(router.resolve('/character/42').name).toBe('character-detail');
   });

   it('передаёт числовой id персонажа как prop', () => {
      const route = router.resolve('/character/42');
      const props = (route.matched[0].props as Record<string, (r: typeof route) => unknown>).default;
      expect(props(route)).toEqual({ id: 42 });
   });

   it('нечисловой id уходит в not-found', () => {
      expect(router.resolve('/character/abc').name).toBe('not-found');
      expect(router.resolve('/whatever').name).toBe('not-found');
   });

   it('после перехода обновляет document.title из meta', async () => {
      await router.push('/favorites');
      await router.isReady();
      expect(document.title).toBe('Избранное · Rick & Morty Explorer');
   });

   describe('scrollBehavior', () => {
      it('первый заход/перезагрузка — всегда наверх', () => {
         expect(scrollBehavior(innerLocation, startLocation, { top: 500, left: 0 })).toEqual({
            top: 0,
         });
      });

      it('назад/вперёд — восстанавливает сохранённую позицию', () => {
         expect(scrollBehavior(innerLocation, innerLocation, { top: 500, left: 0 })).toEqual({
            top: 500,
            left: 0,
         });
      });

      it('обычный переход без сохранённой позиции — наверх', () => {
         expect(scrollBehavior(innerLocation, innerLocation, null)).toEqual({ top: 0 });
      });
   });
});
