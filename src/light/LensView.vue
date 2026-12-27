<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import { SlChoice, SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { caseOf, pictureOf } from './optics';

/** An object in front of a lens, and where the light that leaves its tip meets again. One unit of the picture is 1 cm. */
const { t, n } = useI18n();

const HALF = 90;
const EDGE = 40;
const HEIGHT = 10;
const state = reactive<{ kind: 'gather' | 'scatter'; strength: number; object: number }>({ kind: 'gather', strength: 15, object: 40 });
const kinds = computed(() => (['gather', 'scatter'] as const).map((value) => ({ value, label: t(`light.lens.${value}`) })));
const focal = computed(() => (state.kind === 'gather' ? state.strength : -state.strength));
const picture = computed(() => pictureOf(state.object, focal.value));
const situation = computed(() => caseOf(state.object, focal.value));

/** From the tip parallel to the axis, through the middle, and through the focus: all three meet in the tip of the picture. */
const rays = computed(() => {
  const heights = [-HEIGHT, 0, ...(picture.value ? [-HEIGHT * picture.value.size] : [])].filter((y) => Math.abs(y) <= EDGE);
  return heights.map((y) => {
    const slope = (y + HEIGHT) / state.object - y / focal.value;
    const back = picture.value && picture.value.distance < 0 ? picture.value.distance : 0;
    return {
      way: `${-state.object},${-HEIGHT} 0,${y} ${HALF},${y + slope * HALF}`,
      // where the light seems to come from
      seeming: back ? `0,${y} ${back},${y + slope * back}` : undefined,
    };
  });
});
const outline = computed(() => {
  const belly = 90 / state.strength;
  return focal.value > 0
    ? `M0,${-EDGE} Q${2 * belly},0 0,${EDGE} Q${-2 * belly},0 0,${-EDGE}Z`
    : `M${-belly - 1},${-EDGE} H${belly + 1} Q${1 - belly},0 ${belly + 1},${EDGE} H${-belly - 1} Q${belly - 1},0 ${-belly - 1},${-EDGE}Z`;
});
/** An arrow that stands on the axis; `top` is where its tip is. */
function arrow(x: number, top: number) {
  const barb = Math.sign(top) * Math.min(3, Math.abs(top) / 2);
  return `M${x},0 V${top} M${x - Math.abs(barb) * 0.8},${top - barb} L${x},${top} L${x + Math.abs(barb) * 0.8},${top - barb}`;
}

const facts = computed(() => {
  const found = picture.value;
  const short = (value: number) => n(value, { maximumFractionDigits: 1 });
  return [
    { id: 'distance', value: found ? `${short(Math.abs(found.distance))} cm` : '–' },
    { id: 'size', value: found ? `× ${n(Math.abs(found.size), { maximumFractionDigits: 2 })}` : '–' },
    { id: 'power', value: `${short(100 / focal.value)} dpt` },
  ];
});
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <svg
      :viewBox="`${-HALF} -52 ${2 * HALF} 104`"
      data-theme="science-lab-dark"
      class="w-full self-start rounded-box bg-neutral text-neutral-content"
      role="img"
      :aria-label="t('light.lens.scene', { result: t(`light.lens.${situation}.name`) })"
    >
      <line :x1="-HALF" :x2="HALF" y1="0" y2="0" stroke="currentColor" stroke-width="0.4" opacity="0.5" />
      <path :d="outline" class="fill-secondary" opacity="0.35" />
      <g v-for="x in [-state.strength, state.strength]" :key="x">
        <circle :cx="x" cy="0" r="1.2" fill="currentColor" />
        <text :x="x" y="9" font-size="6" text-anchor="middle" fill="currentColor">F</text>
      </g>
      <g fill="none" class="stroke-glow" stroke-width="0.8">
        <template v-for="(ray, i) in rays" :key="i">
          <polyline :points="ray.way" />
          <polyline v-if="ray.seeming" :points="ray.seeming" stroke-dasharray="2 2" opacity="0.6" />
        </template>
      </g>
      <path :d="arrow(-state.object, -HEIGHT)" fill="none" stroke="currentColor" stroke-width="1.8" />
      <path
        v-if="picture"
        :d="arrow(picture.distance, -HEIGHT * picture.size)"
        fill="none"
        class="stroke-secondary"
        stroke-width="1.8"
        :stroke-dasharray="picture.distance < 0 ? '3 1.5' : undefined"
      />
    </svg>
    <div class="flex flex-col gap-5">
      <SlChoice v-model="state.kind" :label="t('light.lens.kind')" :options="kinds" />
      <SlRange v-model="state.object" :label="t('light.lens.object')" :value-text="`${state.object} cm`" :min="5" :max="80" />
      <SlRange v-model="state.strength" :label="t('light.lens.focal')" :value-text="`${state.strength} cm`" :min="10" :max="25" />
      <div class="flex min-h-48 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`light.lens.${situation}.name`) }}</h2>
        <LevelText class="text-lg" :text="`light.lens.${situation}`" />
      </div>
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 border-t border-base-300 pt-4">
        <template v-for="fact in facts" :key="fact.id">
          <dt>{{ t(`light.lens.fact.${fact.id}`) }}</dt>
          <dd class="text-right font-bold tabular-nums">{{ fact.value }}</dd>
        </template>
      </dl>
    </div>
  </div>
</template>
