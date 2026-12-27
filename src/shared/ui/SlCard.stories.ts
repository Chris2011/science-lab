import type { Meta, StoryObj } from '@storybook/vue3-vite';
import SlCard from './SlCard.vue';

const meta = {
  title: 'UI/SlCard',
  component: SlCard,
  argTypes: { as: { control: 'select', options: ['div', 'li', 'section', 'article'] } },
  args: { as: 'div' },
  render: (args) => ({
    components: { SlCard },
    setup: () => ({ args }),
    template: '<SlCard v-bind="args"><p class="p-4">Card content</p></SlCard>',
  }),
} satisfies Meta<typeof SlCard>;

export default meta;
export const Default: StoryObj<typeof meta> = {};
