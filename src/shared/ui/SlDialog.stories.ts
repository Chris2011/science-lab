import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import SlButton from './SlButton.vue';
import SlDialog from './SlDialog.vue';

const meta = {
  title: 'UI/SlDialog',
  component: SlDialog,
  args: { label: 'Command palette', closeLabel: 'Close', open: false },
  render: (args) => ({
    components: { SlDialog, SlButton },
    setup: () => ({ args, open: ref(false) }),
    template: `<SlButton variant="primary" @click="open = true">Open dialog</SlButton>
      <SlDialog v-bind="args" v-model:open="open"><p class="p-6">Escape or a click outside closes it.</p></SlDialog>`,
  }),
} satisfies Meta<typeof SlDialog>;

export default meta;
export const Default: StoryObj<typeof meta> = {};
