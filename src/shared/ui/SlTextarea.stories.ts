import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import SlTextarea from './SlTextarea.vue';

const meta = {
  title: 'UI/SlTextarea',
  component: SlTextarea,
  args: { rows: 2, modelValue: '' },
  render: (args) => ({
    components: { SlTextarea },
    setup: () => ({ args, text: ref('') }),
    template: '<SlTextarea v-bind="args" v-model="text" placeholder="Ask something…" aria-label="Message" />',
  }),
} satisfies Meta<typeof SlTextarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** Taller, for longer texts. */
export const Tall: Story = { args: { rows: 5 } };
