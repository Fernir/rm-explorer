<script setup lang="ts">
import { computed } from 'vue';
import { storeToRefs } from 'pinia';
import { useThemeStore } from '@/stores/theme';

const themeStore = useThemeStore();
const { theme } = storeToRefs(themeStore);

const isDark = computed(() => theme.value === 'dark');
const label = computed(() => (isDark.value ? 'Включить светлую тему' : 'Включить тёмную тему'));
</script>

<template>
   <button
      type="button"
      class="theme-toggle"
      :class="{ 'is-dark': isDark }"
      :title="label"
      :aria-label="label"
      @click="themeStore.toggle()"
   >
      <svg class="theme-toggle__icon" viewBox="0 0 24 24" aria-hidden="true">
         <!-- Солнце -->
         <g v-if="!isDark">
            <circle cx="12" cy="12" r="4.2" />
            <g stroke-linecap="round">
               <line x1="12" y1="2.5" x2="12" y2="5" />
               <line x1="12" y1="19" x2="12" y2="21.5" />
               <line x1="2.5" y1="12" x2="5" y2="12" />
               <line x1="19" y1="12" x2="21.5" y2="12" />
               <line x1="5.1" y1="5.1" x2="6.9" y2="6.9" />
               <line x1="17.1" y1="17.1" x2="18.9" y2="18.9" />
               <line x1="18.9" y1="5.1" x2="17.1" y2="6.9" />
               <line x1="6.9" y1="17.1" x2="5.1" y2="18.9" />
            </g>
         </g>
         <!-- Луна -->
         <path v-else d="M20 14.5A8 8 0 0 1 9.5 4 7 7 0 1 0 20 14.5z" />
      </svg>
   </button>
</template>

<style scoped lang="scss">
.theme-toggle {
   display: inline-flex;
   align-items: center;
   justify-content: center;
   width: 40px;
   height: 40px;
   margin-left: 6px;
   border: none;
   background: transparent;
   color: $color-text-muted;
   cursor: pointer;
   transition:
      color 0.15s ease,
      background 0.15s ease;

   &:hover {
      color: $color-text;
      background: $color-surface;
   }

   &:focus-visible {
      @include focus-ring;
   }

   &__icon {
      width: 20px;
      height: 20px;
      fill: none;
      stroke: currentColor;
      stroke-width: 2;

      path {
         fill: currentColor;
         stroke: none;
      }
   }
}
</style>
