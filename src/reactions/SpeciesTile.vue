<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import ChemicalFormula from '@/molecules/ChemicalFormula.vue';
import MoleculePicture from '@/molecules/MoleculePicture.vue';
import type { PlacedAtom } from '@/molecules/molecules';
import { SlIcon, SlIconButton } from '@/shared/ui';

/** One substance of a reaction: its pieces drawn as often as chosen, and plus/minus for the number. */
const MOST = 9;
const amount = defineModel<number>({ required: true });
const { formula, atoms } = defineProps<{ formula: string; atoms: PlacedAtom[] }>();
const { t } = useI18n();
</script>

<template>
  <div class="flex w-40 flex-col items-center gap-3">
    <div class="grid h-36 w-full grid-cols-3 content-center justify-items-center gap-1">
      <MoleculePicture v-for="i in amount" :key="i" :atoms="atoms" class="h-11 w-full" :class="{ 'col-span-3 h-24!': amount === 1 }" />
    </div>
    <div class="flex items-center gap-1" role="group" :aria-label="formula">
      <SlIconButton
        size="sm"
        :label="t('reactions.less', { formula })"
        :aria-disabled="amount <= 1"
        @click="amount = Math.max(1, amount - 1)"
      >
        <SlIcon name="minus" />
      </SlIconButton>
      <span class="min-w-16 text-center text-xl font-bold tabular-nums"
        >{{ amount }}&nbsp;<ChemicalFormula class="font-normal" :formula="formula"
      /></span>
      <SlIconButton
        size="sm"
        :label="t('reactions.more', { formula })"
        :aria-disabled="amount >= MOST"
        @click="amount = Math.min(MOST, amount + 1)"
      >
        <SlIcon name="plus" />
      </SlIconButton>
    </div>
  </div>
</template>
