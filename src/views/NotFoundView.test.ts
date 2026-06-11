import { describe, it, expect } from 'vitest';
import { mount, RouterLinkStub } from '@vue/test-utils';
import NotFoundView from './NotFoundView.vue';

describe('NotFoundView', () => {
   it('показывает сообщение 404 и ссылку на главную', () => {
      const wrapper = mount(NotFoundView, {
         global: { stubs: { RouterLink: RouterLinkStub } },
      });

      expect(wrapper.text()).toContain('404');
      const link = wrapper.findComponent(RouterLinkStub);
      expect(link.props('to')).toEqual({ name: 'characters' });
      expect(link.text()).toContain('На главную');
   });
});
