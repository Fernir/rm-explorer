<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
   page: number;
   totalPages: number;
   disabled?: boolean;
}>();

const emit = defineEmits<{ (e: 'update:page', page: number): void }>();

const canPrev = computed(() => props.page > 1);
const canNext = computed(() => props.page < props.totalPages);

/** Список страниц с многоточиями: 1 … 4 5 [6] 7 8 … 20 */
const pages = computed<(number | '...')[]>(() => {
   const total = props.totalPages;
   const current = props.page;
   if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

   const result: (number | '...')[] = [1];
   const start = Math.max(2, current - 1);
   const end = Math.min(total - 1, current + 1);

   if (start > 2) result.push('...');
   for (let p = start; p <= end; p++) result.push(p);
   if (end < total - 1) result.push('...');
   result.push(total);
   return result;
});

function go(p: number) {
   if (p < 1 || p > props.totalPages || p === props.page) return;
   emit('update:page', p);
}
</script>

<template>
   <nav v-if="totalPages > 1" class="pagination" aria-label="Пагинация">
      <button class="btn" :disabled="!canPrev || disabled" @click="go(page - 1)">← Назад</button>

      <ul class="pagination__list">
         <li v-for="(p, i) in pages" :key="`${p}-${i}`">
            <span v-if="p === '...'" class="pagination__ellipsis">…</span>
            <button
               v-else
               class="pagination__page"
               :class="{ 'is-current': p === page }"
               :disabled="disabled"
               :aria-current="p === page ? 'page' : undefined"
               @click="go(p)"
            >
               {{ p }}
            </button>
         </li>
      </ul>

      <button class="btn" :disabled="!canNext || disabled" @click="go(page + 1)">Вперёд →</button>
   </nav>
</template>

<style scoped lang="scss">
.pagination {
   display: flex;
   align-items: center;
   justify-content: center;
   flex-wrap: wrap;
   gap: 10px;
   margin-top: 28px;

   &__list {
      display: flex;
      align-items: center;
      gap: 6px;
      list-style: none;
      margin: 0;
      padding: 0;
   }

   &__page {
      min-width: 40px;
      height: 40px;
      padding: 0 8px;
      border: none;
      background: transparent;
      color: $color-text;
      font-weight: 600;
      cursor: pointer;
      transition:
         background 0.15s ease,
         color 0.15s ease;

      &:hover:not(:disabled):not(.is-current) {
         background: $color-surface;
      }

      &.is-current {
         background: $color-primary-strong;
         color: #ffffff;
         cursor: default;
      }

      &:focus-visible {
         @include focus-ring;
      }
   }

   &__ellipsis {
      padding: 0 4px;
      color: $color-text-muted;
   }
}

@media (max-width: $bp-sm) {
   .pagination__list {
      order: 3;
      width: 100%;
      justify-content: center;
   }
}
</style>
