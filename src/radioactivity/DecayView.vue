<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton, SlRange, SlSelect } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { drawDecays, leftAt, type NuclideId, NUCLIDES, SPAN } from './decay';
import DecayCurve from './DecayCurve.vue';
import { nucleiScene } from './nucleiScene';

const { t, n } = useI18n();
const nuclide = ref<NuclideId>('carbon');
const nuclides = computed(() =>
  (Object.keys(NUCLIDES) as NuclideId[]).map((value) => ({ value, label: t(`radioactivity.nuclide.${value}.name`) })),
);
const chosen = computed(() => NUCLIDES[nuclide.value]);

/** Half-lives since the start. */
const time = ref(0);
const running = ref(false);
const decays = ref(drawDecays(1));
/** Seconds one half-life takes on the screen. */
const PACE = 2.5;
const setup = nucleiScene(
  (seconds) => {
    if (running.value) {
      time.value = Math.min(SPAN, time.value + seconds / PACE);
      running.value = time.value < SPAN;
    }
    return time.value;
  },
  () => decays.value,
);
function run() {
  if (time.value >= SPAN) {
    time.value = 0;
  }
  running.value = !running.value;
}
function again() {
  decays.value = drawDecays(Math.floor(Math.random() * 1e9));
  time.value = 0;
}
const left = computed(() => leftAt(decays.value, time.value));
const inUnit = (value: number) => t(`radioactivity.unit.${chosen.value.unit}`, { value: n(value, { maximumSignificantDigits: 3 }) });
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-4">
      <SceneView
        class="h-[40dvh] min-h-64 rounded-box bg-physics lg:h-[50dvh]"
        :setup="setup"
        :label="t('radioactivity.cube', { left: n(left) })"
      />
      <DecayCurve :decays="decays" :time="time" />
    </div>
    <div class="flex flex-col gap-5">
      <SlSelect v-model="nuclide" class="self-start" :label="t('radioactivity.nuclide.label')" :options="nuclides" />
      <p class="text-lg font-semibold">{{ chosen.equation }}</p>
      <p>{{ t('radioactivity.half', { time: inUnit(chosen.half) }) }}</p>
      <div class="flex flex-wrap gap-2">
        <SlButton variant="primary" size="sm" @click="run">{{ t(running ? 'radioactivity.stop' : 'radioactivity.start') }}</SlButton>
        <SlButton size="sm" @click="again">{{ t('radioactivity.again') }}</SlButton>
      </div>
      <SlRange v-model="time" :label="t('radioactivity.passed')" :value-text="inUnit(time * chosen.half)" :max="SPAN" :step="0.01" />
      <div>
        <p class="text-4xl font-extrabold tabular-nums">{{ n(left) }}</p>
        <p>{{ t('radioactivity.left') }}</p>
      </div>
      <LevelText class="text-lg" text="radioactivity.chance" />
      <p class="max-w-prose">{{ t(`radioactivity.nuclide.${nuclide}.text`) }}</p>
    </div>
  </div>
</template>
