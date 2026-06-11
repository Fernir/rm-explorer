<script setup lang="ts">
withDefaults(
   defineProps<{
      tone?: 'info' | 'error';
      title: string;
      description?: string;
   }>(),
   { tone: 'info', description: '' },
);
</script>

<template>
   <div class="state" :class="`state--${tone}`" role="status">
      <div class="state__icon" aria-hidden="true">
         <span v-if="tone === 'error'">!</span>
         <span v-else>∅</span>
      </div>
      <h2 class="state__title">{{ title }}</h2>
      <p v-if="description" class="state__desc">{{ description }}</p>
      <div class="state__actions">
         <slot />
      </div>
   </div>
</template>

<style scoped lang="scss">
.state {
   background: $color-surface;
   text-align: center;
   padding: 48px 24px;
   display: flex;
   flex-direction: column;
   align-items: center;
   gap: 10px;

   &__icon {
      width: 56px;
      height: 56px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.6rem;
      font-weight: 800;
      background: $color-surface-2;
      color: $color-text-muted;
   }

   &--error &__icon {
      background: rgba(var(--color-danger-rgb), 0.15);
      color: $color-danger;
   }

   &__title {
      margin: 6px 0 0;
      font-size: 1.2rem;
   }

   &__desc {
      margin: 0;
      color: $color-text-muted;
      max-width: 420px;
   }

   &__actions {
      margin-top: 8px;
      display: flex;
      gap: 10px;
   }
}
</style>
