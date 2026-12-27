import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref, type ConcreteComponent } from 'vue';
import SlChoice from './SlChoice.vue';

const meta = {
  title: 'UI/SlChoice',
  component: SlChoice as unknown as ConcreteComponent,
  render: () => ({
    components: { SlChoice },
    setup: () => ({
      value: ref('school'),
      options: [
        { value: 'simple', label: 'Simple' },
        { value: 'school', label: 'School' },
        { value: 'advanced', label: 'Advanced' },
      ],
    }),
    template: '<SlChoice v-model="value" label="Level" :options="options" />',
  }),
} satisfies Meta; // Meta<typeof X> cannot take a generic component

export default meta;
export const Default: StoryObj = {};
