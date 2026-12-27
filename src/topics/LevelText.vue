<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { useSettings } from '@/settings/settings';

/** A text that exists on all levels: `<text>.simple`, `<text>.school`, `<text>.advanced`; `values` fills its placeholders. */
const { text, values = {} } = defineProps<{ text: string; values?: Record<string, string | number> }>();
const { t } = useI18n();
const settings = useSettings();
</script>

<template>
  <p class="max-w-prose leading-relaxed">{{ t(`${text}.${settings.level}`, values) }}</p>
</template>
