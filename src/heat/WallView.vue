<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlRange, SlSelect } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { type FillingId, FILLINGS, situationOf, wallOf, WAYS } from './wall';
import { HEAT_COLORS, wallScene } from './wallScene';

const { t, n } = useI18n();
const state = reactive<{ filling: FillingId; centimetres: number; inside: number; outside: number }>({
  filling: 'brick',
  centimetres: 20,
  inside: 21,
  outside: 0,
});
const fillings = computed(() => FILLINGS.map((value) => ({ value, label: t(`heat.filling.${value}`) })));
const wall = computed(() => wallOf(state.filling, state.centimetres, state.inside, state.outside));
const setup = wallScene(() => ({ wall: wall.value, filling: state.filling, centimetres: state.centimetres }));
const situation = computed(() => situationOf(state.filling, wall.value.flow));
const degrees = (value: number) => `${n(Math.round(value * 10) / 10)} °C`;
const all = computed(() => WAYS.reduce((sum, way) => sum + wall.value.ways[way], 0));
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <SceneView class="h-[40dvh] min-h-64 rounded-box bg-physics lg:h-[54dvh]" :setup="setup" :label="t('heat.wallScene')" />
    <div class="flex flex-col gap-5">
      <SlSelect v-model="state.filling" class="self-start" :label="t('heat.filling.label')" :options="fillings" />
      <SlRange v-model="state.centimetres" :label="t('heat.thickness')" :value-text="`${n(state.centimetres)} cm`" :min="1" :max="40" />
      <SlRange v-model="state.inside" :label="t('heat.inside')" :value-text="degrees(state.inside)" :min="0" :max="40" />
      <SlRange v-model="state.outside" :label="t('heat.outside')" :value-text="degrees(state.outside)" :min="-25" :max="40" />
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-lg">
        <dt>{{ t('heat.uValue') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ n(wall.u, { maximumSignificantDigits: 2 }) }} W/(m²·K)</dd>
        <dt>{{ t('heat.flow') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ n(Math.round(wall.flow)) }} W/m²</dd>
        <dt>{{ t('heat.innerFace') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ degrees(wall.inner) }}</dd>
      </dl>
      <dl class="grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-2">
        <template v-for="way in WAYS" :key="way">
          <span class="size-3 rounded-full" :style="{ background: HEAT_COLORS[way] }" aria-hidden="true" />
          <dt>{{ t(`heat.way.${way}`) }}</dt>
          <dd class="text-right font-bold tabular-nums">
            {{ n(all > 0 ? wall.ways[way] / all : 0, { style: 'percent' }) }}
          </dd>
        </template>
      </dl>
      <div class="flex min-h-40 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`heat.wallState.${situation}.name`) }}</h2>
        <LevelText class="text-lg" :text="`heat.wallState.${situation}`" />
      </div>
      <LevelText text="heat.wallState.about" />
    </div>
  </div>
</template>
