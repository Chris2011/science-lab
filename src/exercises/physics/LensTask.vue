<script setup lang="ts">
import { computed, reactive, shallowRef } from 'vue';
import { useI18n } from 'vue-i18n';
import { seededRandom } from '@/shared/random';
import { SlChoice, SlRange } from '@/shared/ui';
import type { Level, TaskView } from '../exercises';
import BenchPicture from './BenchPicture.vue';
import { type Bench, benchOf, checkLens, type Knob, makeLens, pictureIn, RANGE } from './lens';

const { level, seed } = defineProps<{ level: Level; seed: number }>();
const { t, n } = useI18n();
const task = makeLens(level, seededRandom(seed));
const copy = (bench: Bench): Bench => ({ ...bench, ...(bench.second && { second: { ...bench.second } }) });
const bench = reactive(copy(task.start));
const has = (knob: Knob) => task.free.includes(knob);
const real = computed(() => benchOf(task, bench));

/** The first level shows the light at once, later it is switched on for checking. */
const checked = shallowRef<string>();
const now = computed(() => JSON.stringify(real.value));
const lit = computed(() => level === 1 || checked.value === now.value);
const size = computed(() => pictureIn(real.value)?.size);
const times = (value: number) =>
  t(`exercises.lens.${value > 0 ? 'upright' : 'turnedOver'}`, { size: n(Math.abs(value), { maximumSignificantDigits: 2 }) });
const cm = (value: number) => `${n(value)} cm`;

const kinds = computed(() => (['gather', 'scatter'] as const).map((value) => ({ value, label: t(`exercises.lens.${value}`) })));
const kind = computed({
  get: () => (bench.focal > 0 ? 'gather' : 'scatter'),
  set: (value) => (bench.focal = Math.abs(bench.focal) * (value === 'gather' ? 1 : -1)),
});
const strength = computed({ get: () => Math.abs(bench.focal), set: (value) => (bench.focal = Math.sign(bench.focal) * value) });
const objectRange = computed(() => (task.total ? ([RANGE.object[0], task.total - RANGE.object[0]] as const) : RANGE.object));
const fixed = computed(() => [
  ...(has('focal') ? [] : [{ id: 'focal', value: bench.focal }]),
  ...(bench.second ? [{ id: 'second', value: bench.second.focal }] : []),
  ...(has('object') ? [] : [{ id: 'object', value: bench.object }]),
  ...(task.total ? [{ id: 'total', value: task.total }] : []),
]);
const ask = computed(() =>
  t(`exercises.lens.ask.${level === 3 ? task.goal.than : level}`, { size: task.goal.size ? times(task.goal.size) : '' }),
);

defineExpose<TaskView>({
  check() {
    checked.value = now.value;
    return checkLens(task, bench);
  },
  reveal() {
    Object.assign(bench, copy(task.solution));
    checked.value = now.value;
  },
});
</script>

<template>
  <div class="flex flex-col gap-5">
    <h2 class="text-2xl font-bold">{{ ask }}</h2>
    <BenchPicture :bench="real" :screen="task.goal.screen" :rays="lit" :label="t('exercises.lens.scene')" />
    <div class="grid items-start gap-6 lg:grid-cols-2">
      <div class="flex flex-col gap-5">
        <template v-if="has('focal')">
          <SlChoice v-model="kind" :label="t('exercises.lens.kind')" :options="kinds" />
          <SlRange
            v-model="strength"
            :label="t('exercises.lens.focal')"
            :value-text="cm(strength)"
            :min="RANGE.focal[0]"
            :max="RANGE.focal[1]"
          />
        </template>
        <SlRange
          v-if="has('object')"
          v-model="bench.object"
          :label="t('exercises.lens.object')"
          :value-text="cm(bench.object)"
          :min="objectRange[0]"
          :max="objectRange[1]"
        />
        <SlRange
          v-if="has('gap') && bench.second"
          v-model="bench.second.gap"
          :label="t('exercises.lens.gap')"
          :value-text="cm(bench.second.gap)"
          :min="RANGE.gap[0]"
          :max="RANGE.gap[1]"
        />
        <SlRange
          v-if="has('screen')"
          v-model="bench.screen"
          :label="t('exercises.lens.screen')"
          :value-text="cm(bench.screen)"
          :min="RANGE.screen[0]"
          :max="RANGE.screen[1]"
        />
      </div>
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1">
        <template v-for="{ id, value } in fixed" :key="id">
          <dt>{{ t(`exercises.lens.${id}`) }}</dt>
          <dd class="text-right font-bold tabular-nums">{{ cm(value) }}</dd>
        </template>
        <dt>{{ t('exercises.lens.size') }}</dt>
        <dd class="text-right font-bold" aria-live="polite">{{ !lit ? t('exercises.lens.dark') : size ? times(size) : '–' }}</dd>
      </dl>
    </div>
  </div>
</template>
