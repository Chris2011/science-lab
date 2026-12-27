import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import SlToggle from './SlToggle.vue';

const meta = {
  title: 'UI/SlToggle',
  component: SlToggle,
  args: { label: 'Show scale', modelValue: true },
  render: (args) => ({
    components: { SlToggle },
    setup: () => ({ args, on: ref(true) }),
    template: '<SlToggle v-bind="args" v-model="on" /><p class="mt-2 text-sm">Value: {{ on }}</p>',
  }),
} satisfies Meta<typeof SlToggle>;

export default meta;
export const Default: StoryObj<typeof meta> = {};
/** Off and not to be switched, e.g. when the device lacks what it needs (say why next to it). */
export const Disabled: StoryObj<typeof meta> = { args: { disabled: true } };
