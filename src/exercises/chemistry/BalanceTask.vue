<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { elementOf } from '@/elements/elements';
import { registerElementNames } from '@/elements/elementTexts';
import ChemicalFormula from '@/molecules/ChemicalFormula.vue';
import { atomsIn, balanceOf, resultOf } from '@/reactions/reactions';
import { seededRandom } from '@/shared/random';
import { SlIcon, SlIconButton } from '@/shared/ui';
import { makeBalance, MOST } from './balance';
import type { Level, TaskView } from '../exercises';

const { level, seed } = defineProps<{ level: Level; seed: number }>();
const { t } = useI18n();
registerElementNames();
const task = makeBalance(level, seededRandom(seed));
const amounts = ref(task.solution.map(() => 1));
const sides = [
  { id: 'left', from: 0, species: task.left },
  { id: 'right', from: task.left.length, species: task.right },
];
const balance = computed(() => balanceOf(task, amounts.value));
/** From here on the atoms have to be counted without help. */
const COUNTED = 3;
/** Every atom of one molecule as a coloured dot. */
const dotsOf = (formula: string) =>
  Object.entries(atomsIn(formula)).flatMap(([symbol, count]) => Array.from({ length: count }, () => elementOf(symbol).color));

defineExpose<TaskView>({
  check: () => ({ open: 'open', multiple: 'multiple', smallest: 'right' })[resultOf(task, amounts.value)],
  reveal: () => (amounts.value = [...task.solution]),
});
</script>

<template>
  <div class="flex flex-col gap-5">
    <h2 class="text-2xl font-bold">{{ t('exercises.balance.ask') }}</h2>
    <div
      data-theme="science-lab-dark"
      class="flex flex-col items-center justify-center gap-4 rounded-box bg-chemistry p-5 text-neutral-content md:flex-row md:gap-8"
    >
      <template v-for="{ id, from, species } in sides" :key="id">
        <span v-if="id === 'right'" class="rotate-90 text-4xl md:rotate-0" role="img" :aria-label="t('exercises.balance.becomes')">→</span>
        <div class="flex flex-wrap items-center justify-center gap-4">
          <template v-for="({ formula }, i) in species" :key="formula">
            <span v-if="i > 0" class="text-3xl" aria-hidden="true">+</span>
            <div class="flex flex-col items-center gap-3" role="group" :aria-label="formula">
              <span class="flex min-h-9 max-w-36 flex-wrap content-end justify-center gap-0.5" aria-hidden="true">
                <span v-for="(color, k) in dotsOf(formula)" :key="k" class="size-3 rounded-full" :style="{ background: color }" />
              </span>
              <span class="flex items-center gap-1">
                <SlIconButton
                  size="sm"
                  :label="t('exercises.balance.less', { formula })"
                  :aria-disabled="amounts[from + i]! <= 1"
                  @click="amounts[from + i] = Math.max(1, amounts[from + i]! - 1)"
                >
                  <SlIcon name="minus" />
                </SlIconButton>
                <span class="min-w-14 text-center text-2xl font-bold tabular-nums">
                  {{ amounts[from + i] }}&nbsp;<ChemicalFormula class="font-normal" :formula="formula" />
                </span>
                <SlIconButton
                  size="sm"
                  :label="t('exercises.balance.more', { formula })"
                  :aria-disabled="amounts[from + i]! >= MOST"
                  @click="amounts[from + i] = Math.min(MOST, amounts[from + i]! + 1)"
                >
                  <SlIcon name="plus" />
                </SlIconButton>
              </span>
            </div>
          </template>
        </div>
      </template>
    </div>
    <table v-if="level <= COUNTED" class="w-full max-w-md text-left tabular-nums">
      <thead>
        <tr class="border-b border-base-300">
          <th class="py-1.5">{{ t('exercises.balance.atoms') }}</th>
          <th>{{ t('exercises.balance.before') }}</th>
          <th>{{ t('exercises.balance.after') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in balance" :key="row.symbol" class="border-b border-base-300">
          <th class="py-1.5 font-normal">{{ t(`element.name.${row.symbol}`) }}</th>
          <td>{{ row.left }}</td>
          <td :class="{ 'font-bold text-success': row.left === row.right }">{{ row.right }}</td>
        </tr>
      </tbody>
    </table>
    <p v-else>{{ t('exercises.balance.alone') }}</p>
  </div>
</template>
