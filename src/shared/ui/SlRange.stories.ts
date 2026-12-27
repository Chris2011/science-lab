import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import SlRange from './SlRange.vue';

const meta = {
  title: 'UI/SlRange',
  component: SlRange,
  args: { label: 'Temperature', modelValue: 20, min: -50, max: 150 },
  render: (args) => ({
    components: { SlRange },
    setup: () => ({ args, value: ref(20) }),
    template: '<SlRange v-bind="args" v-model="value" :value-text="`${value} °C`" />',
  }),
} satisfies Meta<typeof SlRange>;

export default meta;
export const Default: StoryObj<typeof meta> = {};
