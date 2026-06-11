<script setup lang="ts">
import { computed } from 'vue';
import { useFavoritesStore } from '@/stores/favorites';

const props = withDefaults(defineProps<{ id: number; variant?: 'icon' | 'full' }>(), { variant: 'icon' });

const favorites = useFavoritesStore();
const active = computed(() => favorites.isFavorite(props.id));

function onClick(e: MouseEvent) {
   // карточка обёрнута в ссылку — не даём перейти на детальную
   e.preventDefault();
   e.stopPropagation();
   favorites.toggle(props.id);
}
</script>

<template>
   <button
      type="button"
      class="fav"
      :class="[{ 'is-active': active }, `fav--${variant}`]"
      :aria-pressed="active"
      :title="active ? 'Убрать из избранного' : 'Добавить в избранное'"
      @click="onClick"
   >
      <svg viewBox="0 0 24 24" class="fav__icon" fill="none" aria-hidden="true">
         <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M12 6c-1.8-2.1-4.8-2.7-7-.8a5.3 5.3 0 0 0-.9 7.4 84 84 0 0 0 8 7.4l.4-.3c1.4-1.3 5.9-5.2 7.3-7.1a5.3 5.3 0 0 0-.8-7.4c-2.2-2-5.2-1.3-7 .8"
         />
      </svg>
      <span v-if="variant === 'full'" class="fav__label">
         {{ active ? 'В избранном' : 'В избранное' }}
      </span>
   </button>
</template>

<style scoped lang="scss">
.fav {
   display: inline-flex;
   align-items: center;
   justify-content: center;
   gap: 8px;
   cursor: pointer;
   border: none;
   background: rgba(var(--color-bg-rgb), 0.55);
   color: $color-text;
   transition:
      color 0.15s ease,
      background 0.15s ease,
      transform 0.1s ease;

   &__icon {
      width: 20px;
      height: 20px;
      fill: none;
      stroke: currentColor;
      stroke-width: 2;
   }

   &--icon {
      width: 38px;
      height: 38px;
      backdrop-filter: blur(4px);
   }

   &--full {
      padding: 11px 18px;
      font-weight: 600;
      background: $color-surface-2;
   }

   &:hover {
      color: $color-danger;
   }

   &:active {
      transform: scale(0.92);
   }

   &:focus-visible {
      @include focus-ring;
   }

   &.is-active {
      color: $color-danger;

      .fav__icon {
         fill: $color-danger;
         stroke: $color-danger;
      }
   }
}
</style>
