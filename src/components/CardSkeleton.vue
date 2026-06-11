<template>
   <div class="skeleton" aria-hidden="true">
      <div class="skeleton__media"></div>
      <div class="skeleton__body">
         <div class="skeleton__line skeleton__line--lg"></div>
         <div class="skeleton__line skeleton__line--sm"></div>
         <div class="skeleton__line"></div>
      </div>
   </div>
</template>

<style scoped lang="scss">
.skeleton {
   &__media {
      aspect-ratio: 1 / 1;
   }

   &__body {
      padding: 12px 4px 4px;
      display: flex;
      flex-direction: column;
      gap: 8px;
   }

   &__line {
      height: 12px;
      width: 100%;

      &--lg {
         height: 18px;
         width: 70%;
      }

      &--sm {
         width: 45%;
      }
   }

   &__media,
   &__line {
      background: linear-gradient(100deg, $color-surface-2 30%, var(--skeleton-hl) 50%, $color-surface-2 70%);
      background-size: 200% 100%;
      animation: shimmer 1.3s ease-in-out infinite;
   }
}

@keyframes shimmer {
   from {
      background-position: 200% 0;
   }
   to {
      background-position: -200% 0;
   }
}
</style>
