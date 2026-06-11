import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, RouterLinkStub } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import CharacterCard from './CharacterCard.vue';
import { makeCharacter } from '@/test/fixtures';

const prefetch = vi.fn();
vi.mock('@/queries/useCharacters', () => ({
   usePrefetchCharacter: () => prefetch,
}));

function factory(character = makeCharacter()) {
   return mount(CharacterCard, {
      props: { character },
      global: {
         plugins: [createPinia()],
         stubs: { RouterLink: RouterLinkStub },
      },
   });
}

describe('CharacterCard', () => {
   beforeEach(() => {
      setActivePinia(createPinia());
      prefetch.mockClear();
   });

   it('рендерит имя, вид и локацию', () => {
      const wrapper = factory(makeCharacter({ name: 'Morty', species: 'Human', location: { name: 'Earth', url: '' } }));
      expect(wrapper.text()).toContain('Morty');
      expect(wrapper.text()).toContain('Human');
      expect(wrapper.text()).toContain('Earth');
   });

   it('ведёт на страницу персонажа', () => {
      const wrapper = factory(makeCharacter({ id: 42 }));
      const link = wrapper.findComponent(RouterLinkStub);
      expect(link.props('to')).toEqual({ name: 'character-detail', params: { id: 42 } });
   });

   it('делает префетч при наведении', async () => {
      const wrapper = factory(makeCharacter({ id: 5 }));
      await wrapper.findComponent(RouterLinkStub).trigger('mouseenter');
      expect(prefetch).toHaveBeenCalledWith(5);
   });

   it('содержит кнопку избранного', () => {
      const wrapper = factory();
      expect(wrapper.find('.fav').exists()).toBe(true);
   });
});
