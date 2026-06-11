import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import StatusBadge from './StatusBadge.vue';
import { CHARACTER_STATUSES, STATUS_LABELS } from '@/constants/character';

describe('StatusBadge', () => {
   it.each(CHARACTER_STATUSES)('status=%s → подпись и класс', (status) => {
      const wrapper = mount(StatusBadge, { props: { status } });
      expect(wrapper.text()).toContain(STATUS_LABELS[status]);
      expect(wrapper.classes()).toContain(`status--${status.toLowerCase()}`);
   });
});
