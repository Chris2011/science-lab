<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlRange, SlSelect } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { cellScene } from './cellScene';
import { type HormoneId, HORMONES, leftAfter, minutesAt, readable } from './messengers';

const { t, n } = useI18n();
const state = reactive<{ hormone: HormoneId; slider: number }>({ hormone: 'adrenaline', slider: 0 });
const hormones = computed(() => (Object.keys(HORMONES) as HormoneId[]).map((value) => ({ value, label: t(`hormones.name.${value}`) })));
const minutes = computed(() => minutesAt(state.slider));
const share = computed(() => leftAfter(state.hormone, minutes.value));
const kind = computed(() => HORMONES[state.hormone]);
const setup = cellScene(() => ({ hormone: state.hormone, share: share.value }));
const asTime = (value: number) => {
  const { value: shown, unit } = readable(value);
  return t(`hormones.unit.${unit}`, { value: n(shown, { maximumFractionDigits: 1 }) });
};
const situation = computed(() => (share.value < 0.03 ? 'gone' : state.slider === 0 ? 'fresh' : kind.value.waits));
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <SceneView class="h-[40dvh] min-h-64 rounded-box bg-biology lg:h-[54dvh]" :setup="setup" :label="t('hormones.cellScene')" />
    <div class="flex flex-col gap-5">
      <SlSelect v-model="state.hormone" class="self-start" :label="t('hormones.name.label')" :options="hormones" />
      <SlRange v-model="state.slider" :label="t('hormones.passed')" :value-text="asTime(minutes)" />
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-lg">
        <dt>{{ t('hormones.half') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ asTime(kind.half) }}</dd>
        <dt>{{ t('hormones.left') }}</dt>
        <dd class="text-right font-extrabold tabular-nums" aria-live="polite">
          {{ n(share, { style: 'percent', maximumFractionDigits: 1 }) }}
        </dd>
        <dt>{{ t('hormones.waits') }}</dt>
        <dd class="text-right font-bold">{{ t(`hormones.where.${kind.waits}`) }}</dd>
      </dl>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`hormones.messenger.${situation}.name`) }}</h2>
        <LevelText class="text-lg" :text="`hormones.messenger.${situation}`" />
      </div>
      <LevelText text="hormones.messenger.about" />
    </div>
  </div>
</template>
