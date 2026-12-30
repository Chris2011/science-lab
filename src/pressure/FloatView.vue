<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlChoice, SlRange, SlSelect } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { float, type FluidId, FLUIDS, type MaterialId, MATERIALS, situationOf } from './floating';
import { floatScene, FORCE_COLORS } from './floatScene';

const { t, n } = useI18n();
const state = reactive<{ material: MaterialId; fluid: FluidId; hollow: number }>({ material: 'oak', fluid: 'water', hollow: 0 });
const materials = computed(() =>
  (Object.keys(MATERIALS) as MaterialId[]).map((value) => ({
    value,
    label: t('pressure.option', { name: t(`pressure.material.${value}`), density: n(MATERIALS[value]) }),
  })),
);
const fluids = computed(() => (Object.keys(FLUIDS) as FluidId[]).map((value) => ({ value, label: t(`pressure.fluid.${value}`) })));
const result = computed(() => float(state.material, state.fluid, state.hollow / 100));
const setup = floatScene(() => ({ ...result.value, ...state, hollow: state.hollow / 100 }));
const situation = computed(() => situationOf(result.value, state.material, state.fluid));
const newton = (value: number) => `${n(value, { maximumSignificantDigits: 3 })} N`;
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <SceneView class="h-[44dvh] min-h-64 rounded-box bg-physics lg:h-[60dvh]" :setup="setup" :label="t('pressure.floatScene')" />
    <div class="flex flex-col gap-5">
      <SlSelect v-model="state.material" class="self-start" :label="t('pressure.material.label')" :options="materials" />
      <SlChoice v-model="state.fluid" :label="t('pressure.fluid.label')" :options="fluids" />
      <SlRange v-model="state.hollow" :label="t('pressure.hollow')" :value-text="`${n(state.hollow)} %`" :max="98" />
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-lg">
        <dt>{{ t('pressure.density') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ n(Math.round(result.density)) }} kg/m³</dd>
        <template v-for="id in ['weight', 'buoyancy'] as const" :key="id">
          <dt class="flex items-center gap-2">
            <span class="size-3 rounded-full ring-1 ring-base-content/40" :style="{ background: FORCE_COLORS[id] }" aria-hidden="true" />
            {{ t(`pressure.${id}`) }}
          </dt>
          <dd class="text-right font-extrabold tabular-nums">{{ newton(result[id]) }}</dd>
        </template>
        <dt>{{ t('pressure.below') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ n(result.below, { style: 'percent' }) }}</dd>
      </dl>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`pressure.float.${situation}.name`) }}</h2>
        <LevelText class="text-lg" :text="`pressure.float.${situation}`" />
      </div>
      <LevelText text="pressure.float.about" />
    </div>
  </div>
</template>
