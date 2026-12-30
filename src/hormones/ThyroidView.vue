<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlChoice, SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { balanceOf, type GlandId, GLANDS, type Setting, situationOf } from './thyroid';
import { THYROID_COLORS, thyroidScene } from './thyroidScene';

const { t, n } = useI18n();
const state = reactive<{ gland: GlandId; iodine: number; tablet: number }>({ gland: 'healthy', iodine: 100, tablet: 0 });
const setting = computed<Setting>(() => ({ gland: state.gland, iodine: state.iodine / 100, tablet: state.tablet / 100 }));
const glands = computed(() => (Object.keys(GLANDS) as GlandId[]).map((value) => ({ value, label: t(`hormones.gland.${value}`) })));
const balance = computed(() => balanceOf(setting.value));
const setup = thyroidScene(() => balance.value);
const situation = computed(() => situationOf(setting.value));
const share = (value: number) => n(value, { style: 'percent', maximumFractionDigits: 0 });
const facts = computed(() => [
  { id: 'thyroxine', color: THYROID_COLORS.thyroxine, value: share(balance.value.thyroxine) },
  { id: 'tsh', color: THYROID_COLORS.tsh, value: share(balance.value.tsh) },
  { id: 'glandSize', value: share(balance.value.size) },
]);
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <SceneView class="h-[40dvh] min-h-64 rounded-box bg-biology lg:h-[54dvh]" :setup="setup" :label="t('hormones.thyroidScene')" />
    <div class="flex flex-col gap-5">
      <SlChoice v-model="state.gland" :label="t('hormones.gland.label')" :options="glands" />
      <SlRange v-model="state.iodine" :label="t('hormones.iodine')" :value-text="share(state.iodine / 100)" :max="200" :step="5" />
      <SlRange v-model="state.tablet" :label="t('hormones.tablet')" :value-text="share(state.tablet / 100)" :max="150" :step="5" />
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
        <h2 class="text-2xl font-bold">{{ t(`hormones.thyroidState.${situation}.name`) }}</h2>
        <LevelText class="text-lg" :text="`hormones.thyroidState.${situation}`" />
      </div>
      <LevelText text="hormones.thyroidState.about" />
    </div>
  </div>
</template>
