import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import StateMessage from './StateMessage.vue';

describe('StateMessage', () => {
   it('рендерит заголовок и описание, по умолчанию tone=info', () => {
      const wrapper = mount(StateMessage, {
         props: { title: 'Ничего нет', description: 'Описание' },
      });
      expect(wrapper.text()).toContain('Ничего нет');
      expect(wrapper.text()).toContain('Описание');
      expect(wrapper.classes()).toContain('state--info');
   });

   it('tone=error добавляет соответствующий класс', () => {
      const wrapper = mount(StateMessage, { props: { title: 'Ошибка', tone: 'error' } });
      expect(wrapper.classes()).toContain('state--error');
   });

   it('рендерит контент слота в actions', () => {
      const wrapper = mount(StateMessage, {
         props: { title: 'T' },
         slots: { default: '<button>Повторить</button>' },
      });
      expect(wrapper.find('.state__actions button').text()).toBe('Повторить');
   });
});
