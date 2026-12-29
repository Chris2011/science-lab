<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { BARRIER, GAIN } from './mix';

/** The way from two single balls over the barrier down to the pair. */
const { catalyst } = defineProps<{ catalyst: boolean }>();
const { t } = useI18n();

const START = 32;
const SCALE = 0.012;
const y = (energy: number) => START - energy * SCALE;
const hill = (top: number) => `M4 ${y(0)} H34 C46 ${y(0)} 48 ${y(top)} 60 ${y(top)} S78 ${y(-GAIN)} 90 ${y(-GAIN)} H142`;
const paths = computed(() => ({ plain: hill(BARRIER.plain), catalyst: hill(BARRIER.catalyst) }));
</script>

<template>
  <svg viewBox="0 0 146 60" role="img" class="w-full text-base-content" :aria-label="t('rates.hill.label')">
    <path :d="paths.plain" fill="none" class="stroke-primary" stroke-width="1.3" :opacity="catalyst ? 0.35 : 1" />
    <path v-if="catalyst" :d="paths.catalyst" fill="none" class="stroke-success" stroke-width="1.3" />
    <text x="4" :y="y(0) + 6" font-size="4.6" fill="currentColor">{{ t('rates.hill.single') }}</text>
    <text x="142" :y="y(-GAIN) + 6" font-size="4.6" text-anchor="end" fill="currentColor">{{ t('rates.hill.pair') }}</text>
    <text x="72" :y="y(BARRIER.plain) + 3" font-size="4.6" fill="currentColor">{{ t('rates.hill.barrier') }}</text>
  </svg>
</template>
