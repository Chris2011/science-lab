<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { SlSelect } from '@/shared/ui';
import { type IndicatorId, INDICATORS } from './acids';
import { ION_COLORS } from './beakerScene';

/** Which indicator is in the beaker, and what its balls mean. */
const model = defineModel<IndicatorId>({ required: true });
const { t } = useI18n();
const options = computed(() =>
  (Object.keys(INDICATORS) as IndicatorId[]).map((value) => ({ value, label: t(`acids.indicator.${value}`) })),
);
</script>

<template>
  <div class="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
    <div class="flex items-center gap-2">
      <span aria-hidden="true">{{ t('acids.indicator.label') }}</span>
      <SlSelect v-model="model" size="sm" :label="t('acids.indicator.label')" :options="options" />
    </div>
    <span v-for="(color, ion) in ION_COLORS" :key="ion" class="flex items-center gap-2">
      <span class="size-3 rounded-full border border-base-content/40" :style="{ background: color }" />{{ t(`acids.ion.${ion}`) }}
    </span>
  </div>
</template>
