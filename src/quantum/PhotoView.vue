<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlChoice, SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { leftover, limitOf, LONGEST, METAL_IDS, METALS, photonEnergy, SHORTEST, speedOf } from './photo';
import { photoScene, type PhotoState } from './photoScene';

const { t, n } = useI18n();
const state = reactive<PhotoState>({ metal: 'potassium', length: 650, amount: 8 });
const setup = photoScene(state);
const metals = computed(() => METAL_IDS.map((value) => ({ value, label: t(`quantum.metal.${value}`) })));
const left = computed(() => leftover(state.metal, state.length));
const outcome = computed(() => (left.value > 0 ? 'freed' : 'held'));
const band = computed(() => (state.length < 380 ? 'uv' : 'visible'));
const volts = (value: number) => `${n(value, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} eV`;
/** Bars share one scale: the energy of the shortest wavelength. */
const share = (value: number) => `${(Math.max(0, value) / photonEnergy(SHORTEST)) * 100}%`;
const bars = computed(() => [
  { id: 'photon', value: photonEnergy(state.length), tint: 'bg-primary' },
  { id: 'work', value: METALS[state.metal].work, tint: 'bg-error' },
  { id: 'kept', value: Math.max(0, left.value), tint: 'bg-success' },
]);
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <SceneView class="h-[44dvh] min-h-64 rounded-box bg-physics lg:h-[60dvh]" :setup="setup" :label="t('quantum.photoScene')" />
    <div class="flex flex-col gap-5">
      <SlChoice v-model="state.metal" :label="t('quantum.metal.label')" :options="metals" />
      <SlRange
        v-model="state.length"
        :label="t('quantum.color')"
        :value-text="`${state.length} nm, ${t(`quantum.band.${band}`)}`"
        :min="SHORTEST"
        :max="LONGEST"
        :step="5"
      />
      <SlRange
        v-model="state.amount"
        :label="t('quantum.amount')"
        :value-text="t('quantum.perSecond', { count: state.amount })"
        :min="1"
        :max="30"
      />
      <dl class="flex flex-col gap-3">
        <div v-for="{ id, value, tint } in bars" :key="id">
          <dt class="flex justify-between gap-4">
            {{ t(`quantum.bar.${id}`) }} <span class="font-extrabold tabular-nums">{{ volts(value) }}</span>
          </dt>
          <dd class="mt-1 h-3 rounded-full" :class="tint" :style="{ width: share(value) }" />
        </div>
      </dl>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`quantum.photo.${outcome}.name`) }}</h2>
        <LevelText
          class="text-lg"
          :text="`quantum.photo.${outcome}`"
          :values="{ limit: n(Math.round(limitOf(state.metal))), speed: n(Math.round(speedOf(left) / 10) * 10) }"
        />
      </div>
      <LevelText text="quantum.photoUse" />
    </div>
  </div>
</template>
