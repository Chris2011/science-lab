<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import ChemicalFormula from '@/molecules/ChemicalFormula.vue';
import { SlButton } from '@/shared/ui';
import type { Reagent } from './reagents';

/**
 * One bottle on the shelf. It is a button, so it works from the keyboard as well as by dragging:
 * clicking picks it up and clicking a slot puts it down. `reacts` marks the ones that react with
 * what already lies on the bench, so the next step is never a blind guess.
 */
const { reagent, held = false, reacts = false } = defineProps<{ reagent: Reagent; held?: boolean; reacts?: boolean }>();
const { t } = useI18n();
</script>

<template>
  <SlButton
    variant="bare"
    :draggable="true"
    class="flex w-full items-center gap-2 rounded-box border p-2 text-left transition hover:border-primary focus-visible:border-primary"
    :class="held ? 'border-primary bg-primary/10' : reacts ? 'border-success' : 'border-base-300'"
    :aria-pressed="held"
    @dragstart="(event: DragEvent) => event.dataTransfer?.setData('text/plain', reagent.id)"
  >
    <span class="size-6 shrink-0 rounded-full border border-base-content/20" :style="{ background: reagent.tint }" aria-hidden="true" />
    <span class="flex min-w-0 flex-col">
      <span class="truncate font-medium">{{ t(`reagent.${reagent.id}.name`) }}</span>
      <span class="text-xs opacity-70"><ChemicalFormula :formula="reagent.formula" /></span>
    </span>
    <span v-if="reacts" class="ml-auto text-xs font-bold text-success">{{ t('mixing.reacts') }}</span>
  </SlButton>
</template>
