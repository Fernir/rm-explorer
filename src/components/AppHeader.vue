<script setup lang="ts">
import { RouterLink } from 'vue-router';
import ThemeToggle from './ThemeToggle.vue';
import { useFavoritesStore } from '@/stores/favorites';

const favorites = useFavoritesStore();
</script>

<template>
   <header class="header">
      <div class="container header__inner">
      <RouterLink to="/" class="header__brand" aria-label="Rick & Morty Explorer">
         <span class="header__title">Rick&nbsp;&&nbsp;Morty <em>Explorer</em></span>
      </RouterLink>

         <nav class="header__nav">
            <RouterLink to="/" class="header__link" exact-active-class="is-active"> Персонажи </RouterLink>
            <RouterLink to="/favorites" class="header__link" active-class="is-active">
               Избранное
               <span v-if="favorites.count" class="header__badge">{{ favorites.count }}</span>
            </RouterLink>
            <ThemeToggle />
         </nav>
      </div>
   </header>
</template>

<style scoped lang="scss">
.header {
   position: sticky;
   top: 0;
   z-index: 20;
   background: rgba(var(--color-bg-rgb), 0.7);
   backdrop-filter: blur(12px);

   &__inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 68px;
      gap: 16px;
   }

   &__brand {
      display: flex;
      align-items: center;
      font-weight: 800;
   }

   &__title {
      font-size: 1.1rem;
      letter-spacing: 0.2px;

      em {
         font-style: normal;
         color: $color-primary;
      }
   }

   &__nav {
      display: flex;
      align-items: center;
      gap: 6px;
   }

   &__link {
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 14px;
      color: $color-text-muted;
      font-weight: 600;
      transition:
         color 0.15s ease,
         background 0.15s ease;

      &:hover {
         color: $color-text;
         background: $color-surface;
      }

      &.is-active {
         color: $color-text;
         background: $color-surface-2;
      }
   }

   &__badge {
      min-width: 20px;
      height: 20px;
      padding: 0 6px;
      background: $color-primary-strong;
      color: #ffffff;
      font-size: 0.75rem;
      font-weight: 800;
      display: inline-flex;
      align-items: center;
      justify-content: center;
   }
}

@media (max-width: $bp-sm) {
   .header__title {
      display: none;
   }
}
</style>
