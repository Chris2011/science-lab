<script setup lang="ts">
import { computed } from 'vue';
import { type Bench, pictureIn } from './lens';

/** Candle, one or two lenses and a screen from the side. `rays`: the way of the light from the tip of the flame. One unit is 1 cm. */
const { bench, screen, rays, label } = defineProps<{ bench: Bench; screen: boolean; rays: boolean; label: string }>();

const [TIP, EDGE, LENS] = [10, 42, 34];
const last = computed(() => bench.second?.gap ?? 0);
const end = computed(() => last.value + bench.screen);
const right = computed(() => Math.max(end.value, 60) + 8);
const view = computed(() => `${-bench.object - 8} ${-EDGE} ${bench.object + 8 + right.value} ${2 * EDGE}`);
const picture = computed(() => pictureIn(bench));
/** Lines stay equally thick however long the bench is. */
const thick = computed(() => (bench.object + right.value) / 180);
const lenses = computed(() => [
  { x: 0, focal: bench.focal },
  ...(bench.second ? [{ x: bench.second.gap, focal: bench.second.focal }] : []),
]);

/** Heights count downwards, as in the picture. */
const ways = computed(() =>
  [-TIP, -TIP / 3, TIP / 3].map((aim) => {
    let [x, y, slope] = [-bench.object, -TIP, (aim + TIP) / bench.object];
    const points = [[x, y]];
    for (const lens of lenses.value) {
      y += slope * (lens.x - x);
      x = lens.x;
      slope -= y / lens.focal;
      points.push([x, y]);
    }
    const stop = screen ? end.value : right.value;
    points.push([stop, y + slope * (stop - x)]);
    const back = picture.value && picture.value.distance < 0 ? picture.value.distance : 0;
    return {
      points: points.map((point) => point.join()).join(' '),
      seeming: back ? `${x},${y} ${x + back},${y + slope * back}` : undefined,
    };
  }),
);
function outline(x: number, focal: number) {
  const belly = Math.min(6, 70 / Math.abs(focal) + 1);
  return focal > 0
    ? `M${x},${-LENS} Q${x + 2 * belly},0 ${x},${LENS} Q${x - 2 * belly},0 ${x},${-LENS}Z`
    : `M${x - belly - 1},${-LENS} H${x + belly + 1} Q${x + 1 - belly},0 ${x + belly + 1},${LENS} H${x - belly - 1} Q${x + belly - 1},0 ${x - belly - 1},${-LENS}Z`;
}
const flame = (x: number, top: number) =>
  `M${x},0 V${top * 0.55} M${x},${top} Q${x + top * 0.22},${top * 0.7} ${x},${top * 0.55} Q${x - top * 0.22},${top * 0.7} ${x},${top}`;
</script>

<template>
  <svg
    :viewBox="view"
    data-theme="science-lab-dark"
    class="max-h-[46dvh] w-full rounded-box bg-neutral text-neutral-content"
    role="img"
    :aria-label="label"
  >
    <line :x1="-bench.object - 8" :x2="right" y1="0" y2="0" stroke="currentColor" :stroke-width="thick * 0.4" opacity="0.5" />
    <path v-for="lens in lenses" :key="lens.x" :d="outline(lens.x, lens.focal)" class="fill-secondary" opacity="0.4" />
    <g v-if="rays" fill="none" class="stroke-glow" :stroke-width="thick * 0.8">
      <template v-for="(way, i) in ways" :key="i">
        <polyline :points="way.points" />
        <polyline v-if="way.seeming" :points="way.seeming" stroke-dasharray="2 2" opacity="0.6" />
      </template>
    </g>
    <path :d="flame(-bench.object, -TIP)" class="fill-glow" stroke="currentColor" :stroke-width="thick" />
    <path
      v-if="rays && picture"
      :d="flame(last + picture.distance, -TIP * picture.size)"
      fill="none"
      class="stroke-secondary"
      :stroke-width="thick * 1.4"
      :stroke-dasharray="picture.distance < 0 ? '3 1.5' : undefined"
    />
    <line v-if="screen" :x1="end" :x2="end" :y1="-LENS" :y2="LENS" stroke="currentColor" :stroke-width="thick * 1.6" />
  </svg>
</template>
