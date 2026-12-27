<script setup lang="ts">
import { computed, reactive, shallowRef, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton, SlChoice, SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import EnergyBar from './EnergyBar.vue';
import { energiesOf, HILL, type Ride, roll, startAt } from './track';
import { trackScene } from './trackScene';

/** A ball rolls up and down, and its energy changes form. */
const { t, n } = useI18n();
const FRICTIONS = { none: 0, little: 0.03, much: 0.12 } as const;
type Friction = keyof typeof FRICTIONS;
const state = reactive<{ height: number; mass: number; friction: Friction }>({ height: 4, mass: 2, friction: 'none' });
const frictions = computed(() => (Object.keys(FRICTIONS) as Friction[]).map((value) => ({ value, label: t(`energy.friction.${value}`) })));

const atStart = (): Ride => ({ x: startAt(state.height), speed: 0, heat: 0 });
const ride = shallowRef(atStart());
const again = () => (ride.value = atStart());
watch(() => state.height, again);

const setup = trackScene(
  // a hidden page may report a long pause as one frame
  (seconds) => (ride.value = roll(ride.value, Math.min(seconds, 0.1), FRICTIONS[state.friction])),
  () => state.mass,
);
const energies = computed(() => energiesOf(ride.value, state.mass));
const situation = computed(() => (state.friction !== 'none' ? 'friction' : state.height > HILL ? 'over' : 'under'));
const meters = computed(() => `${n(state.height, { minimumFractionDigits: 1 })} m`);
const speed = computed(() => `${n(Math.abs(ride.value.speed), { minimumFractionDigits: 1, maximumFractionDigits: 1 })} m/s`);
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-4">
      <SceneView
        class="h-[38dvh] min-h-64 rounded-box bg-physics lg:h-[50dvh]"
        :setup="setup"
        :label="t('energy.scene', { height: meters })"
      />
      <EnergyBar :energies="energies" />
    </div>
    <div class="flex flex-col gap-5">
      <SlRange v-model="state.height" :label="t('energy.height')" :value-text="meters" :min="0.5" :max="5.5" :step="0.1" />
      <SlRange v-model="state.mass" :label="t('energy.mass')" :value-text="`${state.mass} kg`" :min="1" :max="5" />
      <div class="flex flex-col gap-2">
        <span aria-hidden="true">{{ t('energy.friction.label') }}</span>
        <SlChoice v-model="state.friction" :label="t('energy.friction.label')" :options="frictions" />
      </div>
      <div class="flex items-center gap-4">
        <SlButton size="sm" @click="again">{{ t('energy.again') }}</SlButton>
        <span class="tabular-nums">{{ t('energy.speed', { speed }) }}</span>
      </div>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`energy.track.${situation}.name`) }}</h2>
        <LevelText class="text-lg" :text="`energy.track.${situation}`" />
      </div>
    </div>
  </div>
</template>
