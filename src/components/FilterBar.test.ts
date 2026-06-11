import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import FilterBar from './FilterBar.vue';
import { GENDER_FILTER_OPTIONS, STATUS_FILTER_OPTIONS } from '@/constants/character';

function factory(props: Record<string, unknown> = {}) {
   return mount(FilterBar, {
      props: {
         name: '',
         status: '',
         gender: '',
         species: '',
         speciesOptions: ['Human', 'Alien'],
         ...props,
      },
   });
}

describe('FilterBar', () => {
   it('эмитит update:name при вводе', async () => {
      const wrapper = factory();
      await wrapper.find('#f-name').setValue('rick');
      expect(wrapper.emitted('update:name')?.at(-1)).toEqual(['rick']);
   });

   it('эмитит update:status при выборе', async () => {
      const wrapper = factory();
      await wrapper.find('#f-status').setValue('Alive');
      expect(wrapper.emitted('update:status')?.at(-1)).toEqual(['Alive']);
   });

   it('рендерит опции статуса и пола из общих констант', () => {
      const wrapper = factory();
      const labels = (id: string) =>
         wrapper
            .find(id)
            .findAll('option')
            .map((o) => o.text());
      expect(labels('#f-status')).toEqual(STATUS_FILTER_OPTIONS.map((o) => o.label));
      expect(labels('#f-gender')).toEqual(GENDER_FILTER_OPTIONS.map((o) => o.label));
   });

   it('рендерит переданные виды + опцию по умолчанию', () => {
      const wrapper = factory();
      const options = wrapper
         .find('#f-species')
         .findAll('option')
         .map((o) => o.text());
      expect(options).toEqual(['Любой вид', 'Human', 'Alien']);
   });

   it('показывает состояние загрузки видов и блокирует селект', () => {
      const wrapper = factory({ speciesOptions: [], speciesLoading: true });
      const select = wrapper.find('#f-species');
      expect(select.attributes('disabled')).toBeDefined();
      expect(wrapper.text()).toContain('Загрузка видов');
   });

   it('кнопка сброса заблокирована без активных фильтров', () => {
      const wrapper = factory();
      expect(wrapper.find('.filters__reset').attributes('disabled')).toBeDefined();
   });

   it('кнопка сброса активна и эмитит reset', async () => {
      const wrapper = factory({ name: 'rick' });
      const reset = wrapper.find('.filters__reset');
      expect(reset.attributes('disabled')).toBeUndefined();
      await reset.trigger('click');
      expect(wrapper.emitted('reset')).toHaveLength(1);
   });
});
