<script setup lang="ts">
import { computed, ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{ src: string; alt: string; maxRetries?: number; priority?: boolean }>(),
  { maxRetries: 2, priority: false },
)

const attempt = ref(0)
const failed = ref(false)

// При повторных попытках добавляем cache-busting параметр: браузер кэширует
// неудачные ответы (429/таймауты) CDN, и обычный F5 их не обходит — а новый
// URL заставляет сделать свежий запрос.
const currentSrc = computed(() => {
  if (attempt.value === 0) return props.src
  const separator = props.src.includes('?') ? '&' : '?'
  return `${props.src}${separator}r=${attempt.value}`
})

function onError() {
  if (attempt.value < props.maxRetries) {
    attempt.value += 1
  } else {
    failed.value = true
  }
}

function onLoad() {
  failed.value = false
}

// Новый персонаж — сбрасываем счётчик попыток.
watch(
  () => props.src,
  () => {
    attempt.value = 0
    failed.value = false
  },
)
</script>

<template>
  <div class="char-image">
    <img
      v-if="!failed"
      :key="currentSrc"
      :src="currentSrc"
      :alt="alt"
      :loading="priority ? 'eager' : 'lazy'"
      :fetchpriority="priority ? 'high' : 'auto'"
      decoding="async"
      @error="onError"
      @load="onLoad"
    />
    <div v-else class="char-image__fallback" role="img" :aria-label="alt">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm1 11 4-5 3 4 2-2 4 5H5Z"
        />
        <circle cx="9" cy="9.5" r="1.6" />
      </svg>
    </div>
  </div>
</template>

<style scoped lang="scss">
.char-image {
  display: block;
  position: relative;
  width: 100%;
  // Квадрат задаётся самим компонентом (по ширине), а не родителем —
  // так блок и картинка всегда одного размера независимо от загрузки.
  aspect-ratio: 1 / 1;

  img,
  &__fallback {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }

  img {
    object-fit: cover;
    transition: transform 0.3s ease;
  }

  &__fallback {
    display: flex;
    align-items: center;
    justify-content: center;
    background: $color-surface-2;
    color: $color-text-muted;

    svg {
      width: 38%;
      max-width: 96px;
      height: auto;
      fill: currentColor;
      opacity: 0.5;
    }
  }
}
</style>
