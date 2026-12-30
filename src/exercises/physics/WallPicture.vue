<script setup lang="ts">
import { computed } from 'vue';
import type { FillingId } from '@/heat/wall';

/** A wall from the side, seen flat: the warm room on the left, the cold outside on the right. */
const { filling, centimetres, label } = defineProps<{ filling: FillingId; centimetres: number; label: string }>();

const COLORS: Record<FillingId, string> = {
  concrete: '#9aa4b8',
  glass: '#bfe6ff',
  brick: '#b4603a',
  wood: '#c99a66',
  wool: '#ffe9a8',
  air: '#2f3a52',
  vacuum: '#121a2c',
  mirror: '#dfe6f2',
};
const [TOP, HEIGHT, MIDDLE] = [8, 56, 75];
/** 60 cm fill the picture. */
const wide = computed(() => Math.max(2, Math.min(60, centimetres) * 1.5));
</script>

<template>
  <svg
    viewBox="0 0 150 74"
    role="img"
    class="w-full rounded-box bg-neutral text-neutral-content"
    data-theme="science-lab-dark"
    :aria-label="label"
  >
    <rect x="0" :y="TOP" :width="MIDDLE - wide / 2" :height="HEIGHT" class="fill-warning" opacity="0.3" />
    <rect :x="MIDDLE + wide / 2" :y="TOP" :width="150 - MIDDLE - wide / 2" :height="HEIGHT" class="fill-info" opacity="0.3" />
    <rect :x="MIDDLE - wide / 2" :y="TOP" :width="wide" :height="HEIGHT" :fill="COLORS[filling]" />
    <text x="4" :y="TOP - 2" font-size="4.6" fill="currentColor">{{ $t('heat.inside') }}</text>
    <text x="146" :y="TOP - 2" font-size="4.6" text-anchor="end" fill="currentColor">{{ $t('heat.outside') }}</text>
    <text :x="MIDDLE" :y="TOP + HEIGHT + 8" font-size="4.6" text-anchor="middle" fill="currentColor">
      {{ $t('heat.filling.' + filling) }}
    </text>
  </svg>
</template>
