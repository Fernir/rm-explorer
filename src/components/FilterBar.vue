<script setup lang="ts">
import { computed } from 'vue';
import type { CharacterFilters } from '@/types/rickAndMorty';
import { GENDER_FILTER_OPTIONS, STATUS_FILTER_OPTIONS } from '@/constants/character';

const props = withDefaults(
   defineProps<{
      name: string;
      status: CharacterFilters['status'];
      gender: CharacterFilters['gender'];
      species: string;
      speciesOptions?: string[];
      speciesLoading?: boolean;
   }>(),
   { speciesOptions: () => [], speciesLoading: false },
);

const emit = defineEmits<{
   (e: 'update:name', v: string): void;
   (e: 'update:status', v: CharacterFilters['status']): void;
   (e: 'update:gender', v: CharacterFilters['gender']): void;
   (e: 'update:species', v: string): void;
   (e: 'reset'): void;
   (e: 'species-open'): void;
}>();

const hasActiveFilters = computed(() => Boolean(props.name || props.status || props.gender || props.species));
</script>

<template>
   <section class="filters" aria-label="Фильтры">
      <div class="filters__field filters__field--grow">
         <label for="f-name">Поиск по имени</label>
         <input
            id="f-name"
            type="search"
            placeholder="Например, Rick"
            :value="name"
            @input="emit('update:name', ($event.target as HTMLInputElement).value)"
         />
      </div>

      <div class="filters__field">
         <label for="f-species">Вид</label>
         <select
            id="f-species"
            :value="species"
            :disabled="props.speciesLoading"
            @focus="emit('species-open')"
            @change="emit('update:species', ($event.target as HTMLSelectElement).value)"
         >
            <option value="">
               {{ props.speciesLoading ? 'Загрузка видов…' : 'Любой вид' }}
            </option>
            <option v-for="o in props.speciesOptions" :key="o" :value="o">
               {{ o }}
            </option>
         </select>
      </div>

      <div class="filters__field">
         <label for="f-status">Статус</label>
         <select
            id="f-status"
            :value="status"
            @change="emit('update:status', ($event.target as HTMLSelectElement).value as CharacterFilters['status'])"
         >
            <option v-for="o in STATUS_FILTER_OPTIONS" :key="o.value" :value="o.value">
               {{ o.label }}
            </option>
         </select>
      </div>

      <div class="filters__field">
         <label for="f-gender">Пол</label>
         <select
            id="f-gender"
            :value="gender"
            @change="emit('update:gender', ($event.target as HTMLSelectElement).value as CharacterFilters['gender'])"
         >
            <option v-for="o in GENDER_FILTER_OPTIONS" :key="o.value" :value="o.value">
               {{ o.label }}
            </option>
         </select>
      </div>

      <button class="btn filters__reset" type="button" :disabled="!hasActiveFilters" @click="emit('reset')">
         Сбросить
      </button>
   </section>
</template>

<style scoped lang="scss">
.filters {
   display: flex;
   flex-wrap: wrap;
   align-items: flex-end;
   gap: 12px;

   &__field {
      display: flex;
      flex-direction: column;
      gap: 6px;
      min-width: 150px;

      &--grow {
         flex: 1 1 260px;
      }

      label {
         font-size: 0.8rem;
         color: $color-text-muted;
         padding-left: 2px;
      }

      input,
      select {
         height: 44px;
         padding: 0 14px;
         border: none;
         background: $color-surface;
         color: $color-text;
         font-size: 0.95rem;
         box-shadow: inset 0 0 0 1.5px transparent;
         transition: box-shadow 0.15s ease;

         &:focus {
            outline: none;
            box-shadow: inset 0 0 0 1.5px $color-accent;
         }
      }

      select {
         cursor: pointer;
         appearance: none;
         background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath fill='%239aa3c0' d='M1 1l5 5 5-5'/%3E%3C/svg%3E");
         background-repeat: no-repeat;
         background-position: right 14px center;
         padding-right: 34px;
      }
   }

   &__reset {
      height: 44px;
      border: none;
      background: transparent;

      &:hover:not(:disabled) {
         background: $color-surface;
      }
   }
}

@media (max-width: $bp-sm) {
   .filters__field {
      min-width: 100%;
   }

   .filters__reset {
      width: 100%;
   }
}
</style>
