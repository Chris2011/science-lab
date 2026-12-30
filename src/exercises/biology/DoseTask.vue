<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue';
import { useI18n } from 'vue-i18n';
import hormonesDe from '@/hormones/de.json';
import hormonesEn from '@/hormones/en.json';
import { LIMITS } from '@/hormones/sugar';
import { registerTexts } from '@/shared/i18n/i18n';
import { seededRandom } from '@/shared/random';
import { SlRange } from '@/shared/ui';
import type { Level, TaskView } from '../exercises';
import { checkDose, courseOf, JUDGED, makeDose, RANGE, WATCH } from './dose';
import SugarCourse from './SugarCourse.vue';

const { level, seed } = defineProps<{ level: Level; seed: number }>();
registerTexts({ en: hormonesEn, de: hormonesDe });
const { t, n } = useI18n();
const task = makeDose(level, seededRandom(seed));
const units = ref(task.start);

/** The course is only shown once it has been checked, otherwise the answer could be read off. */
const shown = shallowRef<number>();
const course = computed(() => (shown.value === undefined ? null : courseOf(task, shown.value)));
const ask = computed(() =>
  t(`exercises.dose.ask.${task.plan.mode}`, {
    body: t(`hormones.body.${task.body}`),
    delay:
      task.plan.mode === 'rest'
        ? ''
        : t(`exercises.dose.when.${Math.sign(task.plan.delay) + 1}`, { minutes: n(Math.abs(task.plan.delay)) }),
  }),
);

defineExpose<TaskView>({
  check() {
    shown.value = units.value;
    return checkDose(task, units.value);
  },
  reveal() {
    units.value = task.solution;
    shown.value = task.solution;
  },
});
</script>

<template>
  <div class="flex flex-col gap-5">
    <h2 class="text-2xl font-bold">{{ ask }}</h2>
    <div class="grid items-start gap-6 lg:grid-cols-2">
      <SugarCourse :course="course" :watch="WATCH" :judged="JUDGED" :label="t('exercises.dose.curve')" />
      <div class="flex flex-col gap-5">
        <SlRange
          v-model="units"
          :label="t('exercises.dose.units')"
          :value-text="t('exercises.dose.unitsValue', { count: n(units) })"
          v-bind="RANGE"
        />
        <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1">
          <dt>{{ t('exercises.dose.band') }}</dt>
          <dd class="text-right font-bold tabular-nums">{{ n(LIMITS.low) }} – {{ n(LIMITS.high) }} mg/dl</dd>
          <dt>{{ t('exercises.dose.watch') }}</dt>
          <dd class="text-right font-bold tabular-nums">{{ t('exercises.dose.hours', { count: n(WATCH / 60) }) }}</dd>
        </dl>
      </div>
    </div>
  </div>
</template>
