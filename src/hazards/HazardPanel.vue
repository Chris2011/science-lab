<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { registerTexts } from '@/shared/i18n/i18n';
import { SlAlert, SlBadge } from '@/shared/ui';
import de from './de.json';
import en from './en.json';
import { hazardOf } from './hazards';
import HazardPictogram from './HazardPictogram.vue';

/** What the GHS says about an element: signal word, pictograms, what it does and how to handle it. */
const { symbol } = defineProps<{ symbol: string }>();
registerTexts({ en, de });
const { t, n } = useI18n();

/** Enough to be useful without turning the page into a safety data sheet. */
const SHOWN = 6;
const hazard = computed(() => hazardOf(symbol));
const precautions = computed(() => hazard.value?.precautions.slice(0, SHOWN) ?? []);
const hidden = computed(() => Math.max(0, (hazard.value?.precautions.length ?? 0) - SHOWN));
</script>

<template>
  <section class="flex flex-col gap-3">
    <h2 class="text-2xl font-bold">{{ t('hazards.title') }}</h2>

    <p v-if="!hazard" class="opacity-80">{{ t('hazards.unknown') }}</p>
    <p v-else-if="!hazard.signal" class="opacity-80">{{ t('hazards.notClassified') }}</p>

    <template v-else>
      <div class="flex flex-wrap items-center gap-3">
        <SlBadge :tone="hazard.signal === 'danger' ? 'error' : 'neutral'">
          {{ t(`hazards.signal.${hazard.signal}`) }}
        </SlBadge>
        <HazardPictogram v-for="id in hazard.pictograms" :key="id" :id="id" :label="t(`hazards.pictogram.${id}`)" :size="52" />
      </div>

      <h3 class="font-bold">{{ t('hazards.statements') }}</h3>
      <ul class="flex list-disc flex-col gap-1 pl-5">
        <li v-for="code in hazard.hazards" :key="code">
          <span class="opacity-60">{{ code }}</span> {{ t(`hazards.h.${code}`) }}
        </li>
      </ul>

      <template v-if="precautions.length">
        <h3 class="font-bold">{{ t('hazards.precautions') }}</h3>
        <ul class="flex list-disc flex-col gap-1 pl-5">
          <li v-for="code in precautions" :key="code">{{ t(`hazards.p.${code}`) }}</li>
        </ul>
        <p v-if="hidden" class="text-sm opacity-60">{{ t('hazards.morePrecautions', { count: n(hidden) }) }}</p>
      </template>

      <SlAlert tone="info" class="text-sm">{{ t('hazards.source') }}</SlAlert>
    </template>
  </section>
</template>
