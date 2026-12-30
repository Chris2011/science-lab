<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlChoice, SlRange, SlSelect, SlToggle } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { answerOf, CELL_COLORS, colorOf, type ConeId, CONES, css, type EyeId, EYES, LIGHT, type Light, type Rgb, seenBy } from './colour';
import ConeCurves from './ConeCurves.vue';
import { retinaScene } from './retinaScene';

const { t, n } = useI18n();
const state = reactive<{ kind: Light['kind']; length: number; lamps: [number, number, number]; night: boolean; eye: EyeId }>({
  kind: 'single',
  length: 575,
  lamps: [100, 100, 0],
  night: false,
  eye: 'all',
});
const kinds = computed(() => (['single', 'screen'] as const).map((value) => ({ value, label: t(`senses.light.${value}`) })));
const eyes = computed(() => EYES.map((value) => ({ value, label: t(`senses.eye.${value}`) })));
const light = computed<Light>(() =>
  state.kind === 'single'
    ? { kind: 'single', length: state.length }
    : { kind: 'screen', lamps: state.lamps.map((strength) => strength / 100) as unknown as Rgb },
);
const cells = computed<(ConeId | 'rod')[]>(() =>
  state.night
    ? ['rod']
    : CONES.filter((cone) => !(cone === 'long' && state.eye === 'noLong') && !(cone === 'middle' && state.eye === 'noMiddle')),
);
const answers = computed(() => {
  const at = (cell: ConeId | 'rod') => (cells.value.includes(cell) ? answerOf(cell, light.value) : 0);
  return { long: at('long'), middle: at('middle'), short: at('short'), rod: at('rod') };
});
const setup = retinaScene(() => answers.value);
const seen = computed(() => {
  if (state.night) {
    const grey = 0.06 + answers.value.rod * 0.4;
    return css([grey * 0.9, grey * 0.95, grey * 1.1]);
  }
  return css(seenBy(state.eye, colorOf(light.value)));
});
const topic = computed(() => (state.night ? 'night' : state.eye === 'all' ? state.kind : 'missing'));
const LAMP_NAMES = ['red', 'green', 'blue'] as const;
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-4">
      <SceneView class="h-[36dvh] min-h-60 rounded-box bg-biology lg:h-[44dvh]" :setup="setup" :label="t('senses.retinaScene')" />
      <ConeCurves :light="light" :cells="cells" />
    </div>
    <div class="flex flex-col gap-5">
      <SlChoice v-model="state.kind" :label="t('senses.light.label')" :options="kinds" />
      <SlRange
        v-if="state.kind === 'single'"
        v-model="state.length"
        :label="t('senses.wavelength')"
        :value-text="`${n(state.length)} nm`"
        :min="LIGHT.min"
        :max="LIGHT.max"
        :step="5"
      />
      <template v-else>
        <SlRange
          v-for="(id, i) in LAMP_NAMES"
          :key="id"
          v-model="state.lamps[i]!"
          :label="t(`senses.lamp.${id}`)"
          :value-text="`${n(state.lamps[i]!)} %`"
          :step="5"
        />
      </template>
      <div class="flex flex-wrap items-center gap-4">
        <SlSelect v-model="state.eye" :label="t('senses.eye.label')" :options="eyes" size="sm" />
        <SlToggle v-model="state.night" :label="t('senses.night')" />
      </div>
      <div class="flex items-center gap-4">
        <span class="h-14 w-24 shrink-0 rounded-box ring-1 ring-base-content/30" :style="{ background: seen }" aria-hidden="true" />
        <p>{{ t('senses.seen') }}</p>
      </div>
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1">
        <template v-for="id in cells" :key="id">
          <dt class="flex items-center gap-2">
            <span class="size-3 rounded-full" :style="{ background: CELL_COLORS[id] }" aria-hidden="true" />{{ t(`senses.cell.${id}`) }}
          </dt>
          <dd class="text-right font-extrabold tabular-nums">{{ n(answers[id], { style: 'percent' }) }}</dd>
        </template>
      </dl>
      <div class="flex flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`senses.colour.${topic}.name`) }}</h2>
        <LevelText class="text-lg" :text="`senses.colour.${topic}`" />
      </div>
    </div>
  </div>
</template>
