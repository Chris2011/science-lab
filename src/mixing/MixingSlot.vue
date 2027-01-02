<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import ChemicalFormula from '@/molecules/ChemicalFormula.vue';
import { SlButton, SlIcon, SlIconButton } from '@/shared/ui';
import { reagentOf } from './reagents';

/**
 * One of the two places on the bench. Empty it is a button that takes what is in the hand, so the
 * bench can be filled without a mouse; full it shows what is in it and a button to take it out again.
 */
const { id, position } = defineProps<{ id?: string; position: 1 | 2 }>();
const emit = defineEmits<{ drop: [reagent: string]; clear: [] }>();
const { t } = useI18n();

function dropped(event: DragEvent) {
  const dragged = event.dataTransfer?.getData('text/plain');
  if (dragged && reagentOf(dragged)) {
    emit('drop', dragged);
  }
}
</script>

<template>
  <div
    class="flex min-h-28 flex-1 items-center justify-center rounded-box border-2 border-dashed p-3"
    :class="id ? 'border-primary bg-primary/5' : 'border-base-300'"
    @dragover.prevent
    @drop.prevent="dropped"
  >
    <SlButton v-if="!id" variant="bare" class="flex flex-col items-center gap-1 text-center opacity-70" @click="emit('drop', '')">
      <span class="text-3xl" aria-hidden="true">+</span>
      <span class="text-sm">{{ t('mixing.slot', { position }) }}</span>
    </SlButton>
    <div v-else class="flex items-center gap-3">
      <span
        class="size-10 shrink-0 rounded-full border border-base-content/20"
        :style="{ background: reagentOf(id)?.tint }"
        aria-hidden="true"
      />
      <span class="flex flex-col">
        <span class="font-bold">{{ t(`reagent.${id}.name`) }}</span>
        <span class="text-sm opacity-70"><ChemicalFormula :formula="reagentOf(id)?.formula ?? ''" /></span>
      </span>
      <SlIconButton :label="t('mixing.takeOut', { name: t(`reagent.${id}.name`) })" size="sm" @click="emit('clear')">
        <SlIcon name="close" />
      </SlIconButton>
    </div>
  </div>
</template>
