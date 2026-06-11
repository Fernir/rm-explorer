<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink } from 'vue-router';
import { storeToRefs } from 'pinia';
import CharacterCard from '@/components/CharacterCard.vue';
import CardSkeleton from '@/components/CardSkeleton.vue';
import StateMessage from '@/components/StateMessage.vue';
import { useFavoritesStore } from '@/stores/favorites';
import { useCharactersByIdsQuery } from '@/queries/useCharacters';

const favorites = useFavoritesStore();
const { ids } = storeToRefs(favorites);

const { data, isPending, isError, error, refetch } = useCharactersByIdsQuery(() => ids.value);

// Фильтруем уже загруженные карточки по актуальному списку — удаление из
// избранного сразу убирает карточку, не дожидаясь перезапроса и без мигания.
const characters = computed(() => (data.value ?? []).filter((c) => favorites.isFavorite(c.id)));
const hasFavorites = computed(() => ids.value.length > 0);
</script>

<template>
   <div class="container favorites">
      <div class="favorites__head">
         <h1 class="favorites__title">Избранное</h1>
         <button v-if="hasFavorites" class="btn" @click="favorites.clear()">Очистить всё</button>
      </div>

      <StateMessage
         v-if="!hasFavorites"
         title="Пока пусто"
         description="Добавляйте персонажей в избранное кнопкой с сердечком — список сохранится в браузере."
      >
         <RouterLink class="btn btn--primary" :to="{ name: 'characters' }"> К персонажам </RouterLink>
      </StateMessage>

      <div v-else-if="isPending" class="grid">
         <CardSkeleton v-for="n in Math.min(ids.length, 8)" :key="n" />
      </div>

      <StateMessage
         v-else-if="isError"
         tone="error"
         title="Не удалось загрузить избранное"
         :description="(error as Error)?.message"
      >
         <button class="btn btn--primary" @click="() => refetch()">Повторить</button>
      </StateMessage>

      <div v-else class="grid">
         <CharacterCard v-for="character in characters" :key="character.id" :character="character" />
      </div>
   </div>
</template>

<style scoped lang="scss">
.favorites {
   &__head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 22px;
   }

   &__title {
      margin: 0;
      font-size: clamp(1.6rem, 4vw, 2.2rem);
   }
}

.grid {
   @include character-grid;
}
</style>
