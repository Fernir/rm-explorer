<script setup lang="ts">
import { RouterLink } from 'vue-router';
import StateMessage from '@/components/StateMessage.vue';
</script>

<template>
   <div class="container notfound">
      <StateMessage
         title="404 — портал ведёт в никуда"
         description="Такой страницы не существует ни в одном измерении."
      >
         <RouterLink class="btn btn--primary" :to="{ name: 'characters' }"> На главную </RouterLink>
      </StateMessage>
   </div>
</template>

<style scoped lang="scss">
.notfound {
   padding-top: 40px;
}
</style>
