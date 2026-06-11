<script setup lang="ts">
import { RouterView } from 'vue-router';
import AppHeader from '@/components/AppHeader.vue';
</script>

<template>
   <AppHeader />

   <main class="main">
      <RouterView v-slot="{ Component }">
         <transition name="fade" mode="out-in">
            <component :is="Component" />
         </transition>
      </RouterView>
   </main>
</template>

<style scoped lang="scss">
.main {
   flex: 1;
   padding: 28px 0 48px;
}

.fade-enter-active,
.fade-leave-active {
   transition: opacity 0.18s ease;
}

.fade-enter-from,
.fade-leave-to {
   opacity: 0;
}
</style>
