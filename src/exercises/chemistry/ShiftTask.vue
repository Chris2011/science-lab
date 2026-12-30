<script setup lang="ts">
import { computed, reactive, shallowRef } from 'vue';
import { useI18n } from 'vue-i18n';
import equilibriumDe from '@/equilibrium/de.json';
import equilibriumEn from '@/equilibrium/en.json';
import { ratioOf } from '@/equilibrium/flask';
import { registerTexts } from '@/shared/i18n/i18n';
import { seededRandom } from '@/shared/random';
import { SlRange } from '@/shared/ui';
import type { Level, TaskView } from '../exercises';
import FlaskPicture from './FlaskPicture.vue';
import { balanceOf, checkShift, conditionsOf, type Filling, type Knob, makeShift, RANGE } from './shift';

const { level, seed } = defineProps<{ level: Level; seed: number }>();
registerTexts({ en: equilibriumEn, de: equilibriumDe });
const { t, n } = useI18n();
const task = makeShift(level, seededRandom(seed));
const filling = reactive({ ...task.start });

/** The first level is always in balance, later that takes a check. */
const live = level === 1;
const settled = shallowRef(balanceOf(task.before));
const counts = computed(() => (live ? balanceOf(filling) : settled.value));
const settle = () => (settled.value = balanceOf(filling));

const celsius = (value: number) => `${n(value)} °C`;
const TEXTS: Record<Knob, { label: string; text: (value: number) => string; step: number }> = {
  celsius: { label: 'equilibrium.temperature', text: celsius, step: 1 },
  room: { label: 'equilibrium.volume', text: (value) => n(value / 100, { style: 'percent' }), step: 1 },
  halves: { label: 'exercises.shift.halves', text: (value) => n(value), step: 2 },
};
const fixed = (Object.keys(TEXTS) as Knob[]).filter((knob) => !task.free.includes(knob));
const ratio = computed(() => ratioOf(conditionsOf(filling)));
const ask = computed(() =>
  t(`exercises.shift.ask.${level}`, {
    pairs: n(task.goal.pairs),
    singles: n(task.goal.singles),
    from: celsius(task.before.celsius),
    to: celsius(filling.celsius),
  }),
);

defineExpose<TaskView>({
  check() {
    settle();
    return checkShift(task, filling);
  },
  reveal() {
    Object.assign(filling, task.solution satisfies Filling);
    settle();
  },
});
</script>

<template>
  <div class="flex flex-col gap-5">
    <h2 class="text-2xl font-bold">{{ ask }}</h2>
    <div class="grid items-start gap-6 lg:grid-cols-2">
      <div class="flex flex-col gap-2">
        <FlaskPicture :counts="counts" :room="filling.room / 100" :label="t('exercises.shift.scene')" />
        <p class="text-sm">{{ t(`exercises.shift.${live ? 'live' : 'last'}`) }}</p>
        <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-lg" aria-live="polite">
          <template v-for="id in ['singles', 'pairs'] as const" :key="id">
            <dt>{{ t(`equilibrium.${id}`) }}</dt>
            <dd class="text-right font-bold tabular-nums">{{ n(counts[id]) }}</dd>
          </template>
        </dl>
      </div>
      <div class="flex flex-col gap-5">
        <SlRange
          v-for="knob in task.free"
          :key="knob"
          v-model="filling[knob]"
          :label="t(TEXTS[knob].label)"
          :value-text="TEXTS[knob].text(filling[knob])"
          :min="RANGE[knob][0]"
          :max="RANGE[knob][1]"
          :step="TEXTS[knob].step"
        />
        <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1">
          <template v-for="knob in fixed" :key="knob">
            <dt>{{ t(knob === 'halves' ? 'exercises.shift.filled' : TEXTS[knob].label) }}</dt>
            <dd class="text-right font-bold tabular-nums">{{ TEXTS[knob].text(filling[knob]) }}</dd>
          </template>
          <template v-if="!live">
            <dt>{{ t('exercises.shift.ratio') }}</dt>
            <dd class="text-right font-bold tabular-nums">{{ n(ratio, { maximumSignificantDigits: 3 }) }}</dd>
          </template>
        </dl>
      </div>
    </div>
  </div>
</template>
