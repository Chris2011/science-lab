<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { SlBadge } from '@/shared/ui';
import { ROOM, type StateId, stateAt } from './browsing';
import type { Substance } from './substances';

/** What the substance is at room temperature. */
const { substance } = defineProps<{ substance: Substance }>();
const { t } = useI18n();
const state = computed(() => stateAt(substance, ROOM));
const TONES: Record<StateId, 'neutral' | 'primary' | 'success' | 'error'> = {
  solid: 'neutral',
  melting: 'primary',
  liquid: 'primary',
  boiling: 'success',
  gas: 'success',
  sublimating: 'success',
  decomposed: 'error',
};
</script>

<template>
  <SlBadge :tone="TONES[state]">{{ t(`substances.state.${state}`) }}</SlBadge>
</template>
