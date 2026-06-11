<script setup lang="ts">
import { RouterLink } from 'vue-router';
import StatusBadge from './StatusBadge.vue';
import FavoriteButton from './FavoriteButton.vue';
import CharacterImage from './CharacterImage.vue';
import { usePrefetchCharacter } from '@/queries/useCharacters';
import type { Character } from '@/types/rickAndMorty';

const props = withDefaults(
   defineProps<{ character: Character; priority?: boolean }>(),
   { priority: false },
);
const prefetch = usePrefetchCharacter();
</script>

<template>
   <div class="card">
      <RouterLink
         :to="{ name: 'character-detail', params: { id: props.character.id } }"
         class="card__link"
         @mouseenter="prefetch(props.character.id)"
         @focus="prefetch(props.character.id)"
      >
         <div class="card__media">
            <CharacterImage
               :src="props.character.image"
               :alt="props.character.name"
               :priority="props.priority"
            />
         </div>

         <div class="card__body">
            <h2 class="card__name" :title="props.character.name">{{ props.character.name }}</h2>
            <div class="card__meta">
               <StatusBadge :status="props.character.status" />
               <span class="card__species">{{ props.character.species }}</span>
            </div>
            <p class="card__location" :title="props.character.location.name">
               {{ props.character.location.name }}
            </p>
         </div>
      </RouterLink>

      <FavoriteButton :id="props.character.id" class="card__fav" />
   </div>
</template>

<style scoped lang="scss">
.card {
   position: relative;
   // Карточка — grid-элемент: разрешаем сжиматься уже своего контента,
   // чтобы длинные имена/локации не растягивали колонку и все были равны.
   min-width: 0;

   &__link {
      display: flex;
      flex-direction: column;

      &:hover .card__media :deep(img) {
         transform: scale(1.05);
      }

      &:focus-visible {
         @include focus-ring;
      }
   }

   &__media {
      position: relative;
      overflow: hidden;
      background: $color-surface-2;
   }

   &__fav {
      position: absolute;
      top: 10px;
      right: 10px;
   }

   &__body {
      padding: 12px 4px 4px;
      display: flex;
      flex-direction: column;
      gap: 6px;
   }

   &__name {
      margin: 0;
      font-size: 1.05rem;
      font-weight: 700;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
   }

   &__meta {
      display: flex;
      align-items: center;
      gap: 10px;
   }

   &__species {
      min-width: 0;
      font-size: 0.85rem;
      color: $color-text-muted;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;

      &::before {
         content: '·';
         margin-right: 8px;
      }
   }

   &__location {
      margin: 0;
      font-size: 0.85rem;
      color: $color-text-muted;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
   }
}
</style>
