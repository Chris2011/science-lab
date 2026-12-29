<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton, SlChoice, SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import CourseCurve from './CourseCurve.vue';
import { DEFENCE_COLORS, defenceScene } from './defenceScene';
import { clearedOn, type CourseId, COURSES, DAYS, infect, momentAt } from './infection';

const { t, n } = useI18n();
const course = ref<CourseId>('first');
const courses = computed(() => COURSES.map((value) => ({ value, label: t(`immunity.course.${value}`) })));
const moments = computed(() => infect(course.value));
const day = ref(0);
const running = ref(false);
watch(course, () => (day.value = 0));
const now = computed(() => momentAt(moments.value, day.value));
/** Days that pass in one second on the screen. */
const PACE = 1.2;
const setup = defenceScene(() => now.value);
const scene: typeof setup = (stage) => {
  setup(stage);
  stage.onFrame(({ motion }) => {
    if (running.value) {
      day.value = Math.min(DAYS, day.value + motion * PACE);
      running.value = day.value < DAYS;
    }
  });
};
function run() {
  if (day.value >= DAYS) {
    day.value = 0;
  }
  running.value = !running.value;
}
const step = computed(() => {
  const { viruses, antibodies, cells } = now.value;
  if (viruses === 0) {
    return 'over';
  }
  if (day.value < 0.5) {
    return 'entry';
  }
  if (course.value === 'innate' && day.value > 5) {
    return 'stuck';
  }
  if (course.value === 'memory') {
    return 'remembered';
  }
  return antibodies > 0.15 ? 'antibodies' : cells > 0.02 ? 'learning' : 'innate';
});
const cleared = computed(() => clearedOn(moments.value));
const legend = ['virus', 'phagocyte', 'cell', 'antibody'] as const;
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-4">
      <SceneView
        class="h-[40dvh] min-h-64 rounded-box bg-biology lg:h-[50dvh]"
        :setup="scene"
        :label="t('immunity.tissue', { day: n(Math.floor(day)) })"
      />
      <ul class="flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <li v-for="part in legend" :key="part" class="flex items-center gap-2">
          <span class="size-3 rounded-full ring-1 ring-base-content/40" :style="{ background: DEFENCE_COLORS[part] }" aria-hidden="true" />
          {{ t(`immunity.part.${part}`) }}
        </li>
      </ul>
      <CourseCurve :moments="moments" :day="day" />
    </div>
    <div class="flex flex-col gap-5">
      <SlChoice v-model="course" :label="t('immunity.course.label')" :options="courses" />
      <SlButton class="self-start" variant="primary" size="sm" @click="run">{{ t(running ? 'immunity.stop' : 'immunity.start') }}</SlButton>
      <SlRange
        v-model="day"
        :label="t('immunity.passed')"
        :value-text="t('immunity.day', { day: n(Math.floor(day)) })"
        :max="DAYS"
        :step="0.05"
      />
      <p class="font-semibold">
        {{ cleared === undefined ? t('immunity.never') : t('immunity.cleared', { day: n(Math.ceil(cleared)) }) }}
      </p>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`immunity.step.${step}.name`) }}</h2>
        <LevelText class="text-lg" :text="`immunity.step.${step}`" />
      </div>
      <LevelText text="immunity.vaccination" />
    </div>
  </div>
</template>
