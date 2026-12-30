<script setup lang="ts">
import { computed } from 'vue';
import type { Job } from './float';

/** `outcome` (see `outcomeOf`) is missing until it has been checked; then things hang on a crane or stand still. */
const { job, value, outcome, label } = defineProps<{ job: Job; value: number; outcome?: number; label: string }>();

const [SURFACE, FLOOR, MIDDLE] = [36, 88, 75];
/** Block or raft: width, height and where its top is. */
const block = computed(() => {
  const [width, height] = job.mode === 'raft' ? [84, 16] : [34, 34];
  const load = job.mode === 'raft' ? 11 : 0;
  const top = outcome === undefined ? SURFACE - height - 3 : outcome > 100 ? FLOOR - height : SURFACE - height + (height * outcome) / 100;
  const hole = job.mode === 'hollow' ? Math.sqrt(value / 100) : 0;
  return { x: MIDDLE - width / 2, top, width, height, load, hole };
});
const goal = computed(() => ('below' in job ? block.value.top + block.value.height * (1 - job.below / 100) : 0));
/** Degrees the balance leans, to the right if the lump is heavier under water. */
const lean = computed(() => (outcome === undefined ? 0 : Math.max(-14, Math.min(14, outcome * 0.8))));
/** How the weight moves: up, down or not at all. */
const pull = computed(() => (outcome === undefined || Math.abs(outcome - 1) <= 0.03 ? 0 : Math.sign(outcome - 1)));
const bag = computed(() => 3 + 11 * Math.cbrt(value / 3000));
const CROWN = 'M-9,8 V-5 L-4.5,1 L0,-7 L4.5,1 L9,-5 V8Z';
</script>

<template>
  <svg
    viewBox="0 0 150 90"
    role="img"
    data-theme="science-lab-dark"
    class="w-full rounded-box bg-neutral text-neutral-content"
    :aria-label="label"
  >
    <g v-if="job.mode === 'hollow' || job.mode === 'raft'">
      <rect
        v-if="block.load"
        :x="MIDDLE - 12"
        :y="block.top - block.load"
        width="24"
        :height="block.load"
        class="fill-secondary"
        stroke="currentColor"
        stroke-width="0.6"
      />
      <rect :x="block.x" :y="block.top" :width="block.width" :height="block.height" class="fill-warning" />
      <rect
        v-if="block.hole"
        :x="MIDDLE - (block.width * block.hole) / 2"
        :y="block.top + (block.height * (1 - block.hole)) / 2"
        :width="block.width * block.hole"
        :height="block.height * block.hole"
        class="fill-neutral"
      />
    </g>
    <g v-else-if="job.mode === 'crown'">
      <path :d="`M${MIDDLE},4 V22`" stroke="currentColor" stroke-width="1.6" />
      <g :transform="`rotate(${lean} ${MIDDLE} 22)`">
        <path :d="`M${MIDDLE - 42},22 H${MIDDLE + 42}`" stroke="currentColor" stroke-width="2" />
        <g v-for="side in [-1, 1]" :key="side" :transform="`translate(${MIDDLE + side * 42} 22) rotate(${-lean})`">
          <path d="M0,0 V34" stroke="currentColor" stroke-width="0.6" />
          <path v-if="side < 0" :d="CROWN" transform="translate(0 38)" class="fill-warning" />
          <circle v-else cy="40" r="7" class="fill-warning" />
        </g>
      </g>
    </g>
    <g v-else :transform="`translate(${MIDDLE} ${64 - pull * 12})`">
      <path :d="`M-9,0 L${-bag * 0.7},-14 M9,0 L${bag * 0.7},-14`" stroke="currentColor" stroke-width="0.6" />
      <ellipse :cy="-14 - bag * 0.7" :rx="bag" :ry="bag" class="fill-secondary" stroke="currentColor" stroke-width="0.6" />
      <rect x="-10" y="0" width="20" height="12" class="fill-warning" />
      <path
        v-if="pull"
        :d="pull > 0 ? 'M22,6 V-8 M18,-3 L22,-8 L26,-3' : 'M22,-8 V6 M18,1 L22,6 L26,1'"
        fill="none"
        stroke="currentColor"
        stroke-width="1.6"
      />
    </g>
    <rect x="0" :y="job.mode === 'lift' ? 8 : SURFACE" width="150" height="90" class="fill-info" opacity="0.35" />
    <path v-if="job.mode !== 'lift'" :d="`M0,${SURFACE} H150`" class="stroke-info" stroke-width="0.8" />
    <path v-if="goal" :d="`M${block.x - 5},${goal} h${block.width + 10}`" stroke="currentColor" stroke-width="1" stroke-dasharray="3 2" />
  </svg>
</template>
