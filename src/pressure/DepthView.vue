<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { heightOf, pressureAt, volumeAt, zoneOf } from './depth';
import { depthScene } from './depthScene';

const { t, n } = useI18n();
const slider = ref(0);
const height = computed(() => heightOf(slider.value));
const pressure = computed(() => pressureAt(height.value));
const setup = depthScene(() => height.value);
const zone = computed(() => zoneOf(height.value));
const place = computed(() =>
  height.value === 0
    ? t('pressure.surface')
    : t(height.value < 0 ? 'pressure.under' : 'pressure.up', { metres: n(Math.abs(height.value)) }),
);
const three = { maximumSignificantDigits: 3 };
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <SceneView class="h-[44dvh] min-h-64 rounded-box bg-physics lg:h-[60dvh]" :setup="setup" :label="t('pressure.depthScene')" />
    <div class="flex flex-col gap-5">
      <SlRange v-model="slider" :label="t('pressure.height')" :value-text="place" :min="-100" :max="100" />
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-lg">
        <dt>{{ t('pressure.pressure') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ n(pressure, three) }} bar</dd>
        <dt>{{ t('pressure.onNail') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ n(pressure * 1.0197, three) }} kg</dd>
        <dt>{{ t('pressure.balloon') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ n(volumeAt(height), { style: 'percent', ...three }) }}</dd>
      </dl>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`pressure.zone.${zone}.name`) }}</h2>
        <LevelText class="text-lg" :text="`pressure.zone.${zone}`" />
      </div>
      <LevelText text="pressure.depth" />
    </div>
  </div>
</template>
