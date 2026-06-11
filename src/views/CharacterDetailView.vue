<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import StatusBadge from '@/components/StatusBadge.vue';
import FavoriteButton from '@/components/FavoriteButton.vue';
import StateMessage from '@/components/StateMessage.vue';
import CharacterImage from '@/components/CharacterImage.vue';
import { useCharacterQuery, useEpisodesQuery } from '@/queries/useCharacters';
import { GENDER_LABELS } from '@/constants/character';

const props = defineProps<{ id: number }>();
const router = useRouter();

const { data: character, isPending, isError, error, refetch } = useCharacterQuery(() => props.id);

const episodeUrls = computed(() => character.value?.episode ?? []);
const { data: episodes, isPending: episodesLoading } = useEpisodesQuery(episodeUrls);

const genderLabel = computed(() => GENDER_LABELS[character.value?.gender ?? 'unknown']);

function goBack() {
   if (window.history.length > 1) router.back();
   else void router.push({ name: 'characters' });
}
</script>

<template>
   <div class="container detail">
      <button class="btn detail__back" @click="goBack">← Назад</button>

      <div v-if="isPending" class="detail__skeleton">
         <div class="detail__skeleton-img"></div>
         <div class="detail__skeleton-body">
            <div class="bar bar--lg"></div>
            <div class="bar bar--md"></div>
            <div class="bar"></div>
            <div class="bar"></div>
         </div>
      </div>

      <StateMessage
         v-else-if="isError"
         tone="error"
         title="Персонаж не найден"
         :description="(error as Error)?.message"
      >
         <button class="btn btn--primary" @click="() => refetch()">Повторить</button>
         <RouterLink class="btn" :to="{ name: 'characters' }">К списку</RouterLink>
      </StateMessage>

      <article v-else-if="character" class="card-detail">
         <div class="card-detail__media">
            <CharacterImage :src="character.image" :alt="character.name" />
            <StatusBadge class="card-detail__status" :status="character.status" />
         </div>

         <div class="card-detail__info">
            <div class="card-detail__top">
               <h1 class="card-detail__name">{{ character.name }}</h1>
               <FavoriteButton :id="character.id" variant="full" />
            </div>

            <dl class="card-detail__facts">
               <div>
                  <dt>Вид</dt>
                  <dd>{{ character.species }}</dd>
               </div>
               <div v-if="character.type">
                  <dt>Тип</dt>
                  <dd>{{ character.type }}</dd>
               </div>
               <div>
                  <dt>Пол</dt>
                  <dd>{{ genderLabel }}</dd>
               </div>
               <div>
                  <dt>Происхождение</dt>
                  <dd>{{ character.origin.name }}</dd>
               </div>
               <div>
                  <dt>Локация</dt>
                  <dd>{{ character.location.name }}</dd>
               </div>
               <div>
                  <dt>Эпизодов</dt>
                  <dd>{{ character.episode.length }}</dd>
               </div>
            </dl>

            <section class="episodes">
               <h2 class="episodes__title">Появления в эпизодах</h2>

               <div v-if="episodesLoading" class="episodes__loading">Загрузка эпизодов…</div>

               <ul v-else-if="episodes && episodes.length" class="episodes__list">
                  <li v-for="ep in episodes" :key="ep.id" class="episodes__item">
                     <span class="episodes__code">{{ ep.episode }}</span>
                     <span class="episodes__name">{{ ep.name }}</span>
                     <span class="episodes__date">{{ ep.air_date }}</span>
                  </li>
               </ul>
            </section>
         </div>
      </article>
   </div>
</template>

<style scoped lang="scss">
.detail {
   &__back {
      margin-bottom: 20px;
   }
}

.card-detail {
   display: grid;
   grid-template-columns: 340px 1fr;
   gap: 28px;
   align-items: start;

   &__media {
      position: relative;
      overflow: hidden;
      background: $color-surface-2;
   }

   &__status {
      position: absolute;
      left: 14px;
      bottom: 14px;
      padding: 6px 12px;
      background: rgba(var(--color-bg-rgb), 0.75);
      backdrop-filter: blur(6px);
   }

   &__info {
      padding-top: 6px;
   }

   &__top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
   }

   &__name {
      margin: 0;
      font-size: clamp(1.5rem, 3vw, 2.1rem);
   }

   &__facts {
      margin: 22px 0 0;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px 24px;

      dt {
         font-size: 0.74rem;
         text-transform: uppercase;
         letter-spacing: 0.5px;
         color: $color-text-muted;
      }

      dd {
         margin: 4px 0 0;
         font-size: 1.02rem;
         font-weight: 600;
      }
   }
}

.episodes {
   margin-top: 28px;
   padding-top: 24px;

   &__title {
      margin: 0 0 14px;
      font-size: 1.15rem;
   }

   &__loading {
      color: $color-text-muted;
   }

   &__list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 8px;
      max-height: 320px;
      overflow-y: auto;
   }

   &__item {
      display: grid;
      grid-template-columns: 80px 1fr auto;
      align-items: center;
      gap: 12px;
      padding: 12px 14px;
      background: $color-surface;
   }

   &__code {
      font-weight: 700;
      color: $color-primary;
      font-size: 0.85rem;
   }

   &__name {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
   }

   &__date {
      color: $color-text-muted;
      font-size: 0.82rem;
      white-space: nowrap;
   }
}

.detail__skeleton {
   display: grid;
   grid-template-columns: 340px 1fr;
   gap: 28px;
   align-items: start;

   &-img {
      aspect-ratio: 1 / 1;
      background: $color-surface-2;
   }

   &-body {
      padding-top: 6px;
      display: flex;
      flex-direction: column;
      gap: 16px;
   }
}

.bar {
   height: 14px;
   background: $color-surface-2;
   width: 100%;

   &--lg {
      height: 26px;
      width: 60%;
   }

   &--md {
      width: 40%;
   }
}

@media (max-width: $bp-md) {
   .card-detail,
   .detail__skeleton {
      grid-template-columns: 1fr;
   }

   .card-detail__media {
      aspect-ratio: 1 / 1;
   }

   .card-detail__facts {
      grid-template-columns: 1fr;
   }

   .episodes__item {
      grid-template-columns: 70px 1fr;
   }

   .episodes__date {
      display: none;
   }
}
</style>
