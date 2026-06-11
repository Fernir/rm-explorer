<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter, type LocationQueryRaw } from 'vue-router';
import FilterBar from '@/components/FilterBar.vue';
import CharacterCard from '@/components/CharacterCard.vue';
import CardSkeleton from '@/components/CardSkeleton.vue';
import PaginationBar from '@/components/PaginationBar.vue';
import StateMessage from '@/components/StateMessage.vue';
import { useCharactersQuery, useSpeciesQuery } from '@/queries/useCharacters';
import { useDebounce } from '@/composables/useDebounce';
import type { CharacterFilters } from '@/types/rickAndMorty';

const route = useRoute();
const router = useRouter();

function readString(value: unknown): string {
   return typeof value === 'string' ? value : '';
}

// Состояние фильтров инициализируется из URL — ссылка получается шарабельной
const name = ref(readString(route.query.name));
const species = ref(readString(route.query.species));
const status = ref(readString(route.query.status) as CharacterFilters['status']);
const gender = ref(readString(route.query.gender) as CharacterFilters['gender']);
const page = ref(Number(route.query.page) > 0 ? Number(route.query.page) : 1);

// Текстовые поля дебаунсим, чтобы не дёргать API на каждый символ
const debouncedName = useDebounce(name, 400);
const debouncedSpecies = useDebounce(species, 400);

// Любое изменение фильтра возвращает на первую страницу
watch([debouncedName, debouncedSpecies, status, gender], () => {
   page.value = 1;
});

const filters = computed<Partial<CharacterFilters>>(() => ({
   page: page.value,
   name: debouncedName.value,
   species: debouncedSpecies.value,
   status: status.value,
   gender: gender.value,
}));

// Синхронизация состояния обратно в URL
watch(
   filters,
   (f) => {
      const query: LocationQueryRaw = {};
      if (f.name) query.name = f.name;
      if (f.species) query.species = f.species;
      if (f.status) query.status = f.status;
      if (f.gender) query.gender = f.gender;
      if (f.page && f.page > 1) query.page = String(f.page);
      void router.replace({ query });
   },
   { deep: true },
);

const { data, isPending, isError, isFetching, error, refetch } = useCharactersQuery(filters);

// Виды грузим только при открытии выпадашки — не мешаем LCP и не спамим API.
// isFetching (а не isPending): отключённый запрос вечно «pending», из-за чего
// селект был бы заблокирован и его нельзя было бы открыть.
const speciesEnabled = ref(false);
const { data: speciesOptions, isFetching: speciesLoading } = useSpeciesQuery(speciesEnabled);

const characters = computed(() => data.value?.results ?? []);
const totalPages = computed(() => data.value?.info.pages ?? 0);
const totalCount = computed(() => data.value?.info.count ?? 0);

const isEmpty = computed(() => isError.value && error.value?.name === 'ApiError');

function resetFilters() {
   name.value = '';
   species.value = '';
   status.value = '';
   gender.value = '';
   page.value = 1;
}

function onPageChange(p: number) {
   page.value = p;
}
</script>

<template>
   <div class="container characters">
      <div class="characters__head">
         <h1 class="characters__title">Персонажи</h1>
         <p v-if="totalCount" class="characters__count">Найдено: {{ totalCount }}</p>
      </div>

      <FilterBar
         v-model:name="name"
         v-model:species="species"
         v-model:status="status"
         v-model:gender="gender"
         :species-options="speciesOptions ?? []"
         :species-loading="speciesLoading"
         @species-open="speciesEnabled = true"
         @reset="resetFilters"
      />

      <!-- Первичная загрузка: скелетоны -->
      <div v-if="isPending" class="grid">
         <CardSkeleton v-for="n in 8" :key="n" />
      </div>

      <!-- Пустой результат (404 от API) -->
      <StateMessage
         v-else-if="isEmpty"
         title="Ничего не найдено"
         description="Попробуйте изменить параметры поиска или сбросить фильтры."
      >
         <button class="btn btn--primary" @click="resetFilters">Сбросить фильтры</button>
      </StateMessage>

      <!-- Сетевая/прочая ошибка -->
      <StateMessage
         v-else-if="isError"
         tone="error"
         title="Не удалось загрузить данные"
         :description="(error as Error)?.message"
      >
         <button class="btn btn--primary" @click="() => refetch()">Повторить</button>
      </StateMessage>

      <!-- Данные -->
      <template v-else>
         <div class="grid" :class="{ 'is-fetching': isFetching }">
            <CharacterCard
               v-for="(character, index) in characters"
               :key="character.id"
               :character="character"
               :priority="index < 8"
            />
         </div>

         <PaginationBar :page="page" :total-pages="totalPages" :disabled="isFetching" @update:page="onPageChange" />
      </template>
   </div>
</template>

<style scoped lang="scss">
.characters {
   &__head {
      margin-bottom: 20px;
   }

   &__title {
      margin: 0;
      font-size: clamp(1.6rem, 4vw, 2.2rem);
   }

   &__count {
      margin: 6px 0 0;
      color: $color-primary;
      font-weight: 600;
   }
}

.grid {
   @include character-grid;
   margin-top: 22px;
   transition: opacity 0.15s ease;

   &.is-fetching {
      opacity: 0.55;
      pointer-events: none;
   }
}
</style>
