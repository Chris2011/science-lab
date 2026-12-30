<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { type Person, placesOf } from './family';

/** Family tree as doctors draw it: squares are men, circles are women, filled ones show the trait. */
const { people, asked = [], label } = defineProps<{ people: Person[]; asked?: number[]; label: string }>();
const { t } = useI18n();

const [WIDE, HIGH, HALF, EDGE] = [15, 26, 4.5, 9];
const places = computed(() => placesOf(people).map(({ x, row }) => ({ x: EDGE + x * WIDE, y: EDGE + row * HIGH })));
const width = computed(() => 2 * EDGE + WIDE * Math.max(...placesOf(people).map(({ x }) => x)));
const height = computed(() => Math.max(...places.value.map(({ y }) => y)) + EDGE + 3);
/** Each couple once, with a line down to every child. */
const couples = computed(() => {
  const found = new Map<string, { parents: [number, number]; children: number[] }>();
  people.forEach(({ parents }, i) => {
    if (parents) {
      const couple = found.get(parents.join()) ?? { parents, children: [] };
      couple.children.push(i);
      found.set(parents.join(), couple);
    }
  });
  return [...found.values()].map(({ parents, children }) => {
    const [one, other] = parents.map((i) => places.value[i]!) as [{ x: number; y: number }, { x: number; y: number }];
    const [middle, bar] = [(one.x + other.x) / 2, one.y + HIGH / 2];
    const drops = children.map((i) => `M${places.value[i]!.x},${bar} V${places.value[i]!.y - HALF}`);
    const ends = [middle, ...children.map((i) => places.value[i]!.x)];
    return `M${one.x},${one.y} H${other.x} M${middle},${one.y} V${bar} M${Math.min(...ends)},${bar} H${Math.max(...ends)} ${drops.join(' ')}`;
  });
});
const nameOf = ({ sex, affected }: Person, i: number) =>
  t('exercises.family.person', {
    number: i + 1,
    sex: t(`exercises.family.${sex}`),
    look: t(`exercises.family.${affected ? 'affected' : 'healthy'}`),
  });
</script>

<template>
  <div class="overflow-x-auto rounded-box bg-biology p-2 text-neutral-content" data-theme="science-lab-dark">
    <svg :viewBox="`0 0 ${width} ${height}`" class="mx-auto w-full max-w-3xl min-w-80 bg-biology" role="group" :aria-label="label">
      <path v-for="(way, i) in couples" :key="i" :d="way" fill="none" stroke="currentColor" stroke-width="0.5" aria-hidden="true" />
      <g v-for="(person, i) in people" :key="i" role="img" :aria-label="nameOf(person, i)">
        <circle
          v-if="asked.includes(i)"
          :cx="places[i]!.x"
          :cy="places[i]!.y"
          :r="HALF + 2.6"
          fill="none"
          class="stroke-glow"
          stroke-width="0.8"
        />
        <component
          :is="person.sex === 'male' ? 'rect' : 'circle'"
          v-bind="
            person.sex === 'male'
              ? { x: places[i]!.x - HALF, y: places[i]!.y - HALF, width: 2 * HALF, height: 2 * HALF }
              : { cx: places[i]!.x, cy: places[i]!.y, r: HALF }
          "
          stroke="currentColor"
          stroke-width="0.7"
          :class="person.affected ? 'fill-neutral-content' : 'fill-biology'"
        />
        <text
          :x="places[i]!.x"
          :y="places[i]!.y + 1.6"
          font-size="4.6"
          font-weight="700"
          text-anchor="middle"
          :class="person.affected ? 'fill-neutral' : 'fill-neutral-content'"
        >
          {{ i + 1 }}
        </text>
      </g>
    </svg>
  </div>
</template>
