<script setup lang="ts">
import { computed } from 'vue';
import type { CharacterStatus } from '@/types/rickAndMorty';
import { STATUS_LABELS } from '@/constants/character';

const props = defineProps<{ status: CharacterStatus }>();

const label = computed(() => STATUS_LABELS[props.status]);
</script>

<template>
   <span class="status" :class="`status--${status.toLowerCase()}`">
      <span class="status__dot" aria-hidden="true"></span>
      {{ label }}
   </span>
</template>

<style scoped lang="scss">
.status {
   display: inline-flex;
   align-items: center;
   gap: 6px;
   font-size: 0.85rem;
   font-weight: 600;
   color: $color-text;

   &__dot {
      width: 8px;
      height: 8px;
      background: $status-unknown;
   }

   &--alive .status__dot {
      background: $status-alive;
   }

   &--dead .status__dot {
      background: $status-dead;
   }

   &--unknown .status__dot {
      background: $status-unknown;
   }
}
</style>
