<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import type { Codon } from '@/dna/dna';
import { KIND_COLORS, kindOf, SHORT } from './gene';

/** Codons with their amino acids. `normal`: the chain to compare with; what differs from it gets a frame. */
const { codons, normal } = defineProps<{ codons: Codon[]; normal?: Codon[] }>();
const { t } = useI18n();
const differs = (i: number) => normal !== undefined && normal[i]?.amino !== codons[i]!.amino;
</script>

<template>
  <ol class="flex flex-wrap gap-1.5">
    <li
      v-for="({ letters, amino }, i) in codons"
      :key="i"
      class="flex min-w-13 flex-col items-center rounded-field border-2 px-1.5 py-1"
      :class="differs(i) ? 'border-warning' : 'border-base-300'"
      :title="amino === '*' ? t('dna.stop') : t(`dna.amino.${amino}`)"
    >
      <span class="text-xs tracking-wider">{{ letters }}</span>
      <span class="font-semibold">{{ amino === '*' ? t('dna.stop') : SHORT[amino] }}</span>
      <span v-if="amino !== '*'" class="mt-0.5 h-1 w-full rounded-full" :style="{ background: KIND_COLORS[kindOf(amino)] }" />
      <span v-if="differs(i)" class="sr-only">{{ t('protein.differs') }}</span>
    </li>
  </ol>
</template>
