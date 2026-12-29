<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlChoice, SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { BODIES, type BodyId, lagOf, rayOf } from './relativity';
import { RIM, spaceScene } from './spaceScene';

const { t, n } = useI18n();
const body = ref<BodyId>('neutronStar');
const beside = ref(2.7);
const bodies = computed(() =>
  (Object.keys(BODIES) as BodyId[]).map((value) => ({
    value,
    label: t(`relativity.body.${value}.name`),
  })),
);
const share = computed(() => BODIES[body.value].horizon / BODIES[body.value].radius);
const ray = computed(() => rayOf(beside.value, share.value, RIM));
const setup = spaceScene(() => ({ body: body.value, ray: ray.value }));
const number = (value: number) => n(value, { maximumSignificantDigits: 3 });

const bending = computed(() => {
  const { degrees } = ray.value;
  if (degrees === undefined) {
    return t(body.value === 'blackHole' ? 'relativity.swallowed' : 'relativity.hits');
  }
  return degrees < 0.1 ? t('relativity.seconds', { value: number(degrees * 3600) }) : t('relativity.degrees', { value: number(degrees) });
});
const lag = computed(() => {
  if (body.value === 'blackHole') {
    return t('relativity.stands');
  }
  const seconds = lagOf(BODIES[body.value]);
  if (seconds < 1) {
    return t('relativity.lag.thousandths', { value: number(seconds * 1000) });
  }
  return seconds < 36_000
    ? t('relativity.lag.seconds', { value: number(seconds) })
    : t('relativity.lag.days', { value: number(seconds / 86_400) });
});
</script>

<template>
  <div class="flex flex-col gap-5">
    <SlChoice v-model="body" :label="t('relativity.body.label')" :options="bodies" />
    <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
      <SceneView
        class="h-[44dvh] min-h-72 rounded-box bg-physics lg:h-[62dvh]"
        :setup="setup"
        :label="
          t('relativity.spaceScene', {
            name: t(`relativity.body.${body}.name`),
          })
        "
      />
      <div class="flex flex-col gap-5">
        <SlRange
          v-model="beside"
          :label="t('relativity.beside')"
          :value-text="t('relativity.radii', { value: n(beside) })"
          :min="0.5"
          :max="6"
          :step="0.1"
        />
        <dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2" aria-live="polite">
          <dt>{{ t('relativity.light') }}</dt>
          <dd class="font-bold">{{ bending }}</dd>
          <dt>{{ t('relativity.surfaceClock') }}</dt>
          <dd class="font-bold">{{ lag }}</dd>
        </dl>
        <div class="flex min-h-44 flex-col gap-2">
          <h2 class="text-2xl font-bold">
            {{ t(`relativity.body.${body}.name`) }}
          </h2>
          <LevelText class="text-lg" :text="`relativity.body.${body}`" />
        </div>
        <LevelText text="relativity.funnel" />
      </div>
    </div>
  </div>
</template>
