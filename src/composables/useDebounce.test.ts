import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ref } from 'vue';
import { useDebounce } from './useDebounce';

describe('useDebounce', () => {
   beforeEach(() => vi.useFakeTimers());
   afterEach(() => vi.useRealTimers());

   it('возвращает начальное значение сразу', () => {
      const source = ref('a');
      const debounced = useDebounce(source, 300);
      expect(debounced.value).toBe('a');
   });

   it('обновляется только после задержки', async () => {
      const source = ref('a');
      const debounced = useDebounce(source, 300);

      source.value = 'b';
      await Promise.resolve(); // дать watch отработать
      expect(debounced.value).toBe('a');

      vi.advanceTimersByTime(299);
      expect(debounced.value).toBe('a');

      vi.advanceTimersByTime(1);
      expect(debounced.value).toBe('b');
   });

   it('сбрасывает таймер при частых изменениях (берёт последнее значение)', async () => {
      const source = ref('a');
      const debounced = useDebounce(source, 300);

      source.value = 'b';
      await Promise.resolve();
      vi.advanceTimersByTime(200);

      source.value = 'c';
      await Promise.resolve();
      vi.advanceTimersByTime(200);
      expect(debounced.value).toBe('a');

      vi.advanceTimersByTime(100);
      expect(debounced.value).toBe('c');
   });
});
