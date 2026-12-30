<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import divisionDe from '@/division/de.json';
import divisionEn from '@/division/en.json';
import ParentLegend from '@/division/ParentLegend.vue';
import { registerTexts } from '@/shared/i18n/i18n';
import { seededRandom } from '@/shared/random';
import { SlButton, SlChoice } from '@/shared/ui';
import type { Level, TaskView } from '../exercises';
import ChromosomeIcon from './ChromosomeIcon.vue';
import { checkDivide, checkFault, makeDivide, OUTSIDE } from './divide';

const { level, seed } = defineProps<{ level: Level; seed: number }>();
registerTexts({ en: divisionEn, de: divisionDe });
const { t } = useI18n();
const task = makeDivide(level, seededRandom(seed));
const finding = task.mode === 'find';
const placed = ref(finding ? [...task.solution] : [...task.start]);
/** The piece in the hand. */
const held = ref<number>();
const pairs = Math.max(...task.pieces.map(({ pair }) => pair)) + 1;
const guess = reactive({ pair: '', step: '' as '' | 'first' | 'second' });

const inCell = (cell: number) => task.pieces.flatMap((_, i) => (placed.value[i] === cell ? [i] : []));
const cells = computed(() => Array.from({ length: task.cells }, (_, cell) => ({ cell, pieces: inCell(cell) })));
const waiting = computed(() => inCell(OUTSIDE));
function put(cell: number) {
  if (held.value !== undefined && !finding) {
    placed.value[held.value] = cell;
    // the next one that still lies outside is taken up at once
    held.value = waiting.value[0];
  }
}
function nameOf(i: number) {
  const { pair, parent } = task.pieces[i]!;
  return t('exercises.divide.piece', { number: pair + 1, parent: t(parent === 0 ? 'division.mother' : 'division.father') });
}
const pairOptions = computed(() =>
  Array.from({ length: pairs }, (_, pair) => ({ value: String(pair), label: t('exercises.divide.pair', { number: pair + 1 }) })),
);
const stepOptions = computed(() => (['first', 'second'] as const).map((value) => ({ value, label: t(`exercises.divide.step.${value}`) })));

defineExpose<TaskView>({
  check: () =>
    finding && task.fault
      ? guess.pair && guess.step
        ? checkFault(task.fault, { pair: Number(guess.pair), step: guess.step })
        : 'choose'
      : checkDivide(task, placed.value),
  reveal() {
    held.value = undefined;
    if (finding && task.fault) {
      Object.assign(guess, { pair: String(task.fault.pair), step: task.fault.step });
    } else {
      placed.value = [...task.solution];
    }
  },
});
</script>

<template>
  <div class="flex flex-col gap-5">
    <h2 class="text-2xl font-bold">{{ t(`exercises.divide.ask.${task.mode}`) }}</h2>
    <p v-if="task.mode === 'both' && task.fault" class="text-lg font-bold">
      {{ t(`exercises.divide.fault.${task.fault.step}`, { number: task.fault.pair + 1 }) }}
    </p>
    <div v-if="task.wanted.length > 0" class="flex flex-wrap items-center gap-3">
      <span>{{ t('exercises.divide.wanted') }}</span>
      <ul class="flex gap-3">
        <li v-for="{ pair, parent } in task.wanted" :key="pair" class="flex items-center gap-1">
          <ChromosomeIcon :pair="pair" :parent="parent" :whole="task.mode === 'first'" />
          <span class="sr-only">{{ t(parent === 0 ? 'division.mother' : 'division.father') }}</span
          >{{ pair + 1 }}
        </li>
      </ul>
    </div>
    <ParentLegend />
    <div v-if="!finding" class="flex flex-col gap-2">
      <p class="text-sm">{{ t('exercises.divide.how') }}</p>
      <div
        class="flex min-h-16 flex-wrap items-center gap-1 rounded-box border border-base-300 p-2"
        role="group"
        :aria-label="t('exercises.divide.waiting')"
        @dragover.prevent
        @drop.prevent="put(OUTSIDE)"
      >
        <SlButton
          v-for="i in waiting"
          :key="i"
          variant="bare"
          class="flex cursor-pointer items-center rounded-field px-2 py-1 hover:bg-base-200 aria-pressed:bg-base-300 aria-pressed:outline-2 aria-pressed:outline-primary"
          draggable="true"
          :aria-pressed="held === i"
          :aria-label="nameOf(i)"
          @click="held = i"
          @dragstart="held = i"
        >
          <ChromosomeIcon :pair="task.pieces[i]!.pair" :parent="task.pieces[i]!.parent" :whole="task.mode === 'first'" /><span
            class="text-xs"
            >{{ task.pieces[i]!.pair + 1 }}</span
          >
        </SlButton>
        <span v-if="waiting.length === 0" class="px-2 text-sm">{{ t('exercises.divide.none') }}</span>
      </div>
    </div>
    <div class="grid gap-4 sm:grid-cols-2" :class="{ 'lg:grid-cols-4': task.cells === 4 }">
      <div
        v-for="{ cell, pieces } in cells"
        :key="cell"
        data-theme="science-lab-dark"
        class="flex min-h-44 flex-col gap-2 rounded-box bg-biology p-3 text-neutral-content"
        role="group"
        :aria-label="t('exercises.divide.cell', { number: cell + 1 })"
        @dragover.prevent
        @drop.prevent="put(cell)"
      >
        <div class="flex items-center justify-between gap-2">
          <h3 class="font-bold">{{ t('exercises.divide.cell', { number: cell + 1 }) }}</h3>
          <SlButton v-if="!finding" size="sm" :disabled="held === undefined" @click="put(cell)">{{ t('exercises.divide.put') }}</SlButton>
        </div>
        <div class="flex flex-wrap gap-1">
          <template v-for="i in pieces" :key="i">
            <span v-if="finding" class="flex items-center px-1" role="img" :aria-label="nameOf(i)">
              <ChromosomeIcon :pair="task.pieces[i]!.pair" :parent="task.pieces[i]!.parent" /><span class="text-xs">{{
                task.pieces[i]!.pair + 1
              }}</span>
            </span>
            <SlButton
              v-else
              variant="bare"
              class="flex cursor-pointer items-center rounded-field px-2 py-1 hover:bg-neutral/30 aria-pressed:bg-neutral/60 aria-pressed:outline-2 aria-pressed:outline-glow"
              draggable="true"
              :aria-pressed="held === i"
              :aria-label="nameOf(i)"
              @click="held = i"
              @dragstart="held = i"
            >
              <ChromosomeIcon :pair="task.pieces[i]!.pair" :parent="task.pieces[i]!.parent" :whole="task.mode === 'first'" /><span
                class="text-xs"
                >{{ task.pieces[i]!.pair + 1 }}</span
              >
            </SlButton>
          </template>
        </div>
      </div>
    </div>
    <p v-if="task.cells === 4" class="text-sm">{{ t('exercises.divide.sides') }}</p>
    <div v-if="finding" class="flex flex-wrap gap-4">
      <SlChoice v-model="guess.pair" :label="t('exercises.divide.which')" :options="pairOptions" />
      <SlChoice v-model="guess.step" :label="t('exercises.divide.when')" :options="stepOptions" />
    </div>
  </div>
</template>
