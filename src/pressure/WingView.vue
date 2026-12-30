<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { ANGLES, lift, situationOf, WEIGHT } from './wing';
import { AIR_COLORS, wingScene } from './wingScene';

const { t, n } = useI18n();
const state = reactive({ degrees: 5, kmh: 150 });
const setup = wingScene(() => state);
const force = computed(() => lift(state.degrees, state.kmh));
const situation = computed(() => situationOf(state.degrees, state.kmh));
const kilonewton = (value: number) => `${n(value / 1000, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kN`;
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-3">
      <SceneView class="h-[40dvh] min-h-64 rounded-box bg-physics lg:h-[56dvh]" :setup="setup" :label="t('pressure.wingScene')" />
      <ul class="flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <li v-for="(color, id) in AIR_COLORS" :key="id" class="flex items-center gap-2">
          <span class="size-3 rounded-full ring-1 ring-base-content/40" :style="{ background: color }" aria-hidden="true" />{{
            t(`pressure.air.${id}`)
          }}
        </li>
      </ul>
    </div>
    <div class="flex flex-col gap-5">
      <SlRange
        v-model="state.degrees"
        :label="t('pressure.angle')"
        :value-text="`${n(state.degrees)}°`"
        :min="ANGLES.min"
        :max="ANGLES.max"
      />
      <SlRange v-model="state.kmh" :label="t('pressure.speed')" :value-text="`${n(state.kmh)} km/h`" :max="280" :step="5" />
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-lg">
        <dt>{{ t('pressure.lift') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ kilonewton(force) }}</dd>
        <dt>{{ t('pressure.planeWeight') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ kilonewton(WEIGHT) }}</dd>
      </dl>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`pressure.wing.${situation}.name`) }}</h2>
        <LevelText class="text-lg" :text="`pressure.wing.${situation}`" />
      </div>
      <LevelText text="pressure.wing.about" />
    </div>
  </div>
</template>
