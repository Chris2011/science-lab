<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { SlRange, SlToggle } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { distanceFor } from './blindSpot';

const { t, n } = useI18n();
/** Between cross and dot, in % of the width of the picture. */
const apart = ref(60);
const stripes = ref(false);
/** So many times the distance between cross and dot. */
const factor = computed(() => n(distanceFor(1), { maximumFractionDigits: 1 }));
</script>

<template>
  <div class="flex flex-col gap-6">
    <svg viewBox="0 0 150 46" role="img" class="w-full rounded-box bg-white" :aria-label="t('senses.testPicture')">
      <g v-if="stripes" class="stroke-secondary" stroke-width="1.4">
        <line v-for="i in 11" :key="i" x1="0" x2="150" :y1="i * 4 - 1" :y2="i * 4 - 1" />
      </g>
      <path d="M8 23h8M12 19v8" stroke="black" stroke-width="1.6" />
      <circle :cx="12 + apart * 1.5" cy="23" r="3.4" class="fill-error" />
    </svg>
    <div class="grid gap-6 lg:grid-cols-2">
      <div class="flex flex-col gap-5">
        <ol class="flex list-decimal flex-col gap-1 pl-5 text-lg">
          <li v-for="i in 4" :key="i">{{ t(`senses.test.${i}`, { factor }) }}</li>
        </ol>
        <SlRange v-model="apart" :label="t('senses.apart')" :value-text="`${n(apart)} %`" :min="25" :max="88" />
        <SlToggle v-model="stripes" :label="t('senses.stripes')" />
      </div>
      <div class="flex flex-col gap-4">
        <LevelText class="text-lg" text="senses.spot" />
        <LevelText text="senses.filling" />
      </div>
    </div>
  </div>
</template>
