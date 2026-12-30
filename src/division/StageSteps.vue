<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { SlButton, SlRange } from '@/shared/ui';

/** Slider and buttons to go through the named stages one after the other. */
const at = defineModel<number>({ required: true });
const { names } = defineProps<{ names: string[] }>();
const { t } = useI18n();
</script>

<template>
  <div class="flex flex-col gap-3">
    <SlRange v-model="at" :label="t('division.stage')" :value-text="`${at + 1} / ${names.length}`" :max="names.length - 1" />
    <div class="flex gap-2">
      <SlButton size="sm" :disabled="at === 0" @click="at--">{{ t('division.back') }}</SlButton>
      <SlButton size="sm" variant="primary" :disabled="at === names.length - 1" @click="at++">{{ t('division.next') }}</SlButton>
    </div>
  </div>
</template>
