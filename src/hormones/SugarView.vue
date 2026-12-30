<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton, SlChoice } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { bodyScene, SUGAR_COLORS } from './bodyScene';
import { type BodyId, BODIES, type Blood, eat, fasting, glucagon, inject, inMmol, pass, run, situationOf } from './sugar';
import SugarCurve from './SugarCurve.vue';

const { t, n } = useI18n();
/** Minutes of the body for each second on the screen, and how often the curve gets a point. */
const [PACE, POINTS] = [60, 120];
const body = ref<BodyId>('healthy');
const blood = shallowRef<Blood>(fasting('healthy'));
const history = shallowRef<{ sugar: number; insulin: number }[]>([]);
const bodies = computed(() => (Object.keys(BODIES) as BodyId[]).map((value) => ({ value, label: t(`hormones.body.${value}`) })));

const timer = setInterval(() => {
  blood.value = pass(blood.value, body.value, PACE / 4);
  history.value = [...history.value, { sugar: blood.value.sugar, insulin: blood.value.insulin }].slice(-POINTS);
}, 250);
onBeforeUnmount(() => clearInterval(timer));
watch(body, (value) => {
  blood.value = fasting(value);
  history.value = [];
});

const setup = bodyScene(() => ({ blood: blood.value, listens: BODIES[body.value].listens }));
const situation = computed(() => situationOf(blood.value));
const facts = computed(() => [
  { id: 'sugar', color: SUGAR_COLORS.sugar, value: `${n(Math.round(blood.value.sugar))} mg/dl` },
  { id: 'mmol', value: n(inMmol(blood.value.sugar), { maximumFractionDigits: 1 }) },
  { id: 'insulin', color: SUGAR_COLORS.insulin, value: `${n(Math.round(blood.value.insulin))} µU/ml` },
  { id: 'glucagon', value: n(glucagon(blood.value.sugar), { style: 'percent' }) },
]);
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-4">
      <SceneView class="h-[34dvh] min-h-56 rounded-box bg-biology lg:h-[40dvh]" :setup="setup" :label="t('hormones.bodyScene')" />
      <SugarCurve :history="history" />
    </div>
    <div class="flex flex-col gap-5">
      <SlChoice v-model="body" :label="t('hormones.body.label')" :options="bodies" />
      <div class="flex flex-wrap gap-2">
        <SlButton size="sm" @click="blood = eat(blood)">{{ t('hormones.eat') }}</SlButton>
        <SlButton size="sm" @click="blood = inject(blood)">{{ t('hormones.inject') }}</SlButton>
        <SlButton size="sm" @click="blood = run(blood)">{{ t('hormones.run') }}</SlButton>
      </div>
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-lg" aria-live="polite">
        <template v-for="{ id, color, value } in facts" :key="id">
          <dt class="flex items-center gap-2">
            <span v-if="color" class="size-3 rounded-full" :style="{ background: color }" aria-hidden="true" />
            {{ t(`hormones.${id}`) }}
          </dt>
          <dd class="text-right font-extrabold tabular-nums">{{ value }}</dd>
        </template>
      </dl>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`hormones.sugarState.${situation}.name`) }}</h2>
        <LevelText class="text-lg" :text="`hormones.sugarState.${situation}`" />
      </div>
      <LevelText text="hormones.sugarState.about" />
    </div>
  </div>
</template>
