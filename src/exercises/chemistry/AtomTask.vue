<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { ELECTRON_COLOR, NEUTRON_COLOR, PROTON_COLOR } from '@/elements/atomModel';
import { elementOf, ELEMENTS } from '@/elements/elements';
import { registerElementNames } from '@/elements/elementTexts';
import { boxesOf, LADDER } from '@/orbitals/orbitals';
import { seededRandom } from '@/shared/random';
import { SlIcon, SlIconButton, SlRange } from '@/shared/ui';
import type { Level, TaskView } from '../exercises';
import { chargeText, checkOrbitals, checkParts, makeAtom, MOST, type Parts, ROOM } from './atom';
import AtomPicture from './AtomPicture.vue';

const { level, seed } = defineProps<{ level: Level; seed: number }>();
registerElementNames();
const { t } = useI18n();
const task = makeAtom(level, seededRandom(seed));
const parts = reactive<Parts>({ protons: 1, neutrons: 0, electrons: 0 });
const counts = ref(LADDER.map(() => 0));

const name = `${task.symbol}${chargeText(task.charge)}`;
const PARTS = [
  { id: 'protons', color: PROTON_COLOR },
  { id: 'neutrons', color: NEUTRON_COLOR },
  { id: 'electrons', color: ELECTRON_COLOR },
] as const;
/** On the first level the name of what has been built can be read. */
const built = computed(() => t(`element.name.${ELEMENTS[parts.protons - 1]!.symbol}`));
const charge = computed(() => parts.protons - parts.electrons);
const ARROWS = ['', '↑', '↑↓'] as const;
/** Highest energy on top. */
const rows = computed(() =>
  LADDER.map(({ shell, type }, i) => ({
    i,
    id: `${shell}${type}`,
    count: counts.value[i]!,
    boxes: boxesOf({ type, count: counts.value[i]! }),
  })).toReversed(),
);
const change = (i: number, by: number) => (counts.value[i] = Math.min(ROOM[i]!, Math.max(0, counts.value[i]! + by)));

defineExpose<TaskView>({
  check: () => (task.mode === 'parts' ? checkParts(task.solution, parts) : checkOrbitals(task.solution, counts.value)),
  reveal() {
    if (task.mode === 'parts') {
      Object.assign(parts, task.solution);
    } else {
      counts.value = [...task.solution];
    }
  },
});
</script>

<template>
  <div class="flex flex-col gap-5">
    <h2 class="text-2xl font-bold">
      {{ t(`exercises.atom.ask.${task.mode}`) }}
      <span v-if="task.mode === 'parts'" class="whitespace-nowrap"
        ><sup>{{ task.mass }}</sup
        >{{ name }}</span
      >
      <span v-else>{{ name }}</span>
      ({{ t(`element.name.${task.symbol}`) }})
    </h2>
    <p>{{ t('exercises.atom.number', { number: elementOf(task.symbol).number }) }}</p>
    <div v-if="task.mode === 'parts'" class="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
      <AtomPicture :parts="parts" :label="t('exercises.atom.scene', { ...parts })" />
      <div class="flex flex-col gap-5">
        <div v-for="{ id, color } in PARTS" :key="id" class="flex items-end gap-3">
          <span class="mb-1 size-4 shrink-0 rounded-full border border-base-content/40" :style="{ background: color }" />
          <SlRange v-model="parts[id]" :label="t(`exercises.atom.${id}`)" :min="id === 'protons' ? 1 : 0" :max="MOST[id]" />
        </div>
        <p v-if="level === 1" aria-live="polite">
          {{ t('exercises.atom.built', { name: built, mass: parts.protons + parts.neutrons, charge: charge > 0 ? `+${charge}` : charge }) }}
        </p>
      </div>
    </div>
    <div
      v-else
      data-theme="science-lab-dark"
      class="flex max-w-2xl flex-col gap-3 rounded-box bg-chemistry p-4 text-neutral-content sm:p-6"
    >
      <p class="text-sm">{{ t('exercises.atom.energy') }}</p>
      <ol class="flex flex-col gap-2">
        <li v-for="{ i, id, count, boxes } in rows" :key="id" class="flex items-center gap-1 sm:gap-3">
          <span class="w-7 shrink-0 font-bold">{{ id }}</span>
          <SlIconButton size="sm" :label="t('exercises.atom.less', { name: id })" :aria-disabled="count === 0" @click="change(i, -1)">
            <SlIcon name="minus" />
          </SlIconButton>
          <SlIconButton size="sm" :label="t('exercises.atom.more', { name: id })" :aria-disabled="count === ROOM[i]" @click="change(i, 1)">
            <SlIcon name="plus" />
          </SlIconButton>
          <span class="flex gap-1" role="img" :aria-label="t('exercises.atom.inside', { count, name: id })">
            <span
              v-for="(electrons, k) in boxes"
              :key="k"
              class="grid size-8 place-items-center rounded-field border border-neutral-content/60 font-bold sm:size-10"
              :class="{ 'bg-neutral/40': electrons > 0 }"
            >
              {{ ARROWS[electrons] }}
            </span>
          </span>
        </li>
      </ol>
      <p aria-live="polite">{{ t('exercises.atom.sum', { count: counts.reduce((sum, one) => sum + one, 0) }) }}</p>
    </div>
  </div>
</template>
