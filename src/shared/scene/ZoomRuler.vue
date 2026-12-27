<script lang="ts">
export interface ZoomStep {
  name: string;
  /** About how wide the picture is, as power of ten in metres. */
  power?: number;
  /** What to say below the name when there is no size. */
  note?: string;
}
</script>

<script setup lang="ts">
import { SlButton } from '@/shared/ui';

/** The stages from big to small as a ruler; a click jumps there. The mark follows the zoom. */
const depth = defineModel<number>({ required: true });
const { steps, label } = defineProps<{ steps: ZoomStep[]; label: string }>();
</script>

<template>
  <nav :aria-label="label" class="relative rounded-r-field bg-neutral/25">
    <!-- each step is 3 rem high; the mark sits on the current one -->
    <span
      aria-hidden="true"
      class="absolute top-0 left-0 h-12 w-1.5 rounded-full bg-neutral-content transition-transform duration-200"
      :style="{ transform: `translateY(${depth * 3}rem)` }"
    />
    <ol class="border-l-6 border-neutral-content/25">
      <li v-for="(step, i) in steps" :key="i">
        <SlButton
          variant="bare"
          class="flex h-12 w-full flex-col justify-center rounded-r-field px-3 text-left leading-tight text-neutral-content hover:bg-neutral-content/15"
          :class="Math.round(depth) === i ? 'font-bold' : 'opacity-85'"
          :aria-current="Math.round(depth) === i ? 'step' : undefined"
          @click="depth = i"
        >
          <span class="text-sm">{{ step.name }}</span>
          <span class="text-xs font-normal"
            ><template v-if="step.power !== undefined"
              >10<sup>{{ step.power }}</sup> m</template
            ><template v-else>{{ step.note }}</template></span
          >
        </SlButton>
      </li>
    </ol>
  </nav>
</template>
