import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import CharacterImage from './CharacterImage.vue';

const SRC = 'https://example.test/rick.jpeg';

describe('CharacterImage', () => {
   it('показывает картинку с исходным src', () => {
      const wrapper = mount(CharacterImage, { props: { src: SRC, alt: 'Rick' } });
      const img = wrapper.find('img');
      expect(img.exists()).toBe(true);
      expect(img.attributes('src')).toBe(SRC);
      expect(img.attributes('alt')).toBe('Rick');
   });

   it('при ошибке повторяет загрузку с cache-busting параметром', async () => {
      const wrapper = mount(CharacterImage, { props: { src: SRC, alt: 'Rick', maxRetries: 2 } });

      await wrapper.find('img').trigger('error');
      await nextTick();
      expect(wrapper.find('img').attributes('src')).toBe(`${SRC}?r=1`);

      await wrapper.find('img').trigger('error');
      await nextTick();
      expect(wrapper.find('img').attributes('src')).toBe(`${SRC}?r=2`);
   });

   it('добавляет параметр через & если в src уже есть query', async () => {
      const src = 'https://example.test/img?size=300';
      const wrapper = mount(CharacterImage, { props: { src, alt: 'Rick', maxRetries: 1 } });
      await wrapper.find('img').trigger('error');
      await nextTick();
      expect(wrapper.find('img').attributes('src')).toBe(`${src}&r=1`);
   });

   it('после исчерпания попыток показывает фолбэк вместо битой картинки', async () => {
      const wrapper = mount(CharacterImage, { props: { src: SRC, alt: 'Rick', maxRetries: 1 } });

      await wrapper.find('img').trigger('error'); // attempt → 1 (retry)
      await nextTick();
      await wrapper.find('img').trigger('error'); // исчерпано → фолбэк
      await nextTick();

      expect(wrapper.find('img').exists()).toBe(false);
      const fallback = wrapper.find('.char-image__fallback');
      expect(fallback.exists()).toBe(true);
      expect(fallback.attributes('aria-label')).toBe('Rick');
   });

   it('успешная загрузка не показывает фолбэк', async () => {
      const wrapper = mount(CharacterImage, { props: { src: SRC, alt: 'Rick' } });
      await wrapper.find('img').trigger('load');
      await nextTick();
      expect(wrapper.find('img').exists()).toBe(true);
      expect(wrapper.find('.char-image__fallback').exists()).toBe(false);
   });

   it('сбрасывает попытки при смене src', async () => {
      const wrapper = mount(CharacterImage, { props: { src: SRC, alt: 'Rick', maxRetries: 2 } });
      await wrapper.find('img').trigger('error');
      await nextTick();
      expect(wrapper.find('img').attributes('src')).toBe(`${SRC}?r=1`);

      await wrapper.setProps({ src: 'https://example.test/morty.jpeg' });
      await nextTick();
      expect(wrapper.find('img').attributes('src')).toBe('https://example.test/morty.jpeg');
   });
});
