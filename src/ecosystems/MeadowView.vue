<script setup lang="ts">
import { computed, shallowRef } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { COLORS } from './animals';
import { BALANCE, DROUGHT_YEARS, HERD, type Meadow, pass, situationOf } from './meadow';
import MeadowCurves from './MeadowCurves.vue';
import { meadowScene } from './meadowScene';

const { t, n } = useI18n();
const YEARS_PER_SECOND = 0.4;
const YEARS = 20;
const SAMPLE = 0.1;
const ROOM = YEARS / SAMPLE;

const now = shallowRef<Meadow>(BALANCE);
const past = shallowRef<Meadow[]>([BALANCE]);
let due = 0;
const setup = meadowScene((seconds) => {
  now.value = pass(now.value, seconds * YEARS_PER_SECOND);
  due += seconds * YEARS_PER_SECOND;
  if (due >= SAMPLE) {
    due = 0;
    past.value = [...past.value, now.value].slice(-ROOM);
  }
  return now.value;
});
const change = (part: Partial<Meadow>) => (now.value = { ...now.value, ...part });
const ACTIONS = {
  noFoxes: () => change({ foxes: 0 }),
  foxes: () => change({ foxes: now.value.foxes + 2 / HERD.foxes }),
  hares: () => change({ hares: now.value.hares + 10 / HERD.hares }),
  drought: () => change({ drought: DROUGHT_YEARS }),
  restart: () => {
    now.value = BALANCE;
    past.value = [BALANCE];
  },
};
const situation = computed(() => situationOf(now.value));
const counts = computed(() => [
  { kind: 'grass' as const, value: n(Math.round(now.value.grass * 20) / 20, { style: 'percent' }) },
  { kind: 'hares' as const, value: n(Math.round(now.value.hares * HERD.hares)) },
  { kind: 'foxes' as const, value: n(Math.round(now.value.foxes * HERD.foxes)) },
]);
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-4">
      <SceneView class="h-[40dvh] min-h-64 rounded-box bg-biology lg:h-[50dvh]" :setup="setup" :label="t('ecosystems.meadowScene')" />
      <MeadowCurves :past="past" :room="ROOM" :years="YEARS" />
    </div>
    <div class="flex flex-col gap-5">
      <div class="flex flex-wrap gap-2">
        <SlButton v-for="(act, id) in ACTIONS" :key="id" size="sm" :disabled="id === 'noFoxes' && now.foxes === 0" @click="act">
          {{ t(`ecosystems.action.${id}`) }}
        </SlButton>
      </div>
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-lg">
        <template v-for="{ kind, value } in counts" :key="kind">
          <dt class="flex items-center gap-2">
            <span class="size-3 rounded-full" :style="{ background: COLORS[kind] }" aria-hidden="true" />{{ t(`ecosystems.kind.${kind}`) }}
          </dt>
          <dd class="text-right font-extrabold tabular-nums">{{ value }}</dd>
        </template>
      </dl>
      <div class="flex min-h-52 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`ecosystems.meadow.${situation}.name`) }}</h2>
        <LevelText class="text-lg" :text="`ecosystems.meadow.${situation}`" />
      </div>
      <LevelText text="ecosystems.meadow.about" />
    </div>
  </div>
</template>
