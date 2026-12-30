<script setup lang="ts">
import { computed } from 'vue';
import { ELECTRON_COLOR, NEUTRON_COLOR, PROTON_COLOR } from '@/elements/atomModel';
import { ELEMENTS, shellsOf } from '@/elements/elements';
import type { Parts } from './atom';

/** Shell model of an atom, flat, so that every part can be counted. The nucleus is drawn far too big. */
const { parts, label } = defineProps<{ parts: Parts; label: string }>();

const SIZE = 50;
const nucleus = computed(() => {
  const count = parts.protons + parts.neutrons;
  const ball = Math.min(2.2, 11 / Math.sqrt(count));
  return Array.from({ length: count }, (_, i) => {
    // seeds of a sunflower: evenly spread without a pattern
    const [distance, angle] = [Math.sqrt(i) * ball * 1.15, i * 2.39996];
    const proton = Math.floor(((i + 1) * parts.protons) / count) > Math.floor((i * parts.protons) / count);
    return { x: Math.cos(angle) * distance, y: Math.sin(angle) * distance, ball, color: proton ? PROTON_COLOR : NEUTRON_COLOR };
  });
});
const shells = computed(() => {
  const counts = parts.electrons > 0 ? shellsOf(ELEMENTS[parts.electrons - 1]!) : [];
  return counts.map((count, i) => {
    const radius = 20 + i * 8;
    const spots = Array.from({ length: count }, (_, k) => {
      const angle = (k / count) * 2 * Math.PI - Math.PI / 2;
      return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius };
    });
    return { radius, spots };
  });
});
</script>

<template>
  <svg
    :viewBox="`${-SIZE} ${-SIZE} ${2 * SIZE} ${2 * SIZE}`"
    data-theme="science-lab-dark"
    class="max-h-[52dvh] w-full rounded-box bg-chemistry text-neutral-content"
    role="img"
    :aria-label="label"
  >
    <circle v-for="(one, i) in nucleus" :key="i" :cx="one.x" :cy="one.y" :r="one.ball" :fill="one.color" />
    <g v-for="{ radius, spots } in shells" :key="radius">
      <circle :r="radius" fill="none" stroke="currentColor" stroke-width="0.3" opacity="0.6" />
      <circle v-for="(spot, i) in spots" :key="i" :cx="spot.x" :cy="spot.y" r="1.5" :fill="ELECTRON_COLOR" />
    </g>
  </svg>
</template>
