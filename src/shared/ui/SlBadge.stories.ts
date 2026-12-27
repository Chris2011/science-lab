import type { Meta, StoryObj } from '@storybook/vue3-vite';
import SlBadge from './SlBadge.vue';

const meta = {
  title: 'UI/SlBadge',
  component: SlBadge,
  argTypes: { tone: { control: 'select', options: ['neutral', 'success', 'error', 'primary'] } },
  args: { tone: 'neutral' },
  render: (args) => ({ components: { SlBadge }, setup: () => ({ args }), template: '<SlBadge v-bind="args">active</SlBadge>' }),
} satisfies Meta<typeof SlBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Neutral: Story = {};
export const Success: Story = { args: { tone: 'success' } };
export const Failure: Story = { args: { tone: 'error' } };
export const Primary: Story = { args: { tone: 'primary' } };
