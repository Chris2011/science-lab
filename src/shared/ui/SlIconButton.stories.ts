import type { Meta, StoryObj } from '@storybook/vue3-vite';
import SlIconButton from './SlIconButton.vue';

const meta = {
  title: 'UI/SlIconButton',
  component: SlIconButton,
  argTypes: { size: { control: 'select', options: ['xs', 'sm', 'md'] } },
  args: { label: 'Settings', size: 'md' },
  render: (args) => ({ components: { SlIconButton }, setup: () => ({ args }), template: '<SlIconButton v-bind="args">⚙️</SlIconButton>' }),
} satisfies Meta<typeof SlIconButton>;

export default meta;
export const Default: StoryObj<typeof meta> = {};
