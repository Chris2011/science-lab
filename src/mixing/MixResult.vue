<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import hazardsDe from '@/hazards/de.json';
import hazardsEn from '@/hazards/en.json';
import HazardPictogram from '@/hazards/HazardPictogram.vue';
import { registerTexts } from '@/shared/i18n/i18n';
import { SlAlert, SlBadge } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { equationOf, type Mix } from './mixing';

/**
 * What came out: the balanced equation, then every product with its formula, the name people use for
 * it and what it is at room temperature. The state is what makes a reaction visible – a gas bubbles
 * away, a solid falls out of a clear liquid – so it is shown next to each product, not as a footnote.
 */
const { mix } = defineProps<{ mix: Mix }>();
registerTexts({ en: hazardsEn, de: hazardsDe });
const { t } = useI18n();

const equation = computed(() => equationOf(mix));
/** A catalyst is not used up, so it stands above the arrow instead of in the equation. */
const catalysts = computed(() => mix.between.filter((_, i) => mix.amounts[i] === 0));
const TONES = { safe: 'success', care: 'primary', danger: 'error' } as const;
const STATE_TONES = { solid: 'neutral', liquid: 'primary', gas: 'success' } as const;
const id = computed(() => mix.between.join('-'));
</script>

<template>
  <section class="flex flex-col gap-4">
    <div class="flex flex-wrap items-center gap-2">
      <SlBadge :tone="TONES[mix.risk]">{{ t(`mixing.risk.${mix.risk}`) }}</SlBadge>
      <SlBadge v-for="sign in mix.signs" :key="sign">{{ t(`mixing.sign.${sign}`) }}</SlBadge>
      <SlBadge v-if="mix.needsHeat" tone="primary">{{ t('mixing.needsHeat') }}</SlBadge>
    </div>

    <SlAlert v-if="mix.risk === 'danger'" tone="error">
      <div class="flex flex-col gap-2">
        <strong>{{ t('mixing.dangerTitle') }}</strong>
        <p>{{ t(`mix.${id}.danger`) }}</p>
        <div v-if="mix.pictograms?.length" class="flex flex-wrap gap-2">
          <HazardPictogram
            v-for="pictogram in mix.pictograms"
            :key="pictogram"
            :id="pictogram"
            :label="t(`hazards.pictogram.${pictogram}`)"
            :size="44"
          />
        </div>
      </div>
    </SlAlert>

    <div class="flex flex-col gap-1">
      <h3 class="font-bold">{{ t('mixing.equation') }}</h3>
      <p class="flex flex-wrap items-center gap-x-2 text-lg tabular-nums">
        <template v-for="(term, i) in equation.left" :key="`l${term.formula}`">
          <span v-if="i > 0" aria-hidden="true">+</span>
          <span
            ><span v-if="term.amount > 1" class="font-bold">{{ term.amount }}&nbsp;</span>{{ term.formula }}</span
          >
        </template>
        <span class="px-1" role="img" :aria-label="t('mixing.becomes')">→</span>
        <template v-for="(term, i) in equation.right" :key="`r${term.formula}`">
          <span v-if="i > 0" aria-hidden="true">+</span>
          <span
            ><span v-if="term.amount > 1" class="font-bold">{{ term.amount }}&nbsp;</span>{{ term.formula }}</span
          >
        </template>
      </p>
      <p v-if="catalysts.length" class="text-sm opacity-70">
        {{ t('mixing.catalyst', { name: catalysts.map((one) => t(`reagent.${one}.name`)).join(', ') }) }}
      </p>
    </div>

    <div class="flex flex-col gap-2">
      <h3 class="font-bold">{{ t('mixing.comesOut') }}</h3>
      <ul class="flex flex-col gap-2" :aria-label="t('mixing.comesOut')">
        <li v-for="product in mix.products" :key="product.formula" class="flex flex-wrap items-center gap-2">
          <span class="font-bold">{{ t(`mixing.product.${product.id}`) }}</span>
          <span class="opacity-70">{{ product.formula }}</span>
          <SlBadge :tone="STATE_TONES[product.state]">{{ t(`mixing.state.${product.state}`) }}</SlBadge>
          <SlBadge v-if="product.dissolved">{{ t('mixing.dissolved') }}</SlBadge>
        </li>
      </ul>
    </div>

    <LevelText :text="`mix.${id}`" />
  </section>
</template>
