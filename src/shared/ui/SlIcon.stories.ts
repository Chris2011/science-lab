import type { Meta, StoryObj } from '@storybook/vue3-vite';
import SlIcon from './SlIcon.vue';

const meta = {
  title: 'UI/SlIcon',
  component: SlIcon,
  args: { name: 'check', size: 24 },
  render: (args) => ({ components: { SlIcon }, setup: () => ({ args }), template: '<SlIcon v-bind="args" />' }),
} satisfies Meta<typeof SlIcon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
