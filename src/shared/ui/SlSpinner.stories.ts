import type { Meta, StoryObj } from '@storybook/vue3-vite';
import SlSpinner from './SlSpinner.vue';

const meta = {
  title: 'UI/SlSpinner',
  component: SlSpinner,
  argTypes: { size: { control: 'select', options: ['sm', 'md', 'lg'] } },
  args: { size: 'md', label: 'Loading' },
  render: (args) => ({ components: { SlSpinner }, setup: () => ({ args }), template: '<SlSpinner v-bind="args" />' }),
} satisfies Meta<typeof SlSpinner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Medium: Story = {};
export const Small: Story = { args: { size: 'sm' } };
export const Large: Story = { args: { size: 'lg' } };
