import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import SlAlphabet from './SlAlphabet.vue';

const LETTERS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];

const meta = {
  title: 'UI/SlAlphabet',
  component: SlAlphabet,
  render: () => ({
    components: { SlAlphabet },
    setup: () => ({
      value: ref('all'),
      letters: LETTERS,
      // only these lead anywhere, so the rest cannot be picked
      available: new Set('ABCEGHIKMNOPSTWZ'),
    }),
    template: '<SlAlphabet v-model="value" :letters="letters" :available="available" label="Filter by first letter" all-label="All" />',
  }),
} satisfies Meta; // Meta<typeof X> would ask for args the render function already gives

export default meta;
export const Default: StoryObj = {};
