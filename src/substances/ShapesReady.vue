<script setup lang="ts">
import { shallowRef, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { SlSpinner } from '@/shared/ui';
import { loadShapesOf, type Substance } from './substances';
import { loadSubstanceAbout } from './substanceTexts';

/**
 * Fetches what it takes to draw these substances, then shows the slot: one file per shape, so a page
 * that lists 24 of them fetches 24, not all of them. With `about`, the descriptions come too.
 */
const { substances, about = false } = defineProps<{ substances: readonly Substance[]; about?: boolean }>();
const { t } = useI18n();
const ready = shallowRef(false);

watch(
  () => substances,
  async (wanted) => {
    ready.value = false;
    await Promise.all([loadShapesOf(wanted), about ? loadSubstanceAbout() : undefined]);
    // another change may have overtaken this one; the newer watch run then sets it
    if (wanted === substances) {
      ready.value = true;
    }
  },
  { immediate: true },
);
</script>

<template>
  <slot v-if="ready" />
  <SlSpinner v-else size="lg" :label="t('substances.loadingShapes')" />
</template>
