import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import PaginationBar from './PaginationBar.vue';

describe('PaginationBar', () => {
   it('не рендерится при одной странице', () => {
      const wrapper = mount(PaginationBar, { props: { page: 1, totalPages: 1 } });
      expect(wrapper.find('nav').exists()).toBe(false);
   });

   it('показывает все страницы, когда их немного', () => {
      const wrapper = mount(PaginationBar, { props: { page: 2, totalPages: 5 } });
      const pages = wrapper.findAll('.pagination__page').map((b) => b.text());
      expect(pages).toEqual(['1', '2', '3', '4', '5']);
   });

   it('сворачивает большие диапазоны через многоточие', () => {
      const wrapper = mount(PaginationBar, { props: { page: 10, totalPages: 20 } });
      const pages = wrapper.findAll('.pagination__page').map((b) => b.text());
      expect(pages[0]).toBe('1');
      expect(pages.at(-1)).toBe('20');
      expect(wrapper.findAll('.pagination__ellipsis').length).toBeGreaterThan(0);
   });

   it('помечает текущую страницу', () => {
      const wrapper = mount(PaginationBar, { props: { page: 3, totalPages: 5 } });
      const current = wrapper.find('.pagination__page.is-current');
      expect(current.text()).toBe('3');
   });

   it('кнопка «Назад» заблокирована на первой странице', () => {
      const wrapper = mount(PaginationBar, { props: { page: 1, totalPages: 5 } });
      const prev = wrapper.findAll('button.btn')[0];
      expect(prev.attributes('disabled')).toBeDefined();
   });

   it('кнопка «Вперёд» заблокирована на последней странице', () => {
      const wrapper = mount(PaginationBar, { props: { page: 5, totalPages: 5 } });
      const next = wrapper.findAll('button.btn').at(-1);
      expect(next?.attributes('disabled')).toBeDefined();
   });

   it('эмитит update:page при клике по номеру', async () => {
      const wrapper = mount(PaginationBar, { props: { page: 1, totalPages: 5 } });
      await wrapper.findAll('.pagination__page')[2].trigger('click');
      expect(wrapper.emitted('update:page')?.[0]).toEqual([3]);
   });

   it('эмитит следующую страницу по кнопке «Вперёд»', async () => {
      const wrapper = mount(PaginationBar, { props: { page: 2, totalPages: 5 } });
      await wrapper.findAll('button.btn').at(-1)!.trigger('click');
      expect(wrapper.emitted('update:page')?.[0]).toEqual([3]);
   });

   it('не эмитит при клике по текущей странице', async () => {
      const wrapper = mount(PaginationBar, { props: { page: 3, totalPages: 5 } });
      await wrapper.find('.pagination__page.is-current').trigger('click');
      expect(wrapper.emitted('update:page')).toBeUndefined();
   });
});
