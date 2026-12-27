import type { Meta, StoryObj } from '@storybook/vue3-vite';
import SlEmpty from './SlEmpty.vue';

const meta = {
  title: 'UI/SlEmpty',
  component: SlEmpty,
  args: { icon: 'inbox', title: 'All caught up', text: 'Nothing new in your inbox.' },
  render: (args) => ({ components: { SlEmpty }, setup: () => ({ args }), template: '<SlEmpty v-bind="args" />' }),
} satisfies Meta<typeof SlEmpty>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
