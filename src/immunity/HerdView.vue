<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton, SlRange, SlSelect } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { type IllnessId, ILLNESSES, PEOPLE, spread, threshold } from './herd';
import { herdScene, PEOPLE_COLORS, PERSON_STATES, type PersonState, stateOf } from './herdScene';

const { t, n } = useI18n();
const state = reactive<{ illness: IllnessId; immune: number }>({ illness: 'measles', immune: 50 });
const illnesses = computed(() =>
  (Object.keys(ILLNESSES) as IllnessId[]).map((value) => ({
    value,
    label: t('immunity.illness.option', { name: t(`immunity.illness.${value}`), count: n(Math.round(ILLNESSES[value] * 10) / 10) }),
  })),
);
const seed = ref(1);
const outbreak = computed(() => spread(ILLNESSES[state.illness], state.immune / 100, seed.value));
/** Rounds since the first four fell ill. */
const time = ref(0);
const running = ref(false);
watch(outbreak, () => (time.value = 0));
const end = computed(() => outbreak.value.rounds + 1);
const setup = herdScene(
  () => outbreak.value,
  (seconds) => {
    if (running.value) {
      time.value = Math.min(end.value, time.value + seconds);
      running.value = time.value < end.value;
    }
    return time.value;
  },
);
function run() {
  if (time.value >= end.value) {
    seed.value++;
    time.value = 0;
  }
  running.value = !running.value;
}
const counts = computed(() => {
  const all: Record<PersonState, number> = { healthy: 0, immune: 0, ill: 0, recovered: 0 };
  for (let i = 0; i < PEOPLE; i++) {
    all[stateOf(outbreak.value, i, time.value)]++;
  }
  return all;
});
const needed = computed(() => threshold(ILLNESSES[state.illness]) * 100);
const verdict = computed(() => (state.immune >= needed.value ? 'safe' : 'open'));
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-4">
      <SceneView
        class="h-[40dvh] min-h-64 rounded-box bg-biology lg:h-[54dvh]"
        :setup="setup"
        :label="t('immunity.town', { count: n(PEOPLE), ill: n(counts.ill + counts.recovered) })"
      />
      <dl class="grid grid-cols-2 gap-x-6 gap-y-2 tabular-nums sm:grid-cols-4">
        <div v-for="id in PERSON_STATES" :key="id">
          <dt class="flex items-center gap-2 text-sm">
            <span class="size-3 rounded-full ring-1 ring-base-content/40" :style="{ background: PEOPLE_COLORS[id] }" aria-hidden="true" />
            {{ t(`immunity.person.${id}`) }}
          </dt>
          <dd class="text-2xl font-bold">{{ n(counts[id]) }}</dd>
        </div>
      </dl>
    </div>
    <div class="flex flex-col gap-5">
      <SlSelect v-model="state.illness" class="self-start" :label="t('immunity.illness.label')" :options="illnesses" />
      <SlRange v-model="state.immune" :label="t('immunity.share')" :value-text="`${n(state.immune)} %`" :max="98" />
      <SlButton class="self-start" variant="primary" size="sm" @click="run">{{ t(running ? 'immunity.stop' : 'immunity.start') }}</SlButton>
      <p class="font-semibold">{{ t('immunity.threshold', { share: n(Math.round(needed)) }) }}</p>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`immunity.herd.${verdict}.name`) }}</h2>
        <LevelText class="text-lg" :text="`immunity.herd.${verdict}`" />
      </div>
      <LevelText text="immunity.herd.about" />
    </div>
  </div>
</template>
