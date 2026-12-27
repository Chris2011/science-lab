<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { SlButton } from '@/shared/ui';
import { STAGE_SIZE, STAGES, stageTextKey } from './stages';
import type { Substance } from './substances';

/** The stages from big to small as a ruler; a click jumps there. The mark follows the zoom. */
const depth = defineModel<number>({ required: true });
const { substance } = defineProps<{ substance: Substance }>();
const { t } = useI18n();
</script>

<template>
  <nav :aria-label="t('substances.ruler')" class="relative rounded-r-field bg-chemistry/80">
    <!-- each step is 3 rem high; the mark sits on the current one -->
    <span
      aria-hidden="true"
      class="absolute top-0 left-0 h-12 w-1.5 rounded-full bg-neutral-content transition-transform duration-200"
      :style="{ transform: `translateY(${depth * 3}rem)` }"
    />
    <ol class="border-l-6 border-neutral-content/25">
      <li v-for="(stage, i) in STAGES" :key="stage">
        <SlButton
          variant="bare"
          class="flex h-12 w-full flex-col justify-center rounded-r-field px-3 text-left leading-tight text-neutral-content hover:bg-neutral-content/15"
          :class="Math.round(depth) === i ? 'font-bold' : 'opacity-85'"
          :aria-current="Math.round(depth) === i ? 'step' : undefined"
          @click="depth = i"
        >
          <span class="text-sm">{{ t(`${stageTextKey(stage, substance)}.name`) }}</span>
          <span class="text-xs font-normal"
            >10<sup>{{ STAGE_SIZE[stage] }}</sup> m</span
          >
        </SlButton>
      </li>
    </ol>
  </nav>
</template>
