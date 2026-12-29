<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlChoice, SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { DOSES, halfThickness, type MaterialId, MATERIALS, type RayId, RAYS, shareThrough } from './shielding';
import { shieldScene } from './shieldScene';

const { t, n } = useI18n();
/** `power`: the thickness in mm as power of ten, from thinner than paper to 10 cm. */
const state = reactive<{ ray: RayId; material: MaterialId; power: number }>({ ray: 'alpha', material: 'paper', power: -1 });
const thickness = computed(() => 10 ** state.power);
const setup = shieldScene({
  get ray() {
    return state.ray;
  },
  get material() {
    return state.material;
  },
  get thickness() {
    return thickness.value;
  },
});
const rays = computed(() => RAYS.map((value) => ({ value, label: t(`radioactivity.ray.${value}.name`) })));
const materials = computed(() => MATERIALS.map((value) => ({ value, label: t(`radioactivity.material.${value}`) })));
const share = computed(() => shareThrough(state.ray, state.material, thickness.value));
const percent = computed(() => {
  const value = share.value * 100;
  return `${n(value, value >= 1 ? { maximumFractionDigits: 0 } : { maximumSignificantDigits: 1 })} %`;
});
const millimetres = computed(() => `${n(thickness.value, { maximumSignificantDigits: 2 })} mm`);
const half = computed(() => n(halfThickness(state.material), { maximumSignificantDigits: 2 }));
</script>

<template>
  <div class="flex flex-col gap-8">
    <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
      <SceneView
        class="h-[40dvh] min-h-64 rounded-box bg-physics lg:h-[56dvh]"
        :setup="setup"
        :label="
          t('radioactivity.plate', {
            ray: t(`radioactivity.ray.${state.ray}.name`),
            material: t(`radioactivity.material.${state.material}`),
            thickness: millimetres,
            share: percent,
          })
        "
      />
      <div class="flex flex-col gap-5">
        <SlChoice v-model="state.ray" :label="t('radioactivity.ray.label')" :options="rays" />
        <SlChoice v-model="state.material" :label="t('radioactivity.material.label')" :options="materials" />
        <SlRange v-model="state.power" :label="t('radioactivity.thickness')" :value-text="millimetres" :min="-2" :max="2" :step="0.01" />
        <div>
          <p class="text-4xl font-extrabold tabular-nums">{{ percent }}</p>
          <p>{{ t('radioactivity.through') }}</p>
        </div>
        <p v-if="state.ray === 'gamma'">{{ t('radioactivity.halving', { thickness: half }) }}</p>
        <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
          <h2 class="text-2xl font-bold">{{ t(`radioactivity.ray.${state.ray}.name`) }}</h2>
          <LevelText class="text-lg" :text="`radioactivity.ray.${state.ray}`" />
        </div>
      </div>
    </div>
    <section class="flex max-w-prose flex-col gap-3">
      <h2 class="text-2xl font-bold">{{ t('radioactivity.dose.title') }}</h2>
      <LevelText text="radioactivity.dose.text" />
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-2 tabular-nums">
        <template v-for="{ id, dose } in DOSES" :key="id">
          <dt>{{ t(`radioactivity.dose.${id}`) }}</dt>
          <dd class="text-right font-bold">{{ n(dose, { maximumFractionDigits: 4 }) }} mSv</dd>
        </template>
      </dl>
    </section>
  </div>
</template>
