import { ref, watch, type Ref } from 'vue';

/** Возвращает реф, который повторяет source с задержкой delay мс. */
export function useDebounce<T>(source: Ref<T>, delay = 350): Ref<T> {
   const debounced = ref(source.value) as Ref<T>;
   let timeout: ReturnType<typeof setTimeout>;

   watch(source, (value) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
         debounced.value = value;
      }, delay);
   });

   return debounced;
}
